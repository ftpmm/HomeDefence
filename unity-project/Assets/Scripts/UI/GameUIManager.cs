using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

namespace HomeDefense
{
    public class GameUIManager : MonoBehaviour
    {
        private Canvas _canvas;
        private Font _font;
        private BattleArenaController _battle;

        private ScreenState _screen = ScreenState.Splash;
        private ScreenState _loadingTarget = ScreenState.Lobby;
        private LobbyTab _tab = LobbyTab.Battle;
        private string _battleMode = "normal";

        // Root Containers
        private GameObject _phoneFrame;
        private GameObject _splashPanel;
        private GameObject _loadingPanel;
        private GameObject _lobbyPanel;
        private GameObject _battleHudPanel;
        private GameObject _modalOverlay;
        private GameObject _modalContent;

        // Loading UI
        private Text _loadingLabel;
        private Image _loadingFill;

        // Lobby UI refs
        private Image _lobbyBgImg;
        private Text _resStaminaTxt, _resCoinsTxt, _resGemsTxt, _resTicketsTxt;
        private GameObject _tabContentRoot;
        private readonly Dictionary<LobbyTab, Button> _tabButtons = new Dictionary<LobbyTab, Button>();
        private string _selectedHeroForSwap;

        // Battle HUD refs
        private Text _hudStageTxt, _hudKillsTxt, _hudCoinsTxt, _hudHpTxt, _hudBossTxt, _hudSpeedTxt;
        private Image _hudProgressFill, _hudBossFill;
        private GameObject _hudBossBarGo;
        private GameObject _resultOverlay;

        public void Initialize(BattleArenaController battle)
        {
            _battle = battle;
            _font = SpriteRegistry.GetDefaultFont();
            BuildCanvasRoot();
            ShowSplash();
        }

        private void BuildCanvasRoot()
        {
            var cGo = new GameObject("GameCanvas");
            DontDestroyOnLoad(cGo);
            _canvas = cGo.AddComponent<Canvas>();
            _canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            _canvas.sortingOrder = 100;

            var scaler = cGo.AddComponent<CanvasScaler>();
            scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scaler.referenceResolution = new Vector2(420f, 820f);
            scaler.screenMatchMode = CanvasScaler.ScreenMatchMode.MatchWidthOrHeight;
            scaler.matchWidthOrHeight = 0.5f;

            cGo.AddComponent<GraphicRaycaster>();

            // Safe portrait frame centered (transparent in center during battle so 2D world renders behind!)
            _phoneFrame = CreateUI("PhoneFrame", cGo.transform);
            Stretch(_phoneFrame.GetComponent<RectTransform>());

            BuildSplashPanel();
            BuildLoadingPanel();
            BuildLobbyPanel();
            BuildBattleHudPanel();
            BuildModalLayer();
        }

        private void HideAllScreens()
        {
            _splashPanel.SetActive(false);
            _loadingPanel.SetActive(false);
            _lobbyPanel.SetActive(false);
            _battleHudPanel.SetActive(false);
            _modalOverlay.SetActive(false);
            if (_resultOverlay != null) _resultOverlay.SetActive(false);
        }

        // ---------------- SPLASH ----------------
        private void BuildSplashPanel()
        {
            _splashPanel = CreateUI("SplashPanel", _phoneFrame.transform);
            Stretch(_splashPanel.GetComponent<RectTransform>());
            var bg = _splashPanel.AddComponent<Image>();
            bg.sprite = SpriteRegistry.GetSprite("Textures/splash_key_art") ?? SpriteRegistry.GetSquareSprite();
            bg.color = Color.white;
            bg.preserveAspect = false;

            var btn = _splashPanel.AddComponent<Button>();
            btn.onClick.AddListener(() =>
            {
                AudioManager.Instance?.Play("click");
                StartLoading(ScreenState.Lobby, "正在进入家园防御主界面", 0.85f);
            });

            // Title badge
            var titleBox = CreateBox("TitleBox", _splashPanel.transform, new Vector2(0f, 260f), new Vector2(300f, 76f),
                new Color(0.96f, 0.62f, 0.04f, 0.95f), new Color(0.27f, 0.1f, 0.01f, 1f));
            CreateText("Title", titleBox.transform, "家园防御战", 34, FontStyle.Bold, new Color(0.06f, 0.09f, 0.16f), TextAnchor.MiddleCenter);

            var tapBox = CreateBox("TapBox", _splashPanel.transform, new Vector2(0f, -290f), new Vector2(240f, 52f),
                new Color(0.98f, 0.75f, 0.14f, 0.98f), new Color(0.27f, 0.1f, 0.01f, 1f));
            CreateText("TapTxt", tapBox.transform, "点击屏幕开始防御", 20, FontStyle.Bold, new Color(0.06f, 0.09f, 0.16f), TextAnchor.MiddleCenter);
        }

        private void ShowSplash()
        {
            _screen = ScreenState.Splash;
            _battle.StopBattle();
            HideAllScreens();
            _splashPanel.SetActive(true);
        }

        // ---------------- LOADING ----------------
        private void BuildLoadingPanel()
        {
            _loadingPanel = CreateUI("LoadingPanel", _phoneFrame.transform);
            Stretch(_loadingPanel.GetComponent<RectTransform>());
            var bg = _loadingPanel.AddComponent<Image>();
            bg.color = new Color(0.11f, 0.3f, 0.35f, 1f);

            var imgGo = CreateUI("LoadArt", _loadingPanel.transform);
            var imgRt = imgGo.GetComponent<RectTransform>();
            imgRt.anchorMin = new Vector2(0f, 0.5f);
            imgRt.anchorMax = new Vector2(1f, 0.5f);
            imgRt.anchoredPosition = new Vector2(0f, 40f);
            imgRt.sizeDelta = new Vector2(0f, 300f);
            var art = imgGo.AddComponent<Image>();
            art.sprite = SpriteRegistry.GetSprite("Textures/loading_forest_bee") ?? SpriteRegistry.GetSquareSprite();

            var labelGo = CreateUI("LoadLabel", _loadingPanel.transform);
            var lRt = labelGo.GetComponent<RectTransform>();
            lRt.anchoredPosition = new Vector2(0f, -155f);
            lRt.sizeDelta = new Vector2(360f, 40f);
            _loadingLabel = AddText(labelGo, "正在加载中...", 20, FontStyle.Bold, Color.white, TextAnchor.MiddleCenter);

            var barBg = CreateBox("LoadBarBg", _loadingPanel.transform, new Vector2(0f, -210f), new Vector2(320f, 24f),
                new Color(0.06f, 0.12f, 0.18f, 1f), new Color(0.98f, 0.75f, 0.14f, 1f));
            var fillGo = CreateUI("Fill", barBg.transform);
            var fRt = fillGo.GetComponent<RectTransform>();
            fRt.anchorMin = new Vector2(0f, 0f);
            fRt.anchorMax = new Vector2(1f, 1f);
            fRt.offsetMin = new Vector2(3f, 3f);
            fRt.offsetMax = new Vector2(-3f, -3f);
            _loadingFill = fillGo.AddComponent<Image>();
            _loadingFill.sprite = SpriteRegistry.GetSquareSprite();
            _loadingFill.type = Image.Type.Filled;
            _loadingFill.fillMethod = Image.FillMethod.Horizontal;
            _loadingFill.color = new Color(0.2f, 0.85f, 0.5f, 1f);
        }

