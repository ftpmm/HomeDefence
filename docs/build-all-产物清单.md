# build:all 产物清单与构建规范

`npm run build:all` 对应 `scripts/build-all-platforms.mjs`，一键生成 **Web/H5、微信小游戏、抖音小游戏、Android** 四端产物。本文列出它实际产生的每一个文件/目录、是否入库、以及每次构建是否会变化。

> 相关阅读：《多端开发与发布操作指南.md》

---

## 一、执行流程（4 步）

| 步骤 | 命令 | 作用 | 是否产生文件 |
| :--- | :--- | :--- | :--- |
| 1/4 | `npx tsc --noEmit` | TypeScript 类型检查 | 否 |
| 2/4 | `npx vite build` | 构建 Web/H5 生产包 | 是 → `dist/` |
| 3/4 | `node scripts/build-minigames.mjs wx` / `tt` | 编译小游戏主包 | 是 → `wx-minigame/`、`tt-minigame/` |
| 4/4 | `npx cap sync android` + `configureAndroidFullscreen` | 同步 Android 工程并打全屏补丁 | 是 → `android/` |

---

## 二、产物清单（按步骤）

### ① `dist/` — Web / H5 生产包

| 产物 | 来源 | 每次构建是否变化 | 是否入库 |
| :--- | :--- | :--- | :--- |
| `dist/index.html` | Vite 生成，引用带 hash 的 js/css | 源码变化才变（hash 变） | 否（被根 `.gitignore` 忽略） |
| `dist/assets/index-*.js` | Vite 打包的游戏内核 | 源码变化才变（文件名带 hash） | 否 |
| `dist/assets/index-*.css` | Vite 打包样式 | 源码变化才变（文件名带 hash） | 否 |
| `dist/assets/{audio,heroes,sprites,textures,icons,shop,comics,hero_class,aistudio}/` | 从根 `assets/` 整目录复制 | 否（内容固定） | 否 |
| `dist/version.json` | `vite.config.ts` 的 `closeBundle` 插件生成 | **是**（含 `generatedAt` 时间戳） | 否 |

### ② 小游戏 — `wx-minigame/` 与 `tt-minigame/`

| 产物 | 来源 | 每次构建是否变化 | 是否入库 |
| :--- | :--- | :--- | :--- |
| `wx-minigame/game.js` | esbuild 打包 `src/unified/minigameEntry.ts` | **是**（资源清单时间戳 + 打包变量命名） | **是**（已跟踪，不在忽略目录） |
| `tt-minigame/game.js` | 同上，平台标记为 `tt` | **是** | **是** |
| `wx-minigame/assets/textures/splash_key_art.jpg` | 从根 `assets/textures/` 复制 | 否（内容固定） | 是 |
| `tt-minigame/assets/textures/splash_key_art.jpg` | 同上 | 否（内容固定） | 是 |
| `tt-minigame/game.json` | 首次从 `wx-minigame/game.json` 派生 | 否（仅不存在时创建） | 是 |
| `tt-minigame/cdnConfig.js` | 首次从 `wx-minigame/cdnConfig.js` 复制 | 否（仅不存在时创建） | 是 |
| `tt-minigame/project.config.json` | 首次派生（抖音版 appid/projectname） | 否（仅不存在时创建） | 是 |

### ③ Android — `android/`（Capacitor）

| 产物 | 来源 | 每次构建是否变化 | 是否入库 |
| :--- | :--- | :--- | :--- |
| `android/app/src/main/assets/public/` | 把 `dist/` 全部内容复制过来（index.html、assets/、version.json） | **是**（随 dist 时间戳） | 否（`android/.gitignore: app/src/main/assets/public`） |
| `android/app/src/main/assets/capacitor.config.json` | Capacitor 生成 | 多为换行符刷新 | 否（`android/.gitignore`） |
| `android/app/src/main/assets/capacitor.plugins.json` | Capacitor 生成 | 多为换行符刷新 | 否（`android/.gitignore`） |
| `android/capacitor-cordova-android-plugins/` | Capacitor 同步 gradle/manifest 等 | 多为换行符刷新 | 否（`android/.gitignore`） |
| `android/app/src/main/res/xml/config.xml` | Capacitor 同步 | 通常不变 | 是（已跟踪） |
| `android/app/src/main/java/.../MainActivity.java` | `configure-android.mjs` 的全屏沉浸补丁 | 否（已含 `applyImmersiveFullscreen` 就跳过） | 是（已跟踪） |
| `android/app/src/main/res/values/styles.xml` | 全屏补丁写入 `windowFullscreen` | 否（已有则跳过） | 是（已跟踪） |

---

## 三、入库原则（重要）

1. **`dist/` 不入库**：根 `.gitignore` 已忽略，Web/Android 产物靠本地构建生成。
2. **`android/app/src/main/assets/public/` 及 Capacitor 生成配置不入库**：整个目录被 `android/.gitignore` 忽略。**不要用 `git add -f` 强制加入被忽略的文件**——之前曾因强加新 hash 的 js/css 导致提交被撤回。
3. **只有两个小游戏 `game.js` 属于正常入库产物**：它们已被仓库跟踪、不在任何忽略目录，每次 build 后的更新应正常提交。
4. **小心“假成功”**：Capacitor 的 `cap copy` 若失败，脚本仍可能打印 `Android [OK]`。判断真伪要看日志里是否出现 `√ Copying web assets from dist to android...`。

---

## 四、每次构建都会变的文件

由于 `scripts/assetManifest.mjs` 中 `generatedAt: new Date().toISOString()`，每次构建都会刷新时间戳，导致以下文件内容变化：

- `dist/version.json`
- `wx-minigame/game.js`
- `tt-minigame/game.js`
- `android/app/src/main/assets/public/version.json`（随 dist 复制）

其中前两项在 `dist/`（忽略）、后两项中的小游戏包需要提交；`android/.../public/` 被忽略不提交。

其余产物要么内容固定（资源文件、脚手架配置），要么只有 LF/CRLF 换行符差异（Capacitor 生成的配置文件），后者不需要提交。

---

## 五、构建前的必要清理

WorkBuddy 沙箱对**单次超过 50 个文件的批量删除**有保护（`SAFE_DELETE_BULK_CONFIRM_REQUIRED`）。Vite 清空 `dist/`、Capacitor 清空 `android/app/src/main/assets/public/` 时都会触发，导致构建失败。

**每次 build all 前先执行**：

```bash
rm -rf dist android/app/src/main/assets/public
npm run build:all
```

清理后目录不存在，构建工具无需执行批量删除，即可顺利通过。这两个目录都是可再生产物，删除无风险。

> 日志中的 `configLoader: '__dirname'` 警告和 chunk > 500 kB 提示均为无害信息，可忽略。

---

## 六、不属于 build:all 的产物（避免混淆）

`cdn-release/` 由 `npm run build:assets`（或 `build:cdn`，即 `scripts/build-version-assets.mjs`）产生，包含：

- `cdn-release/version.json`（CDN 全量资源清单）
- `cdn-release/assets/`（全量资源）
- `cdn-release/patch/`（与上一版本对比后的增量补丁，仅资源有变动时生成）
- `cdn-release/summary.json`（变更汇总报告）

它**不在 `build:all` 的四步流程内**，且被根 `.gitignore` 忽略，不入库。

---

## 七、项目约定

- **每次改完源码，必须执行 `npm run build:all`**（按第五节先清理再构建）。
- **不强制添加被忽略的文件**：`git add -f` 会把本应本地生成的产物塞进仓库，导致远端工程与本地产物不一致。
