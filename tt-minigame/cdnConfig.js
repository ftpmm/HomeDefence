/**
 * 抖音 / 小游戏 CDN 远程资源配置
 *
 * 使用步骤：
 * 1. 将项目根目录 assets/ 文件夹完整上传到你的 CDN / 对象存储（COS / OSS / 七牛 / Nginx 等），
 *    保持原有子目录结构不变，例如：
 *      https://your-cdn.example.com/home-defence/assets/sprites/boss_forest.png
 *      https://your-cdn.example.com/home-defence/assets/audio/bgm_lobby.mp3
 * 2. 将下方 cdnBaseUrl 改为你的 CDN 根地址（末尾带不带斜杠均可，不要包含 /assets），
 *    例如：'https://your-cdn.example.com/home-defence'
 * 3. 在微信公众平台 -> 开发管理 -> 开发设置 -> 服务器域名 中，
 *    将你的 CDN 域名加入 downloadFile 合法域名列表。
 * 4. 更新 CDN 资源文件后，修改下方 assetVersion（如 '1.0.1'），客户端会自动清理旧缓存并重新拉取。
 *
 * 注：若留空 ''，则会尝试直接加载本地 assets/ 目录（仅当本地未开启打包忽略或使用本地测试时有效）。
 */
module.exports = {
  // 填入你的 CDN 根地址，例如：'https://cdn.example.com/wx-game'
  cdnBaseUrl: 'http://tong2ar38.hn-bkt.clouddn.com',

  // CDN 资源版本号（作为保底默认值；若 CDN 根目录上传了 version.json，启动会自动检查并升级到远端最新版本）
  assetVersion: '1.0.3',

  // 远端版本清单文件名（相对 cdnBaseUrl，使用 npm run build:cdn 可自动生成 version.json）
  versionManifestPath: 'version.json',

  // 启动时是否先向 CDN 请求 version.json 检查资源更新
  enableRemoteVersionCheck: true,

  // 版本检查超时时间（毫秒），超时自动降级使用当前缓存/本地资源不卡启动
  versionCheckTimeoutMs: 3500,

  // 是否将 CDN 下载的资源持久化缓存到微信本地用户目录 (wx.env.USER_DATA_PATH)
  // 开启后二次启动秒开无需重复下载，且支持白底抠图与低延迟音效播放
  enableLocalCache: true,

  // 启动屏“正在载入资源...”阶段是否预载全部游戏资源（关闭则仅预载核心与当前章节资源，其余在关卡加载页按需拉取）
  preloadAllOnSplash: true,

  // 保留在主包本地、不通过 CDN 加载的资源列表（需与 project.config.json 的 packOptions.ignore 对应）
  // 默认仅保留启动封面图（约 137KB），主包总体积可控制在 0.7MB 以内（远低于微信 4MB 上限）
  localAssets: [
    'assets/textures/splash_key_art.jpg',
  ],

  // 并发下载数量（微信小游戏 downloadFile 上限为 10，建议保持 4~6）
  maxConcurrency: 5,

  // 单个资源下载超时时间（毫秒）与自动重试次数
  downloadTimeoutMs: 20000,
  retryCount: 1,
};