        private void StartLoading(ScreenState target, string label, float durationSec)
        {
            _loadingTarget = target;
            _screen = ScreenState.Loading;
            HideAllScreens();
            _loadingPanel.SetActive(true);
            _loadingLabel.text = label;
            StartCoroutine(LoadingRoutine(durationSec));
        }

        private IEnumerator LoadingRoutine(float durationSec)
        {
            float t = 0f;
            while (t < durationSec)
            {
                t += Time.unscaledDeltaTime;
                _loadingFill.fillAmount = Mathf.Clamp01(t / durationSec);
                yield return null;
            }
            _loadingFill.fillAmount = 1f;
            if (_loadingTarget == ScreenState.Lobby) ShowLobby();
            else EnterBattle();
        }

        // ---------------- LOBBY ----------------
        private void BuildLobbyPanel()
        {
            _lobbyPanel = CreateUI("LobbyPanel", _phoneFrame.transform);
            Stretch(_lobbyPanel.GetComponent<RectTransform>());

            _lobbyBgImg = _lobbyPanel.AddComponent<Image>();
            _lobbyBgImg.color = new Color(0.85f, 0.92f, 0.98f, 1f);

            var shade = CreateUI("Shade", _lobbyPanel.transform);
            Stretch(shade.GetComponent<RectTransform>());
            var shadeImg = shade.AddComponent<Image>();
            shadeImg.color = new Color(0.04f, 0.08f, 0.16f, 0.42f);

            // Top Resource Bar
            var topBar = CreateBox("TopBar", _lobbyPanel.transform, Vector2.zero, new Vector2(0f, 92f),
                new Color(0.06f, 0.1f, 0.18f, 0.92f), new Color(0.2f, 0.3f, 0.45f, 0.8f));
            var topRt = topBar.GetComponent<RectTransform>();
            topRt.anchorMin = new Vector2(0f, 1f);
            topRt.anchorMax = new Vector2(1f, 1f);
            topRt.pivot = new Vector2(0.5f, 1f);
            topRt.anchoredPosition = Vector2.zero;

            _resStaminaTxt = CreateResourcePill(topBar.transform, "res_meat", new Vector2(-150f, 20f));
            _resCoinsTxt = CreateResourcePill(topBar.transform, "res_coin", new Vector2(-50f, 20f));
            _resGemsTxt = CreateResourcePill(topBar.transform, "res_gem", new Vector2(50f, 20f));
            _resTicketsTxt = CreateResourcePill(topBar.transform, "res_ticket", new Vector2(150f, 20f));

            CreateSmallButton(topBar.transform, "签到", new Vector2(-135f, -22f), new Vector2(78f, 28f),
                new Color(0.96f, 0.62f, 0.04f), OpenCheckInModal);
            CreateSmallButton(topBar.transform, "图鉴", new Vector2(-45f, -22f), new Vector2(78f, 28f),
                new Color(0.22f, 0.55f, 0.85f), OpenCodexModal);
            CreateSmallButton(topBar.transform, "战绩", new Vector2(45f, -22f), new Vector2(78f, 28f),
                new Color(0.45f, 0.35f, 0.8f), OpenProfileModal);
            CreateSmallButton(topBar.transform, "设置", new Vector2(135f, -22f), new Vector2(78f, 28f),
                new Color(0.3f, 0.38f, 0.48f), OpenSettingsModal);

            // Middle Tab Content Container
            _tabContentRoot = CreateUI("TabContent", _lobbyPanel.transform);
            var midRt = _tabContentRoot.GetComponent<RectTransform>();
            midRt.anchorMin = new Vector2(0f, 0f);
            midRt.anchorMax = new Vector2(1f, 1f);
            midRt.offsetMin = new Vector2(10f, 76f);
            midRt.offsetMax = new Vector2(-10f, -98f);

            // Bottom Nav Bar
            var botBar = CreateBox("BottomBar", _lobbyPanel.transform, Vector2.zero, new Vector2(0f, 70f),
                new Color(0.06f, 0.1f, 0.18f, 0.95f), new Color(0.2f, 0.3f, 0.45f, 0.9f));
            var botRt = botBar.GetComponent<RectTransform>();
            botRt.anchorMin = new Vector2(0f, 0f);
            botRt.anchorMax = new Vector2(1f, 0f);
            botRt.pivot = new Vector2(0.5f, 0f);
            botRt.anchoredPosition = Vector2.zero;

            var tabs = new[]
            {
                (LobbyTab.Shop, "商店", -150f),
                (LobbyTab.Upgrade, "强化", -50f),
                (LobbyTab.Battle, "战斗", 50f),
                (LobbyTab.Dungeon, "副本", 150f),
            };
            foreach (var (tb, title, x) in tabs)
            {
                LobbyTab captured = tb;
                var b = CreateSmallButton(botBar.transform, title, new Vector2(x, 0f), new Vector2(90f, 48f),
                    new Color(0.15f, 0.22f, 0.35f), () =>
                    {
                        AudioManager.Instance?.Play("click");
                        _tab = captured;
                        RefreshLobbyUI();
                    });
                _tabButtons[tb] = b;
            }
        }

        private void ShowLobby()
        {
            _screen = ScreenState.Lobby;
            _battle.StopBattle();
            HideAllScreens();
            _lobbyPanel.SetActive(true);
            RefreshLobbyUI();
        }

        private void RefreshLobbyUI()
        {
            var save = SaveManager.Data;
            var stage = GameDataLoader.GetStage(save.selectedStage);
            var map = GameDataLoader.GetMap(stage.mapId);

            _lobbyBgImg.sprite = SpriteRegistry.GetSprite("Textures/" + map.bgTextureKey) ?? SpriteRegistry.GetSquareSprite();
            _resStaminaTxt.text = $"{save.stamina}/{save.maxStamina}";
            _resCoinsTxt.text = save.coins.ToString();
            _resGemsTxt.text = save.gems.ToString();
            _resTicketsTxt.text = save.tickets.ToString();

            foreach (var kv in _tabButtons)
            {
                kv.Value.GetComponent<Image>().color = kv.Key == _tab
                    ? new Color(0.96f, 0.62f, 0.04f, 1f)
                    : new Color(0.15f, 0.22f, 0.35f, 1f);
            }

            foreach (Transform child in _tabContentRoot.transform) Destroy(child.gameObject);

            if (_tab == LobbyTab.Battle) BuildBattleTab(stage, map);
            else if (_tab == LobbyTab.Upgrade) BuildUpgradeTab();
            else if (_tab == LobbyTab.Shop) BuildShopTab();
            else BuildDungeonTab(stage, map);
        }

