import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {buildAssetManifest} from './scripts/assetManifest.mjs';

export default defineConfig(() => {
  const bundledManifest = buildAssetManifest(__dirname);

  return {
    define: {
      __BUNDLED_ASSET_MANIFEST__: JSON.stringify(bundledManifest),
    },
    plugins: [
      react(),
      tailwindcss(),
      // Serves unified game assets from root assets/ at /assets/* in dev
      // and copies them into dist/assets/ + dist/version.json on build so Web & Capacitor Google Play
      // load bundled assets offline and perform version update checks against remote CDN.
      {
        name: 'unified-game-assets',
        configureServer(server) {
          const assetsRoot = path.resolve(__dirname, 'assets');
          const mimeTypes: Record<string, string> = {
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.webp': 'image/webp',
            '.mp3': 'audio/mpeg',
            '.json': 'application/json',
          };
          server.middlewares.use('/version.json', (_req, res) => {
            const manifest = buildAssetManifest(__dirname);
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.setHeader('Cache-Control', 'no-store');
            res.end(JSON.stringify(manifest, null, 2));
          });
          server.middlewares.use('/assets', (req, res, next) => {
            const urlPath = (req.url || '/').split('?')[0];
            const safeRel = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '');
            const filePath = path.join(assetsRoot, safeRel);
            if (filePath.startsWith(assetsRoot) && fs.existsSync(filePath)) {
              const stat = fs.statSync(filePath);
              if (stat.isFile()) {
                const ext = path.extname(filePath).toLowerCase();
                const etag = `W/"${stat.size}-${Math.floor(stat.mtimeMs)}"`;
                const lastMod = stat.mtime.toUTCString();
                if (mimeTypes[ext]) res.setHeader('Content-Type', mimeTypes[ext]);
                res.setHeader('ETag', etag);
                res.setHeader('Last-Modified', lastMod);
                res.setHeader(
                  'Cache-Control',
                  (req.url || '').includes('v=')
                    ? 'public, max-age=86400'
                    : 'no-cache, must-revalidate'
                );
                if (req.headers['if-none-match'] === etag) {
                  res.statusCode = 304;
                  res.end();
                  return;
                }
                fs.createReadStream(filePath).pipe(res);
                return;
              }
            }
            next();
          });
        },
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const unifiedAssets = path.resolve(__dirname, 'assets');
          const distAssets = path.resolve(distDir, 'assets');
          if (fs.existsSync(distDir) && fs.existsSync(unifiedAssets)) {
            fs.cpSync(unifiedAssets, distAssets, {recursive: true, force: true});
            const latestManifest = buildAssetManifest(__dirname);
            fs.writeFileSync(
              path.join(distDir, 'version.json'),
              JSON.stringify(latestManifest, null, 2) + '\n',
              'utf8'
            );
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
