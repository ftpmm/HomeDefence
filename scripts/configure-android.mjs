import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function findMainActivity(javaRoot) {
  if (!fs.existsSync(javaRoot)) return null;
  const stack = [javaRoot];
  while (stack.length > 0) {
    const dir = stack.pop();
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (entry.name === 'MainActivity.java' || entry.name === 'MainActivity.kt') {
        return full;
      }
    }
  }
  return null;
}

function patchMainActivityJava(filePath) {
  const src = fs.readFileSync(filePath, 'utf8');
  if (src.includes('applyImmersiveFullscreen')) {
    return false;
  }
  const pkgMatch = src.match(/^\s*package\s+([^;\s]+)\s*;/m);
  const pkgName = pkgMatch ? pkgMatch[1] : 'com.homedefence.monstergame';

  const nextContent = `package ${pkgName};

import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    applyImmersiveFullscreen();
  }

  @Override
  public void onWindowFocusChanged(boolean hasFocus) {
    super.onWindowFocusChanged(hasFocus);
    if (hasFocus) {
      applyImmersiveFullscreen();
    }
  }

  private void applyImmersiveFullscreen() {
    if (getWindow() == null) return;
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      WindowManager.LayoutParams lp = getWindow().getAttributes();
      lp.layoutInDisplayCutoutMode =
          WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
      getWindow().setAttributes(lp);
    }
    WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
    WindowInsetsControllerCompat controller =
        WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
    if (controller != null) {
      controller.hide(WindowInsetsCompat.Type.statusBars());
      controller.setSystemBarsBehavior(
          WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
      );
    }
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) {
      getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
      View decorView = getWindow().getDecorView();
      decorView.setSystemUiVisibility(
          View.SYSTEM_UI_FLAG_FULLSCREEN
              | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
              | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
              | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
      );
    }
  }
}
`;
  fs.writeFileSync(filePath, nextContent, 'utf8');
  return true;
}

function patchMainActivityKotlin(filePath) {
  const src = fs.readFileSync(filePath, 'utf8');
  if (src.includes('applyImmersiveFullscreen')) {
    return false;
  }
  const pkgMatch = src.match(/^\s*package\s+([^\s]+)/m);
  const pkgName = pkgMatch ? pkgMatch[1] : 'com.homedefence.monstergame';

  const nextContent = `package ${pkgName}

import android.os.Build
import android.os.Bundle
import android.view.View
import android.view.WindowManager
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    applyImmersiveFullscreen()
  }

  override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    if (hasFocus) {
      applyImmersiveFullscreen()
    }
  }

  private fun applyImmersiveFullscreen() {
    val win = window ?: return
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      val lp = win.attributes
      lp.layoutInDisplayCutoutMode =
        WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
      win.attributes = lp
    }
    WindowCompat.setDecorFitsSystemWindows(win, false)
    val controller = WindowCompat.getInsetsController(win, win.decorView)
    controller.hide(WindowInsetsCompat.Type.statusBars())
    controller.systemBarsBehavior =
      WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) {
      win.addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN)
      @Suppress("DEPRECATION")
      win.decorView.systemUiVisibility = (
        View.SYSTEM_UI_FLAG_FULLSCREEN
          or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
          or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
          or View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
      )
    }
  }
}
`;
  fs.writeFileSync(filePath, nextContent, 'utf8');
  return true;
}

function patchStylesXml(stylesPath) {
  if (!fs.existsSync(stylesPath)) return false;
  let xml = fs.readFileSync(stylesPath, 'utf8');
  if (xml.includes('android:windowFullscreen')) {
    return false;
  }
  let changed = false;
  for (const styleName of ['AppTheme.NoActionBar', 'AppTheme.NoActionBarLaunch']) {
    const regex = new RegExp(`(<style\\s+name="${styleName}"[^>]*>)`);
    if (regex.test(xml)) {
      xml = xml.replace(
        regex,
        `$1\n        <item name="android:windowFullscreen">true</item>`
      );
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(stylesPath, xml, 'utf8');
  }
  return changed;
}

export function configureAndroidFullscreen(targetRoot = rootDir) {
  const androidDir = path.join(targetRoot, 'android');
  if (!fs.existsSync(androidDir)) {
    return { skipped: true };
  }

  const javaRoot = path.join(androidDir, 'app/src/main/java');
  const mainActivity = findMainActivity(javaRoot);
  let activityUpdated = false;
  if (mainActivity) {
    activityUpdated = mainActivity.endsWith('.kt')
      ? patchMainActivityKotlin(mainActivity)
      : patchMainActivityJava(mainActivity);
  }

  const stylesPath = path.join(androidDir, 'app/src/main/res/values/styles.xml');
  const stylesUpdated = patchStylesXml(stylesPath);

  if (activityUpdated || stylesUpdated) {
    console.log(
      `[Android] 已自动配置全屏沉浸模式（隐藏顶部状态栏并适配挖孔屏安全区）`
    );
  }
  return { skipped: false, activityUpdated, stylesUpdated };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  configureAndroidFullscreen(rootDir);
}