        private void BuildBattleTab(StageConfig stage, MapConfig map)
        {
            var save = SaveManager.Data;

            // Stage Selector Card
            var card = CreateBox("StageCard", _tabContentRoot.transform, new Vector2(0f, 255f), new Vector2(380f, 118f),
                new Color(0.06f, 0.1f, 0.18f, 0.9f), new Color(0.96f, 0.75f, 0.14f, 0.85f));
            CreateTextAt("MapTitle", card.transform, $"{map.name} · 第 {stage.globalStage}/30 关", 18, FontStyle.Bold,
                new Color(0.98f, 0.82f, 0.28f), new Vector2(0f, 34f), new Vector2(320f, 28f));
            CreateTextAt("BossInfo", card.transform, $"{(stage.isMajorBoss ? "[大Boss] " : "[小Boss] ")}{stage.bossName}", 14, FontStyle.Normal,
                new Color(0.8f, 0.9f, 1f), new Vector2(0f, 8f), new Vector2(340f, 24f));
            CreateTextAt("Desc", card.transform, $"通关奖励: {stage.rewardCoins} 金币 + {stage.rewardGems} 钻石", 13, FontStyle.Normal,
                new Color(0.6f, 0.95f, 0.75f), new Vector2(0f, -18f), new Vector2(340f, 22f));

            CreateSmallButton(card.transform, "<", new Vector2(-155f, 32f), new Vector2(38f, 32f), new Color(0.2f, 0.28f, 0.42f), () =>
            {
                if (save.selectedStage > 1) { save.selectedStage--; SaveManager.Save(); RefreshLobbyUI(); }
            });
            CreateSmallButton(card.transform, ">", new Vector2(155f, 32f), new Vector2(38f, 32f), new Color(0.2f, 0.28f, 0.42f), () =>
            {
                if (save.selectedStage < save.maxUnlockedStage) { save.selectedStage++; SaveManager.Save(); RefreshLobbyUI(); }
            });

            // 4 Equipped Slots Bar
            var slotBar = CreateBox("SlotsBar", _tabContentRoot.transform, new Vector2(0f, 145f), new Vector2(380f, 86f),
                new Color(0.06f, 0.1f, 0.18f, 0.9f), new Color(0.22f, 0.74f, 0.97f, 0.6f));
            CreateTextAt("SlotLbl", slotBar.transform,
                string.IsNullOrEmpty(_selectedHeroForSwap) ? "上阵 4 槽位 (1号位首发 · 点击下排武器替换)" : "请点击上方目标槽位完成替换",
                12, FontStyle.Bold, new Color(0.56f, 0.85f, 0.98f), new Vector2(0f, 28f), new Vector2(360f, 20f));

            for (int i = 0; i < 4; i++)
            {
                int slotIdx = i;
                string hId = i < save.equippedSlots.Count ? save.equippedSlots[i] : "";
                var hCfg = !string.IsNullOrEmpty(hId) ? GameDataLoader.GetHero(hId) : null;
                float x = -135f + i * 90f;
                var slotBtn = CreateSmallButton(slotBar.transform, hCfg != null ? $"{hCfg.name}\nLv.{SaveManager.GetHeroLevel(hId)}" : "空槽位",
                    new Vector2(x, -10f), new Vector2(82f, 46f),
                    i == 0 ? new Color(0.85f, 0.52f, 0.06f) : new Color(0.18f, 0.26f, 0.4f), () =>
                    {
                        AudioManager.Instance?.Play("click");
                        if (!string.IsNullOrEmpty(_selectedHeroForSwap))
                        {
                            EquipHeroToSlot(_selectedHeroForSwap, slotIdx);
                            _selectedHeroForSwap = null;
                            RefreshLobbyUI();
                        }
                    });
                var sTxt = slotBtn.GetComponentInChildren<Text>();
                if (sTxt != null) sTxt.fontSize = 12;
            }

            // Scrollable Hero Arsenal Grid
            var scrollGo = CreateScrollView("HeroScroll", _tabContentRoot.transform, new Vector2(0f, -20f), new Vector2(380f, 224f), out Transform content);
            var grid = content.gameObject.AddComponent<GridLayoutGroup>();
            grid.cellSize = new Vector2(86f, 88f);
            grid.spacing = new Vector2(6f, 6f);
            grid.padding = new RectOffset(6, 6, 6, 6);
            grid.constraint = GridLayoutGroup.Constraint.FixedColumnCount;
            grid.constraintCount = 4;

            foreach (var hId in GameDataLoader.Config.heroOrder)
            {
                var cfg = GameDataLoader.GetHero(hId);
                bool unlocked = save.unlockedHeroes.Contains(hId);
                bool equipped = save.equippedSlots.Contains(hId);
                Color bg = equipped ? new Color(0.12f, 0.45f, 0.35f, 0.95f) : unlocked ? new Color(0.13f, 0.19f, 0.3f, 0.95f) : new Color(0.08f, 0.1f, 0.15f, 0.9f);
                var cell = CreateBox("H_" + hId, content, Vector2.zero, new Vector2(86f, 88f), bg,
                    equipped ? new Color(0.2f, 0.9f, 0.6f) : new Color(0.3f, 0.4f, 0.55f));
                var iconGo = CreateUI("Icon", cell.transform);
                var iRt = iconGo.GetComponent<RectTransform>();
                iRt.anchoredPosition = new Vector2(0f, 12f);
                iRt.sizeDelta = new Vector2(44f, 44f);
                var img = iconGo.AddComponent<Image>();
                img.sprite = SpriteRegistry.GetHeroSprite(hId) ?? SpriteRegistry.GetCircleSprite();
                img.color = unlocked ? Color.white : new Color(0.45f, 0.45f, 0.45f, 0.7f);

                string label = unlocked ? $"{cfg.name}\nLv.{SaveManager.GetHeroLevel(hId)}" : $"{cfg.name}\n未解锁";
                CreateTextAt("Lbl", cell.transform, label, 11, FontStyle.Bold, unlocked ? Color.white : new Color(0.6f, 0.65f, 0.72f),
                    new Vector2(0f, -24f), new Vector2(82f, 30f));

                string capturedId = hId;
                cell.AddComponent<Button>().onClick.AddListener(() =>
                {
                    AudioManager.Instance?.Play("click");
                    OpenHeroDetailModal(capturedId);
                });
            }

            // Big Play Button
            CreateSmallButton(_tabContentRoot.transform, $"开始战斗 · 第 {stage.globalStage} 关 (体力 -3)", new Vector2(0f, -182f), new Vector2(360f, 54f),
                new Color(0.96f, 0.62f, 0.04f), () =>
                {
                    if (save.stamina < 3)
                    {
                        OpenAlertModal("体力不足", "当前体力不足 3 点，可前往「商店」免费补充或等待恢复。");
                        return;
                    }
                    save.stamina -= 3;
                    SaveManager.Save();
                    AudioManager.Instance?.Play("click");
                    _battleMode = "normal";
                    StartLoading(ScreenState.Battle, $"正在部署第 {stage.globalStage} 关战车与怪潮", 0.75f);
                }).GetComponentInChildren<Text>().fontSize = 18;
        }

