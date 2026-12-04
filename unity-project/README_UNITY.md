# 家园防御战 · 团结引擎 (Unity 2022.3 LTS) 复刻工程

本工程已将原 Web 版中所有依赖浏览器运行时的要素，提前转换为了团结引擎 1.11.1（对应 Unity 2022.3 LTS）原生可直接运行的资产与 C# 实现：

## 已完成的不可直接复刻要素转换
1. **运行时像素去白底 JPG -> 透明通道 RGBA PNG**：
   `Assets/Resources/Sprites/` 下的 9 种地图小怪与 3 种 Boss 均已预先通过四角落泛洪算法抠除白底，转为标准带 Alpha 透明通道的 PNG。
2. **React SVG 矢量组件 -> 光栅化透明 PNG Sprite**：
   战车、木箱、金箱、全部 35 位英雄武器头像及资源图标（`Assets/Resources/Sprites/Heroes/` 与 `Icons/`）已全部导出为 PNG。
3. **Web Audio API 波形合成 -> 16-bit PCM WAV 音效**：
   `Assets/Resources/Audio/` 已预生成 `click`、`shoot`、`hit`、`pop`、`crate_break`、`chest_unlock`、`damage`、`victory`、`defeat`、`explosion`、`boss_shatter` 11 个 `.wav` 音效文件。
4. **TypeScript 配置 & localStorage -> JSON + PlayerPrefs**：
   完整 35 武器、6 地图 / 30 关、三大强化科技、商店与签到数据已导出为 `Assets/Resources/Data/game_config.json`，并由 `SaveManager.cs` 持久化到本地 `PlayerPrefs`。
5. **Canvas 2D & React UI -> Unity 2D 世界 + UGUI 自动构建**：
   `GameBootstrap.cs` 使用 `[RuntimeInitializeOnLoadMethod]` 在进入场景时自动装配摄像机、`EventSystem`、战斗控制器和全套 UGUI（启动页、加载页、大厅四标签、图鉴/签到/设置/武器详情弹窗、战斗 HUD 与结算界面）。

## 在团结引擎 1.11.1 中的运行方式
1. 在团结引擎 Hub 中选择 **打开（Open）**，选中项目根目录下的 `unity-project` 文件夹（对应 Unity 2022.3 LTS）。
2. 如提示版本升级或导入，选择继续即可。
3. 将 Game 视图比例调整为竖屏（如 `9:16` 或 `420x820`）。
4. 打开 `Assets/Scenes/Main.unity`（或任意空白场景），直接点击顶部 **Play（▶）** 按钮即可游玩！
5. 战斗操作：支持 **鼠标拖拽/点击桥面** 或键盘 **A / D / 左 / 右方向键** 控制战车横向移动。
