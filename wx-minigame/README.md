# 怪物别想靠近 · 微信小游戏版本 (`wx-minigame`)

完整复刻原版 H5/Web 版本的全部界面、美术资源、背景音乐与音效、35 种英雄武器、6 张主题地图共 30 关与完整战斗演出，支持 **CDN 远程资源加载 + 本地持久化缓存**。主包仅保留代码与启动封面图（约 **0.65 MB**，远低于微信小游戏 4 MB 单包上限）。

## 目录结构

```
wx-minigame/
├── game.js                    # 小游戏主入口（存档、路由、触控与渲染主循环）
├── game.json                  # 竖屏配置与网络超时设置
├── cdnConfig.js               # ★ CDN 远程资源根地址与版本号配置
├── project.config.json        # 微信开发者工具工程配置（已配置打包忽略远端资源）
├── assets/                    # 待上传至 CDN 的原始资源目录（打包时自动忽略除启动图外的资源）
│   ├── audio/                 # 16 组战斗/背景音乐与 UI 音效
│   ├── comics/                # 剧情三格漫画与漫画风格不规则按钮美术图
│   ├── heroes/                # 35 位武器英雄图标
│   ├── icons/                 # 资源图标、宝箱、碎片与锁图标
│   ├── shop/                  # 商店 Banner、宝箱与礼包美术图
│   ├── sprites/               # 战车、宝箱、小怪、NPC 精灵表与 Boss 精灵图
│   └── textures/              # 启动画（随包保留）、加载画、村庄地图与 6 张主题地图
└── js/
    ├── data/gameData.js       # 35 武器、30 关卡、强化树、家园伙伴与签到表
    ├── utils/
    │   ├── adapter.js         # 微信 Canvas / 本地存储 / 刘海屏安全区适配
    │   ├── canvasUi.js        # 3D 按钮、描边文字、图标与滚动/滑动/点击命中系统
    │   ├── cdnAssetManager.js # CDN 并发下载、wx.env.USER_DATA_PATH 本地缓存与版本刷新
    │   ├── cloudSave.js       # 微信云开发（wx.cloud.database）云端存档同步
    │   ├── sound.js           # wx.createInnerAudioContext 背景音乐与音效池（支持 CDN 缓存路径）
    │   └── spriteLoader.js    # 图片/图集预载与受击白闪/焦黑离屏贴图缓存
    └── screens/
        ├── splashScreen.js    # 启动封面页（负责从 CDN 下载并缓存全部所需资源，显示真实进度）
        ├── loadingScreen.js   # 章节资源切换加载页
        ├── comicScreen.js     # 满屏渐进式三格故事漫画（点击/自动对话+不规则美术按钮）
        ├── lobbyScreen.js     # 主界面（唯一家园 / 商店 / 武器上阵）
        ├── lobbyModals.js     # 英雄详情、图鉴、签到、设置、体力详情等弹窗
        ├── idleModal.js       # 家园小镇自主漫步模拟、意外收获与渐进功能解锁
        ├── battleWeapons.js   # 35 种武器弹道与特效计算
        ├── battleRenderer.js  # 战斗场景渲染与战斗 HUD/暂停/结算弹窗
        └── battleArena.js     # 波次自适应、Boss AI、宝箱与胜负演出
```

## CDN 远程资源配置步骤

1. **上传资源目录**：将 `wx-minigame/assets/` 整个文件夹上传到你的 CDN / 对象存储（如腾讯云 COS、阿里云 OSS、七牛云等），保持内部目录结构不变，确保能通过如下路径访问：
   - `https://你的CDN域名/目录/assets/sprites/boss_forest.png`
   - `https://你的CDN域名/目录/assets/audio/bgm_lobby.mp3`
2. **填写 CDN 地址**：打开 `wx-minigame/cdnConfig.js`，修改 `cdnBaseUrl`：
   ```js
   cdnBaseUrl: 'https://你的CDN域名/目录',
   ```
   - 后续更新远端美术或音频资源时，只需同步更新 `assetVersion`（如 `'1.0.1'`），客户端会自动清理旧版本缓存并重新拉取。
   - 若想在“正在载入资源...”阶段仅先加载核心和当前章节资源（其余关卡资源在进关 loading 时按需拉取），可将 `preloadAllOnSplash` 设为 `false`。
3. **配置微信合法域名**：登录 **微信公众平台** -> 开发管理 -> 开发设置 -> 服务器域名，将你的 CDN 域名加入 **`downloadFile` 合法域名** 列表（本地测试时开发者工具中 `urlCheck` 默认为 `false`）。

## 在微信开发者工具中运行

1. 打开 **微信开发者工具**，选择 **导入项目**。
2. 项目目录选择本仓库下的 **`wx-minigame`** 文件夹。
3. AppID 可先点击「测试号」或保持默认 `touristappid` 进行本地预览与真机调试；正式发布前在 `project.config.json` 中替换为你的微信小游戏正式 `appid`。
4. 如需启用**云端存档同步**功能：请在微信开发者工具顶部点击「云开发」开通环境（使用正式 AppID），并在云数据库中新建集合 `player_saves`（默认「仅创建者可读写」权限即可）。
5. 点击 **编译**，首屏“正在载入资源...”会自动从 `cdnConfig.js` 配置的 CDN 地址下载并缓存游戏资源；打包/上传时，`project.config.json` 中的 `packOptions.ignore` 会自动排除远端资源，保证包体控制在 1 MB 以内。