        private void BuildUpgradeTab()
        {
            var save = SaveManager.Data;
            int maxCleared = 0;
            foreach (var s in save.clearedStages) if (s > maxCleared) maxCleared = s;

            CreateScrollView("UpgScroll", _tabContentRoot.transform, Vector2.zero, new Vector2(380f, 520f), out Transform content);
            var vlg = content.gameObject.AddComponent<VerticalLayoutGroup>();
            vlg.spacing = 8f;
            vlg.padding = new RectOffset(4, 4, 4, 4);
            vlg.childControlHeight = false;
            vlg.childForceExpandHeight = false;

            foreach (var item in GameDataLoader.Config.reinforcementItems)
            {
                var tierMeta = Array.Find(GameDataLoader.Config.reinforcementTiers, t => t.tier == item.tier);
                bool tierUnlocked = tierMeta == null || tierMeta.unlockStage == 0 || maxCleared >= tierMeta.unlockStage;
                int lv = save.reinforcements.GetLevel(item.key);
                bool maxed = lv >= item.maxLv;
                int cost = item.baseCost + lv * item.costStep;

                var row = CreateBox("U_" + item.key, content, Vector2.zero, new Vector2(360f, 76f),
                    new Color(0.08f, 0.13f, 0.22f, 0.95f), new Color(0.25f, 0.38f, 0.56f));
                row.AddComponent<LayoutElement>().preferredHeight = 76f;

                CreateTextAt("T", row.transform, $"{item.name}  Lv.{lv}/{item.maxLv}", 15, FontStyle.Bold, Color.white,
                    new Vector2(-60f, 15f), new Vector2(220f, 24f), TextAnchor.MiddleLeft);
                CreateTextAt("E", row.transform, tierUnlocked ? item.effect : $"通关第 {tierMeta.unlockStage} 关解锁", 12, FontStyle.Normal,
                    tierUnlocked ? new Color(0.56f, 0.9f, 0.75f) : new Color(0.95f, 0.55f, 0.55f),
                    new Vector2(-60f, -14f), new Vector2(220f, 22f), TextAnchor.MiddleLeft);

                string btnText = !tierUnlocked ? "未解锁" : maxed ? "已满级" : $"{cost} 金币";
                Color btnCol = !tierUnlocked || maxed ? new Color(0.25f, 0.3f, 0.38f)
                    : save.coins >= cost ? new Color(0.16f, 0.7f, 0.45f) : new Color(0.45f, 0.25f, 0.25f);

                var capturedItem = item;
                CreateSmallButton(row.transform, btnText, new Vector2(118f, 0f), new Vector2(96f, 40f), btnCol, () =>
                {
                    if (!tierUnlocked || maxed) return;
                    if (save.coins < cost) { OpenAlertModal("金币不足", $"升级需要 {cost} 金币。"); return; }
                    save.coins -= cost;
                    save.reinforcements.SetLevel(capturedItem.key, lv + 1);
                    SaveManager.Save();
                    AudioManager.Instance?.Play("pop");
                    RefreshLobbyUI();
                });
            }
        }

        private void BuildShopTab()
        {
            var save = SaveManager.Data;
            CreateScrollView("ShopScroll", _tabContentRoot.transform, Vector2.zero, new Vector2(380f, 520f), out Transform content);
            var vlg = content.gameObject.AddComponent<VerticalLayoutGroup>();
            vlg.spacing = 8f;
            vlg.padding = new RectOffset(4, 4, 4, 4);
            vlg.childControlHeight = false;
            vlg.childForceExpandHeight = false;

            foreach (var item in GameDataLoader.Config.dailyShopItems)
            {
                int bought = SaveManager.GetDailyBought(item.id);
                bool soldOut = bought >= item.dailyLimit;
                var row = CreateBox("S_" + item.id, content, Vector2.zero, new Vector2(360f, 76f),
                    new Color(0.08f, 0.13f, 0.22f, 0.95f), new Color(0.96f, 0.68f, 0.2f, 0.7f));
                row.AddComponent<LayoutElement>().preferredHeight = 76f;

                CreateTextAt("T", row.transform, $"{item.title} ({bought}/{item.dailyLimit})", 14, FontStyle.Bold, Color.white,
                    new Vector2(-60f, 15f), new Vector2(220f, 24f), TextAnchor.MiddleLeft);
                CreateTextAt("D", row.transform, item.subtitle, 11, FontStyle.Normal, new Color(0.75f, 0.85f, 0.95f),
                    new Vector2(-60f, -14f), new Vector2(220f, 24f), TextAnchor.MiddleLeft);

                string priceStr = soldOut ? "今日已满" : item.currency == "ad" ? "免费领取" : item.currency == "coins" ? $"{item.price} 金币" : $"{item.price} 钻石";
                Color bCol = soldOut ? new Color(0.25f, 0.3f, 0.38f) : new Color(0.92f, 0.55f, 0.08f);
                var captured = item;
                CreateSmallButton(row.transform, priceStr, new Vector2(118f, 0f), new Vector2(96f, 40f), bCol, () =>
                {
                    if (soldOut) return;
                    if (captured.currency == "coins" && save.coins < captured.price) { OpenAlertModal("金币不足", "金币不足。"); return; }
                    if (captured.currency == "gems" && save.gems < captured.price) { OpenAlertModal("钻石不足", "钻石不足。"); return; }
                    if (captured.currency == "coins") save.coins -= captured.price;
                    if (captured.currency == "gems") save.gems -= captured.price;

                    switch (captured.rewardType)
                    {
                        case "coins": save.coins += captured.rewardAmount; break;
                        case "gems": save.gems += captured.rewardAmount; break;
                        case "stamina": save.stamina = Mathf.Min(save.maxStamina + 30, save.stamina + captured.rewardAmount); break;
                        case "tickets": save.tickets += captured.rewardAmount; break;
                        case "icetea_hero":
                            if (!save.unlockedHeroes.Contains("icetea")) { save.unlockedHeroes.Add("icetea"); SaveManager.SetHeroLevel(save, "icetea", 1); }
                            else SaveManager.AddHeroShards("icetea", 20);
                            break;
                        case "caishen_hero":
                            if (!save.unlockedHeroes.Contains("caishen")) { save.unlockedHeroes.Add("caishen"); SaveManager.SetHeroLevel(save, "caishen", 1); }
                            else SaveManager.AddHeroShards("caishen", 20);
                            break;
                        case "hero_upgrade":
                            string randHero = save.unlockedHeroes[UnityEngine.Random.Range(0, save.unlockedHeroes.Count)];
                            SaveManager.AddHeroShards(randHero, 5);
                            break;
                    }
                    SaveManager.IncrementDailyBought(captured.id);
                    SaveManager.Save();
                    AudioManager.Instance?.Play("chest_unlock");
                    RefreshLobbyUI();
                });
            }
        }

