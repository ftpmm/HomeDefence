# 怪物别想靠近 · 微信小游戏版本 (`wx-minigame`)

完整复刻原版 H5/Web 版本的全部界面、美术资源、背景音乐与音效、35 种英雄武器、6 张主题地图共 30 关与完整战斗演出，支持 **CDN 远程资源加载 + 本地持久化缓存**。主包仅保留代码与启动封面图（约 **0.65 MB**，远低于微信小游戏 4 MB 单包上限）。

## 目录结构

已升级为**三端统一架构**（Web / Google Play / 微信小游戏 / 抖音小游戏共用 `src/unified/` 与根目录 `assets/`）：

```
项目根目录/
├── assets/                    # ★ 三端唯一共享的美术/音频资源源目录（H5/App 自动打包进 dist/assets/，小游戏需上传至 CDN）
│   ├── audio/                 # 16 组战斗/背景音乐与 UI 音效
│   ├── comics/                # 剧情三格漫画与漫画风格不规则按钮美术图
│   ├── heroes/                # 35 位武器英雄图标
│   ├── icons/                 # 资源图标、宝箱、碎片与锁图标
│   ├── shop/                  # 商店 Banner、宝箱与礼包美术图
│   ├── sprites/               # 战车、宝箱、小怪、NPC 精灵表与 Boss 精灵图
│   └── textures/              # 启动画、加载画、村庄地图与 6 张主题地图
├── src/unified/               # 统一游戏引擎与 1:1 Canvas 2D UI 源码
└── wx-minigame/               # 微信小游戏编译产物目录（直接在微信开发者工具打开此目录）
    ├── game.js                # 由 npm run build:wx 自动编译生成的单文件主包
    ├── game.json              # 竖屏配置与网络超时设置
    ├── cdnConfig.js           # ★ CDN 远程资源根地址与版本号配置
    ├── project.config.json    # 微信开发者工具工程配置
    └── assets/textures/splash_key_art.jpg  # 随包保留的首屏启动图（其余资源走 CDN）
```

## 构建与 CDN 远程资源配置步骤

1. **构建小游戏主包**：在项目根目录执行 `npm run build:wx`（或 `npm run build:minigames` 同时生成微信和抖音版本），会自动编译 `wx-minigame/game.js` 并同步随包启动图。
2. **上传资源目录**：将项目根目录的 **`assets/`** 整个文件夹上传到你的 CDN / 对象存储（如腾讯云 COS、阿里云 OSS、七牛云等），保持内部目录结构不变，确保能通过如下路径访问：
   - `https://你的CDN域名/目录/assets/sprites/boss_forest.png`
   - `https://你的CDN域名/目录/assets/audio/bgm_lobby.mp3`
3. **填写 CDN 地址**：打开 `wx-minigame/cdnConfig.js`，修改 `cdnBaseUrl`：
   ```js
   cdnBaseUrl: 'https://你的CDN域名/目录',
   ```
   - 后续更新远端美术或音频资源时，只需同步更新 `assetVersion`（如 `'1.0.1'`），客户端会自动清理旧版本缓存并重新拉取。
   - 若想在“正在载入资源...”阶段仅先加载核心和当前章节资源（其余关卡资源在进关 loading 时按需拉取），可将 `preloadAllOnSplash` 设为 `false`。
4. **配置微信合法域名**：登录 **微信公众平台** -> 开发管理 -> 开发设置 -> 服务器域名，将你的 CDN 域名加入 **`downloadFile` 合法域名** 列表（本地测试时开发者工具中 `urlCheck` 默认为 `false`）。

## 在微信开发者工具中运行

1. 打开 **微信开发者工具**，选择 **导入项目**。
2. 项目目录选择本仓库下的 **`wx-minigame`** 文件夹。
3. AppID 可先点击「测试号」或保持默认 `touristappid` 进行本地预览与真机调试；正式发布前在 `project.config.json` 中替换为你的微信小游戏正式 `appid`。
4. 如需启用**云端存档同步**功能：请在微信开发者工具顶部点击「云开发」开通环境（使用正式 AppID），并在云数据库中新建集合 `player_saves`（默认「仅创建者可读写」权限即可）。
5. 点击 **编译**，首屏“正在载入资源...”会自动从 `cdnConfig.js` 配置的 CDN 地址下载并缓存游戏资源，保证微信主包体积远低于 4 MB 上限。
