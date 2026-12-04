# 怪物别想靠近 · 微信小游戏版本 (`wx-minigame`)

完整复刻原版 H5/Web 版本的全部界面、美术资源、背景音乐与音效、35 种英雄武器、6 张主题地图共 30 关与完整战斗演出，无外部依赖，主包总体积约 **3.1 MB**（低于微信小游戏 4 MB 单包上限）。

## 目录结构

```
wx-minigame/
├── game.js                    # 小游戏主入口（存档、路由、触控与渲染主循环）
├── game.json                  # 竖屏配置与状态栏设置
├── project.config.json        # 微信开发者工具工程配置（测试号 touristappid）
├── assets/
│   ├── audio/                 # 12 组轻量 MP3 战斗/UI 音效
│   ├── heroes/                # 35 位武器英雄图标
│   ├── icons/                 # 资源图标、宝箱、碎片与锁图标
│   ├── shop/                  # 商店 Banner、宝箱与礼包美术图
│   ├── sprites/               # 战车、宝箱、小怪与 3 大生物群落 Boss 精灵图
│   └── textures/              # 启动画、加载画与 6 张地图战场背景图
└── js/
    ├── data/gameData.js       # 35 武器、30 关卡、强化树、每日商店与签到表
    ├── utils/
    │   ├── adapter.js         # 微信 Canvas / 本地存储 / 刘海屏安全区适配
    │   ├── canvasUi.js        # 3D 按钮、描边文字、图标与滚动/滑动/点击命中系统
    │   ├── cloudSave.js       # 微信云开发（wx.cloud.database）云端存档同步
    │   ├── sound.js           # wx.createInnerAudioContext 背景音乐与音效池
    │   └── spriteLoader.js    # 资源预加载与受击白闪/焦黑离屏贴图缓存
    └── screens/
        ├── splashScreen.js    # 启动封面页
        ├── loadingScreen.js   # 资源加载页
        ├── lobbyScreen.js     # 主界面（商店 / 上阵 / 战斗 / 副本）
        ├── lobbyModals.js     # 英雄详情、图鉴、签到、设置、广告等全部弹窗
        ├── battleWeapons.js   # 35 种武器弹道与特效计算
        ├── battleRenderer.js  # 战斗场景渲染与战斗 HUD/暂停/结算弹窗
        └── battleArena.js     # 波次自适应、Boss AI、宝箱与胜负演出
```

## 在微信开发者工具中运行

1. 打开 **微信开发者工具**，选择 **导入项目**。
2. 项目目录选择本仓库下的 **`wx-minigame`** 文件夹。
3. AppID 可先点击「测试号」或保持默认 `touristappid` 进行本地预览与真机调试；正式发布前在 `project.config.json` 中替换为你的微信小游戏正式 `appid`。
4. 如需启用**云端存档同步**功能：请在微信开发者工具顶部点击「云开发」开通环境（使用正式 AppID），并在云数据库中新建集合 `player_saves`（默认「仅创建者可读写」权限即可）。
5. 点击 **编译** 即可在模拟器或扫码真机体验。