        private void BuildDungeonTab(StageConfig stage, MapConfig map)
        {
            var save = SaveManager.Data;
            var card = CreateBox("DungeonCard", _tabContentRoot.transform, Vector2.zero, new Vector2(360f, 320f),
                new Color(0.14f, 0.06f, 0.14f, 0.94f), new Color(0.95f, 0.3f, 0.45f));
            CreateTextAt("H", card.transform, "无尽首领试炼副本", 24, FontStyle.Bold, new Color(1f, 0.78f, 0.35f),
                new Vector2(0f, 95f), new Vector2(320f, 38f));
            CreateTextAt("B", card.transform, $"当前试炼地图: {map.name}\n守护首领: {map.majorBossName}\n消耗 1 张入场券（当前持有 {save.tickets} 张）\n高倍率掉落金币与钻石奖励！",
                15, FontStyle.Normal, Color.white, new Vector2(0f, 5f), new Vector2(320f, 120f));

            CreateSmallButton(card.transform, "挑战副本 (入场券 -1)", new Vector2(0f, -100f), new Vector2(260f, 52f),
                new Color(0.88f, 0.22f, 0.35f), () =>
                {
                    if (save.tickets < 1) { OpenAlertModal("入场券不足", "请前往商店领取或购买首领试炼券。"); return; }
                    save.tickets -= 1;
                    SaveManager.Save();
                    _battleMode = "dungeon";
                    StartLoading(ScreenState.Battle, "正在开启无尽首领试炼副本", 0.75f);
                }).GetComponentInChildren<Text>().fontSize = 18;
        }

        private void EquipHeroToSlot(string heroId, int targetSlot)
        {
            var save = SaveManager.Data;
            var cfg = GameDataLoader.GetHero(heroId);
            if (targetSlot == 0 && (cfg == null || !cfg.canStarter))
            {
                OpenAlertModal("无法设为首发", "只有标记为可首发的武器（如子弹、银针、手电筒等）才能放在 1 号位。");
                return;
            }
            int existing = save.equippedSlots.IndexOf(heroId);
            if (existing >= 0)
            {
                if (existing == 0 && targetSlot != 0)
                {
                    var swapCfg = targetSlot < save.equippedSlots.Count ? GameDataLoader.GetHero(save.equippedSlots[targetSlot]) : null;
                    if (swapCfg == null || !swapCfg.canStarter) return;
                }
                if (targetSlot < save.equippedSlots.Count)
                {
                    string tmp = save.equippedSlots[targetSlot];
                    save.equippedSlots[targetSlot] = heroId;
                    save.equippedSlots[existing] = tmp;
                }
            }
            else
            {
                while (save.equippedSlots.Count <= targetSlot) save.equippedSlots.Add(heroId);
                save.equippedSlots[targetSlot] = heroId;
            }
            SaveManager.Save();
        }

        // ---------------- MODALS ----------------
        private void BuildModalLayer()
        {
            _modalOverlay = CreateUI("ModalOverlay", _phoneFrame.transform);
            Stretch(_modalOverlay.GetComponent<RectTransform>());
            var bg = _modalOverlay.AddComponent<Image>();
            bg.color = new Color(0f, 0f, 0f, 0.68f);

            _modalContent = CreateBox("ModalBox", _modalOverlay.transform, Vector2.zero, new Vector2(360f, 440f),
                new Color(0.07f, 0.11f, 0.19f, 0.98f), new Color(0.96f, 0.75f, 0.2f, 0.9f));
            _modalOverlay.SetActive(false);
        }

        private Transform ResetModal(string title, float height = 420f)
        {
            _modalOverlay.SetActive(true);
            _modalContent.GetComponent<RectTransform>().sizeDelta = new Vector2(360f, height);
            foreach (Transform c in _modalContent.transform) Destroy(c.gameObject);

            CreateTextAt("ModalTitle", _modalContent.transform, title, 20, FontStyle.Bold, new Color(0.98f, 0.82f, 0.28f),
                new Vector2(-20f, height * 0.5f - 28f), new Vector2(280f, 34f), TextAnchor.MiddleLeft);
            CreateSmallButton(_modalContent.transform, "X", new Vector2(148f, height * 0.5f - 28f), new Vector2(34f, 34f),
                new Color(0.3f, 0.35f, 0.45f), () => _modalOverlay.SetActive(false));
            return _modalContent.transform;
        }

        private void OpenAlertModal(string title, string body)
        {
            var root = ResetModal(title, 220f);
            CreateTextAt("Body", root, body, 15, FontStyle.Normal, Color.white, Vector2.zero, new Vector2(310f, 90f));
            CreateSmallButton(root, "知道了", new Vector2(0f, -72f), new Vector2(140f, 40f), new Color(0.96f, 0.62f, 0.04f),
                () => _modalOverlay.SetActive(false));
        }

        private void OpenHeroDetailModal(string heroId)
        {
            var save = SaveManager.Data;
            var cfg = GameDataLoader.GetHero(heroId);
            bool unlocked = save.unlockedHeroes.Contains(heroId);
            int lv = SaveManager.GetHeroLevel(heroId);
            int shards = SaveManager.GetHeroShards(heroId);
            int shardReq = GameDataLoader.GetWeaponShardsRequired(lv);
            int coinCost = GameDataLoader.GetWeaponUpgradeCoins(heroId, lv);

            var root = ResetModal($"{cfg.name} · {cfg.weaponName}", 390f);
            var iconGo = CreateUI("Icon", root);
            var iRt = iconGo.GetComponent<RectTransform>();
            iRt.anchoredPosition = new Vector2(0f, 100f);
            iRt.sizeDelta = new Vector2(72f, 72f);
            iconGo.AddComponent<Image>().sprite = SpriteRegistry.GetHeroSprite(heroId) ?? SpriteRegistry.GetCircleSprite();

            CreateTextAt("Info", root,
                $"{cfg.role} ({(cfg.canStarter ? "可首发" : "宝箱/槽位助战")})\n{cfg.description}\n\n基础伤害: {cfg.baseDamage} | 攻击间隔: {cfg.fireIntervalMs}ms\n碎片进度: {shards}/{shardReq}",
                13, FontStyle.Normal, Color.white, new Vector2(0f, -15f), new Vector2(320f, 135f));

            if (unlocked)
            {
                CreateSmallButton(root, $"替换为上阵武器", new Vector2(-80f, -135f), new Vector2(148f, 44f),
                    new Color(0.18f, 0.62f, 0.88f), () =>
                    {
                        _selectedHeroForSwap = heroId;
                        _modalOverlay.SetActive(false);
                        RefreshLobbyUI();
                    });
                CreateSmallButton(root, $"升级 ({coinCost}金币)", new Vector2(80f, -135f), new Vector2(148f, 44f),
                    save.coins >= coinCost && shards >= shardReq ? new Color(0.16f, 0.72f, 0.42f) : new Color(0.35f, 0.35f, 0.42f), () =>
                    {
                        if (save.coins < coinCost || shards < shardReq)
                        {
                            OpenAlertModal("条件未满足", $"升级需 {coinCost} 金币且需要 {shardReq} 碎片（当前 {shards}）。");
                            return;
                        }
                        save.coins -= coinCost;
                        SaveManager.AddHeroShards(heroId, -shardReq);
                        SaveManager.SetHeroLevel(save, heroId, lv + 1);
                        SaveManager.Save();
                        AudioManager.Instance?.Play("chest_unlock");
                        OpenHeroDetailModal(heroId);
                        RefreshLobbyUI();
                    });
            }
            else if (cfg.unlockGems > 0)
            {
                CreateSmallButton(root, $"钻石解锁 ({cfg.unlockGems} 钻)", new Vector2(0f, -135f), new Vector2(220f, 44f),
                    new Color(0.18f, 0.65f, 0.92f), () =>
                    {
                        if (save.gems < cfg.unlockGems) { OpenAlertModal("钻石不足", $"解锁需要 {cfg.unlockGems} 钻石。"); return; }
                        save.gems -= cfg.unlockGems;
                        save.unlockedHeroes.Add(heroId);
                        SaveManager.SetHeroLevel(save, heroId, 1);
                        SaveManager.Save();
                        AudioManager.Instance?.Play("chest_unlock");
                        OpenHeroDetailModal(heroId);
                        RefreshLobbyUI();
                    });
            }
        }

        private void OpenCheckInModal()
        {
            var save = SaveManager.Data;
            bool canClaim = SaveManager.CanCheckInToday();
            int cycleDay = save.checkInCount % 7;
            var root = ResetModal($"七日签到 ({cycleDay}/7)", 400f);

            string listText = "";
            foreach (var rw in GameDataLoader.Config.checkInRewards)
            {
                bool done = (rw.day - 1) < cycleDay;
                listText += $"第 {rw.day} 天: {rw.label}  {(done ? "[已领取]" : rw.day - 1 == cycleDay && canClaim ? "[今日可领]" : "")}\n";
            }
            CreateTextAt("List", root, listText, 14, FontStyle.Normal, Color.white, new Vector2(0f, 20f), new Vector2(320f, 220f));

            CreateSmallButton(root, canClaim ? "领取今日签到奖励" : "今日已签到", new Vector2(0f, -140f), new Vector2(220f, 46f),
                canClaim ? new Color(0.16f, 0.72f, 0.42f) : new Color(0.3f, 0.35f, 0.42f), () =>
                {
                    if (!canClaim) return;
                    var rw = GameDataLoader.Config.checkInRewards[cycleDay];
                    if (rw.type == "coins") save.coins += rw.amount;
                    else if (rw.type == "gems") save.gems += rw.amount;
                    else if (rw.type == "stamina") save.stamina += rw.amount;
                    else if (rw.type == "tickets") save.tickets += rw.amount;
                    save.checkInCount++;
                    save.lastCheckInDate = DateTime.Now.ToString("yyyy-MM-dd");
                    SaveManager.Save();
                    AudioManager.Instance?.Play("chest_unlock");
                    OpenCheckInModal();
                    RefreshLobbyUI();
                });
        }

        private void OpenCodexModal()
        {
            var root = ResetModal($"全 {GameDataLoader.Config.heroOrder.Length} 款武器图鉴", 440f);
            CreateScrollView("CodexScroll", root, new Vector2(0f, -20f), new Vector2(330f, 340f), out Transform content);
            var vlg = content.gameObject.AddComponent<VerticalLayoutGroup>();
            vlg.spacing = 6f;
            vlg.childControlHeight = false;
            foreach (var id in GameDataLoader.Config.heroOrder)
            {
                var c = GameDataLoader.GetHero(id);
                var row = CreateBox("Cx_" + id, content, Vector2.zero, new Vector2(310f, 52f),
                    new Color(0.12f, 0.18f, 0.28f), new Color(0.25f, 0.35f, 0.48f));
                row.AddComponent<LayoutElement>().preferredHeight = 52f;
                CreateTextAt("Txt", row.transform, $"{c.name} ({c.weaponName}) - {c.role}", 13, FontStyle.Bold, Color.white,
                    Vector2.zero, new Vector2(290f, 44f), TextAnchor.MiddleLeft);
            }
        }

        private void OpenProfileModal()
        {
            var save = SaveManager.Data;
            var root = ResetModal("指挥官战绩", 300f);
            CreateTextAt("Stats", root,
                $"已通关关卡数: {save.clearedStages.Count} / 30\n累计击杀怪物: {save.totalKills}\n已解锁武器: {save.unlockedHeroes.Count} / {GameDataLoader.Config.heroOrder.Length}",
                16, FontStyle.Normal, Color.white, new Vector2(0f, 10f), new Vector2(300f, 150f));
        }

        private void OpenSettingsModal()
        {
            var save = SaveManager.Data;
            var root = ResetModal("游戏设置", 280f);
            CreateSmallButton(root, save.soundEnabled ? "战斗音效: 开启" : "战斗音效: 关闭", new Vector2(0f, 25f), new Vector2(260f, 46f),
                save.soundEnabled ? new Color(0.16f, 0.72f, 0.42f) : new Color(0.35f, 0.4f, 0.48f), () =>
                {
                    save.soundEnabled = !save.soundEnabled;
                    SaveManager.Save();
                    OpenSettingsModal();
                });
            CreateSmallButton(root, "重置本地存档进度", new Vector2(0f, -45f), new Vector2(260f, 44f),
                new Color(0.65f, 0.16f, 0.22f), () =>
                {
                    SaveManager.ResetSave();
                    _modalOverlay.SetActive(false);
                    RefreshLobbyUI();
                });
        }

        // ---------------- BATTLE HUD ----------------
        private void BuildBattleHudPanel()
        {
            _battleHudPanel = CreateUI("BattleHud", _phoneFrame.transform);
            Stretch(_battleHudPanel.GetComponent<RectTransform>());

            var topBar = CreateBox("HudTop", _battleHudPanel.transform, Vector2.zero, new Vector2(0f, 76f),
                new Color(0.04f, 0.08f, 0.15f, 0.85f), new Color(0.2f, 0.3f, 0.45f, 0.6f));
            var tRt = topBar.GetComponent<RectTransform>();
            tRt.anchorMin = new Vector2(0f, 1f);
            tRt.anchorMax = new Vector2(1f, 1f);
            tRt.pivot = new Vector2(0.5f, 1f);
            tRt.anchoredPosition = Vector2.zero;

            _hudStageTxt = CreateTextAt("St", topBar.transform, "第 1 关 · 0%", 14, FontStyle.Bold, Color.white,
                new Vector2(-115f, 18f), new Vector2(160f, 24f), TextAnchor.MiddleLeft);
            _hudKillsTxt = CreateTextAt("Kl", topBar.transform, "击杀: 0", 13, FontStyle.Bold, new Color(0.7f, 0.95f, 0.8f),
                new Vector2(20f, 18f), new Vector2(90f, 24f));
            _hudCoinsTxt = CreateTextAt("Cn", topBar.transform, "金币: 0", 13, FontStyle.Bold, new Color(1f, 0.85f, 0.25f),
                new Vector2(115f, 18f), new Vector2(90f, 24f));

            var progBg = CreateBox("ProgBg", topBar.transform, new Vector2(-40f, -14f), new Vector2(200f, 14f),
                new Color(0.1f, 0.15f, 0.25f), Color.gray);
            var pFillGo = CreateUI("Fill", progBg.transform);
            Stretch(pFillGo.GetComponent<RectTransform>());
            _hudProgressFill = pFillGo.AddComponent<Image>();
            _hudProgressFill.sprite = SpriteRegistry.GetSquareSprite();
            _hudProgressFill.type = Image.Type.Filled;
            _hudProgressFill.fillMethod = Image.FillMethod.Horizontal;
            _hudProgressFill.color = new Color(0.22f, 0.74f, 0.97f);

            var spdBtn = CreateSmallButton(topBar.transform, "1x", new Vector2(95f, -14f), new Vector2(46f, 26f),
                new Color(0.2f, 0.35f, 0.55f), () =>
                {
                    _battle.SpeedMult = _battle.SpeedMult > 1.5f ? 1f : 2f;
                    _hudSpeedTxt.text = _battle.SpeedMult > 1.5f ? "2x" : "1x";
                });
            _hudSpeedTxt = spdBtn.GetComponentInChildren<Text>();

            CreateSmallButton(topBar.transform, "撤退", new Vector2(158f, -14f), new Vector2(64f, 26f),
                new Color(0.65f, 0.2f, 0.25f), () => ShowLobby());

            // Boss Bar
            _hudBossBarGo = CreateBox("BossBar", _battleHudPanel.transform, new Vector2(0f, 290f), new Vector2(300f, 34f),
                new Color(0.18f, 0.05f, 0.08f, 0.92f), new Color(0.95f, 0.3f, 0.3f));
            var bfGo = CreateUI("BossFill", _hudBossBarGo.transform);
            Stretch(bfGo.GetComponent<RectTransform>());
            _hudBossFill = bfGo.AddComponent<Image>();
            _hudBossFill.sprite = SpriteRegistry.GetSquareSprite();
            _hudBossFill.type = Image.Type.Filled;
            _hudBossFill.fillMethod = Image.FillMethod.Horizontal;
            _hudBossFill.color = new Color(0.94f, 0.25f, 0.25f, 0.85f);
            _hudBossTxt = CreateTextAt("BossLbl", _hudBossBarGo.transform, "BOSS", 13, FontStyle.Bold, Color.white, Vector2.zero, new Vector2(280f, 26f));
            _hudBossBarGo.SetActive(false);

            _hudHpTxt = CreateTextAt("HpLbl", _battleHudPanel.transform, "防线耐久: 100/100", 13, FontStyle.Bold, Color.white,
                new Vector2(0f, -350f), new Vector2(240f, 26f));

            // Result overlay
            _resultOverlay = CreateUI("ResultOverlay", _battleHudPanel.transform);
            Stretch(_resultOverlay.GetComponent<RectTransform>());
            _resultOverlay.AddComponent<Image>().color = new Color(0f, 0f, 0f, 0.72f);
            _resultOverlay.SetActive(false);
        }

        private void EnterBattle()
        {
            _screen = ScreenState.Battle;
            HideAllScreens();
            _battleHudPanel.SetActive(true);
            int targetStage = SaveManager.Data.selectedStage;
            _battle.StartBattle(targetStage, _battleMode, OnBattleFinished, OnBattleHudTick);
        }

        private void OnBattleHudTick(float hp, float maxHp, float pct, string bossName, float bossHp, float bossMaxHp,
            int kills, int coins, int overdriveSec, List<string> squad, BattleModifiers mods)
        {
            _hudStageTxt.text = $"第 {SaveManager.Data.selectedStage} 关 · {Mathf.RoundToInt(pct)}%";
            _hudKillsTxt.text = $"击杀: {kills}";
            _hudCoinsTxt.text = $"金币: {coins}";
            _hudProgressFill.fillAmount = Mathf.Clamp01(pct / 100f);
            _hudHpTxt.text = $"防线耐久: {Mathf.CeilToInt(hp)}/{Mathf.CeilToInt(maxHp)}";

            if (!string.IsNullOrEmpty(bossName) && bossMaxHp > 0f)
            {
                _hudBossBarGo.SetActive(true);
                _hudBossFill.fillAmount = Mathf.Clamp01(bossHp / bossMaxHp);
                _hudBossTxt.text = $"{bossName} ({Mathf.CeilToInt(bossHp)})";
            }
            else
            {
                _hudBossBarGo.SetActive(false);
            }
        }

        private void OnBattleFinished(BattleResult res)
        {
            var save = SaveManager.Data;
            save.coins += res.coinsEarned;
            save.gems += res.gemsEarned;
            save.totalKills += res.kills;
            if (res.victory)
            {
                if (!save.clearedStages.Contains(res.globalStage)) save.clearedStages.Add(res.globalStage);
                save.maxUnlockedStage = Mathf.Clamp(Mathf.Max(save.maxUnlockedStage, res.globalStage + 1), 1, 30);
                if (_battleMode == "normal") save.selectedStage = Mathf.Clamp(res.globalStage + 1, 1, 30);
            }
            foreach (var kv in res.shardDrops) SaveManager.AddHeroShards(kv.Key, kv.Value);
            SaveManager.Save();

            _resultOverlay.SetActive(true);
            foreach (Transform c in _resultOverlay.transform) Destroy(c.gameObject);

            var box = CreateBox("ResBox", _resultOverlay.transform, Vector2.zero, new Vector2(340f, 360f),
                new Color(0.07f, 0.11f, 0.19f, 0.98f), res.victory ? new Color(0.98f, 0.78f, 0.2f) : new Color(0.94f, 0.27f, 0.27f));
            CreateTextAt("Title", box.transform, res.victory ? "防线胜利！" : "防线失守", 28, FontStyle.Bold,
                res.victory ? new Color(1f, 0.85f, 0.2f) : new Color(0.98f, 0.45f, 0.45f),
                new Vector2(0f, 130f), new Vector2(300f, 44f));
            CreateTextAt("Rewards", box.transform,
                $"关卡进度: {Mathf.RoundToInt(res.progressPct)}%\n击杀怪物: {res.kills}\n获得金币: +{res.coinsEarned}   获得钻石: +{res.gemsEarned}",
                16, FontStyle.Normal, Color.white, new Vector2(0f, 40f), new Vector2(300f, 95f));

            if (res.victory && res.globalStage < 30 && _battleMode == "normal")
            {
                CreateSmallButton(box.transform, "挑战下一关", new Vector2(0f, -65f), new Vector2(220f, 46f),
                    new Color(0.16f, 0.72f, 0.42f), () =>
                    {
                        if (save.stamina >= 3) save.stamina -= 3;
                        SaveManager.Save();
                        StartLoading(ScreenState.Battle, $"正在部署第 {save.selectedStage} 关", 0.7f);
                    });
            }
            else
            {
                CreateSmallButton(box.transform, "再次挑战", new Vector2(0f, -65f), new Vector2(220f, 46f),
                    new Color(0.92f, 0.55f, 0.08f), () => StartLoading(ScreenState.Battle, "正在重新部署防线", 0.7f));
            }
            CreateSmallButton(box.transform, "返回主界面", new Vector2(0f, -125f), new Vector2(220f, 44f),
                new Color(0.25f, 0.35f, 0.5f), ShowLobby);
        }

        // ---------------- UGUI HELPERS ----------------
        private GameObject CreateUI(string name, Transform parent)
        {
            var go = new GameObject(name, typeof(RectTransform));
            go.transform.SetParent(parent, false);
            return go;
        }

        private void Stretch(RectTransform rt)
        {
            rt.anchorMin = Vector2.zero;
            rt.anchorMax = Vector2.one;
            rt.offsetMin = Vector2.zero;
            rt.offsetMax = Vector2.zero;
        }

        private GameObject CreateBox(string name, Transform parent, Vector2 pos, Vector2 size, Color fill, Color outlineCol)
        {
            var go = CreateUI(name, parent);
            var rt = go.GetComponent<RectTransform>();
            rt.anchoredPosition = pos;
            rt.sizeDelta = size;
            var img = go.AddComponent<Image>();
            img.sprite = SpriteRegistry.GetSquareSprite();
            img.color = fill;
            var ol = go.AddComponent<Outline>();
            ol.effectColor = outlineCol;
            ol.effectDistance = new Vector2(2f, -2f);
            return go;
        }

        private Text AddText(GameObject go, string content, int size, FontStyle style, Color col, TextAnchor align)
        {
            var t = go.AddComponent<Text>();
            t.font = _font;
            t.text = content;
            t.fontSize = size;
            t.fontStyle = style;
            t.color = col;
            t.alignment = align;
            t.horizontalOverflow = HorizontalWrapMode.Wrap;
            t.verticalOverflow = VerticalWrapMode.Overflow;
            return t;
        }

        private Text CreateText(string name, Transform parent, string content, int size, FontStyle style, Color col, TextAnchor align)
        {
            var go = CreateUI(name, parent);
            Stretch(go.GetComponent<RectTransform>());
            return AddText(go, content, size, style, col, align);
        }

        private Text CreateTextAt(string name, Transform parent, string content, int size, FontStyle style, Color col, Vector2 pos, Vector2 sz, TextAnchor align = TextAnchor.MiddleCenter)
        {
            var go = CreateUI(name, parent);
            var rt = go.GetComponent<RectTransform>();
            rt.anchoredPosition = pos;
            rt.sizeDelta = sz;
            return AddText(go, content, size, style, col, align);
        }

        private Button CreateSmallButton(Transform parent, string label, Vector2 pos, Vector2 size, Color bgCol, Action onClick)
        {
            var go = CreateBox("Btn_" + label, parent, pos, size, bgCol, new Color(0.05f, 0.08f, 0.14f, 0.9f));
            var btn = go.AddComponent<Button>();
            btn.onClick.AddListener(() => onClick?.Invoke());
            CreateText("Txt", go.transform, label, 13, FontStyle.Bold, Color.white, TextAnchor.MiddleCenter);
            return btn;
        }

        private Text CreateResourcePill(Transform parent, string iconName, Vector2 pos)
        {
            var box = CreateBox("Pill_" + iconName, parent, pos, new Vector2(92f, 28f),
                new Color(0.04f, 0.07f, 0.13f, 0.9f), new Color(0.25f, 0.35f, 0.5f, 0.8f));
            var iGo = CreateUI("Ic", box.transform);
            var iRt = iGo.GetComponent<RectTransform>();
            iRt.anchoredPosition = new Vector2(-30f, 0f);
            iRt.sizeDelta = new Vector2(20f, 20f);
            iGo.AddComponent<Image>().sprite = SpriteRegistry.GetIconSprite(iconName) ?? SpriteRegistry.GetCircleSprite();
            return CreateTextAt("Val", box.transform, "0", 12, FontStyle.Bold, Color.white, new Vector2(10f, 0f), new Vector2(58f, 22f));
        }

        private GameObject CreateScrollView(string name, Transform parent, Vector2 pos, Vector2 size, out Transform content)
        {
            var svGo = CreateBox(name, parent, pos, size, new Color(0.04f, 0.07f, 0.13f, 0.65f), new Color(0.2f, 0.3f, 0.45f, 0.5f));
            var sr = svGo.AddComponent<ScrollRect>();
            sr.horizontal = false;
            sr.vertical = true;

            var vp = CreateUI("Viewport", svGo.transform);
            Stretch(vp.GetComponent<RectTransform>());
            vp.AddComponent<RectMask2D>();

            var ct = CreateUI("Content", vp.transform);
            var ctRt = ct.GetComponent<RectTransform>();
            ctRt.anchorMin = new Vector2(0f, 1f);
            ctRt.anchorMax = new Vector2(1f, 1f);
            ctRt.pivot = new Vector2(0.5f, 1f);
            ctRt.sizeDelta = new Vector2(0f, 0f);
            var csf = ct.AddComponent<ContentSizeFitter>();
            csf.verticalFit = ContentSizeFitter.FitMode.PreferredSize;

            sr.viewport = vp.GetComponent<RectTransform>();
            sr.content = ctRt;
            content = ct.transform;
            return svGo;
        }
    }
}
