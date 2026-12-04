using System;
using System.Collections.Generic;
using UnityEngine;

namespace HomeDefense
{
    public class BattleArenaController : MonoBehaviour
    {
        public const float LogicalW = 420f;
        public const float LogicalH = 720f;
        public const float RoadLeft = 54f;
        public const float RoadRight = 366f;
        public const float RoadMid = 210f;
        public const float LeftLaneCenter = (RoadLeft + RoadMid - 4f) * 0.5f;
        public const float RightLaneCenter = (RoadMid + 4f + RoadRight) * 0.5f;
        public const float BarricadeY = 548f;
        public const float VehicleY = 618f;

        private const float WorldScale = 0.01f;

        private class BulletEntity
        {
            public int id;
            public float x, y, vx, vy;
            public float damage;
            public string heroId;
            public int pierceLeft;
            public bool isCrit;
            public HashSet<int> hitIds = new HashSet<int>();
            public string behavior;
            public float radius;
            public float spin;
            public int bouncesLeft;
            public bool returning;
            public float traveled;
            public float maxDist;
            public float knockback;
            public float slowSec;
            public float slowMult = 0.62f;
            public float burnDps;
            public float burnSec;
            public float coinDropChance;
            public int chainCount;
            public int splitCount;
            public float age;
            public float wavePhase;
            public GameObject go;
            public SpriteRenderer sr;
        }

        private class CudgelEntity
        {
            public float x, y, targetX, targetY, speed, radius, damage, life, tickTimer, spin;
            public bool arrived;
            public string heroId;
            public GameObject go;
        }

        private class TornadoEntity
        {
            public float x, y, vx, vy, radius, damage, life, maxLife, tickTimer, spin;
            public string heroId;
            public GameObject go;
        }

        private class PuddleEntity
        {
            public string kind;
            public float x, y, radius, damage, life, maxLife, tickTimer, slowMult;
            public string heroId;
            public GameObject go;
            public SpriteRenderer sr;
        }

        private class EffectEntity
        {
            public float life, maxLife;
            public GameObject go;
            public SpriteRenderer sr;
            public LineRenderer lr;
        }

        private class EnemyEntity
        {
            public int id;
            public int lane;
            public float x, y, speed, hp, maxHp, radius, hitFlash, wobbleOffset, age, vx;
            public string kind; // mob, crab, miniboss, boss
            public string species; // primary, agile, armored
            public int coinValue;
            public float slowTimer;
            public float slowMult = 1f;
            public float burnTimer;
            public float burnDps;
            public string bossState = "patrol";
            public int bossDir = 1;
            public float bossTimer = 2f;
            public float bossTargetY = 128f;
            public float nextActionAt;
            public GameObject go;
            public SpriteRenderer sr;
            public Transform hpFill;
            public GameObject hpRoot;
        }

        private class CrateEntity
        {
            public int id;
            public int lane;
            public float x, y, w, h, hp, maxHp, speed, hitFlash;
            public bool isGolden;
            public string rewardHero;
            public string rewardType;
            public string badgeLabel;
            public GameObject go;
            public SpriteRenderer sr;
            public Transform hpFill;
        }

        private class ParticleEntity
        {
            public float x, y, vx, vy, life, maxLife, size;
            public GameObject go;
            public SpriteRenderer sr;
        }

        private class FloatingTextEntity
        {
            public float x, y, life, maxLife;
            public GameObject go;
            public TextMesh tm;
        }

        public bool IsRunning { get; private set; }
        public bool IsPaused { get; set; }
        public float SpeedMult { get; set; } = 1f;

        private string _mode = "normal";
        private StageConfig _stage;
        private MapConfig _map;
        private Action<BattleResult> _onFinish;
        private Action<float, float, float, string, float, float, int, int, int, List<string>, BattleModifiers> _onHudTick;

        private GameObject _worldRoot;
        private SpriteRenderer _bgRenderer;
        private GameObject _chariotGo;
        private SpriteRenderer _chariotSr;
        private GameObject _barricadeGo;
        private Transform _barricadeHpFill;
        private readonly List<SpriteRenderer> _turretIcons = new List<SpriteRenderer>();

        private float _vehicleX = LogicalW * 0.5f;
        private float _targetX = LogicalW * 0.5f;
        private float _barricadeHp;
        private float _maxBarricadeHp;
        private float _elapsed;
        private float _battleActiveSec;
        private float _totalDuration;
        private bool _bossSpawned;
        private bool _bossDefeated;
        private bool _ended;
        private int _kills;
        private int _coins;
        private float _overdriveUntil;
        private float _screenShake;
        private float _waveTimer;
        private float _bossSummonTimer;
        private float _crateTimer;
        private int _nextId = 1;

        private readonly List<string> _squad = new List<string>();
        private readonly Dictionary<string, float> _heroLastFire = new Dictionary<string, float>();
        private readonly Dictionary<string, float> _heroDamage = new Dictionary<string, float>();
        private readonly Dictionary<string, int> _shardDrops = new Dictionary<string, int>();
        private BattleModifiers _modifiers;

        private readonly List<BulletEntity> _bullets = new List<BulletEntity>();
        private readonly List<CudgelEntity> _cudgels = new List<CudgelEntity>();
        private readonly List<TornadoEntity> _tornados = new List<TornadoEntity>();
        private readonly List<PuddleEntity> _puddles = new List<PuddleEntity>();
        private readonly List<EffectEntity> _effects = new List<EffectEntity>();
        private readonly List<EnemyEntity> _enemies = new List<EnemyEntity>();
        private readonly List<CrateEntity> _crates = new List<CrateEntity>();
        private readonly List<ParticleEntity> _particles = new List<ParticleEntity>();
        private readonly List<FloatingTextEntity> _floaters = new List<FloatingTextEntity>();

        private Camera _cam;

        public static Vector3 ToWorld(float px, float py, float z = 0f)
        {
            return new Vector3((px - 210f) * WorldScale, (360f - py) * WorldScale, z);
        }

        public void StartBattle(
            int globalStage,
            string mode,
            Action<BattleResult> onFinish,
            Action<float, float, float, string, float, float, int, int, int, List<string>, BattleModifiers> onHudTick)
        {
            CleanupWorld();
            _mode = mode;
            _stage = GameDataLoader.GetStage(globalStage);
            _map = GameDataLoader.GetMap(_stage.mapId);
            _onFinish = onFinish;
            _onHudTick = onHudTick;

            _cam = Camera.main;
            if (_cam != null)
            {
                _cam.orthographic = true;
                _cam.orthographicSize = 3.6f;
                _cam.transform.position = new Vector3(0f, 0f, -10f);
                _cam.backgroundColor = new Color(0.04f, 0.07f, 0.13f, 1f);
            }

            var save = SaveManager.Data;
            var r = save.reinforcements;
            _maxBarricadeHp = 100f + r.barricadeShield * 25f;
            _barricadeHp = _maxBarricadeHp;
            _totalDuration = mode == "dungeon" ? 48f : _stage.durationSec;

            _modifiers = new BattleModifiers
            {
                damageMult = 1f + r.chariotDamage * 0.08f,
                fireRateMult = 1f + r.chariotFireRate * 0.05f,
                extraStreams = r.initialStreamLv,
                pierceCount = 0,
                critChance = Mathf.Min(0.75f, 0.08f + r.critChanceLv * 0.03f),
                critDamageMult = 1.75f + r.critDamageLv * 0.15f,
                crateDamageMult = 1f + r.crateMasteryLv * 0.12f,
                spreadShot = false
            };

            _vehicleX = LogicalW * 0.5f;
            _targetX = LogicalW * 0.5f;
            _elapsed = 0f;
            _battleActiveSec = 0f;
            _bossSpawned = false;
            _bossDefeated = false;
            _ended = false;
            IsPaused = false;
            _kills = 0;
            _coins = 0;
            _overdriveUntil = 0f;
            _screenShake = 0f;
            _waveTimer = 0.5f;
            _bossSummonTimer = 4.5f;
            _crateTimer = 1.0f;
            _nextId = 1;

            _squad.Clear();
            string startHero = save.equippedSlots.Count > 0 ? save.equippedSlots[0] : "bullet";
            var startCfg = GameDataLoader.GetHero(startHero);
            if (startCfg == null || !startCfg.canStarter) startHero = "bullet";
            _squad.Add(startHero);

            _heroLastFire.Clear();
            _heroDamage.Clear();
            _heroDamage[startHero] = 0f;
            _shardDrops.Clear();

            BuildWorldVisuals();
            SpawnOpeningFormation();
            IsRunning = true;
        }

        public void StopBattle()
        {
            IsRunning = false;
            CleanupWorld();
        }

        private void BuildWorldVisuals()
        {
            _worldRoot = new GameObject("BattleWorld");

            // Background Map
            var bgGo = new GameObject("MapBg");
            bgGo.transform.SetParent(_worldRoot.transform);
            _bgRenderer = bgGo.AddComponent<SpriteRenderer>();
            _bgRenderer.sortingOrder = -20;
            Sprite bgSp = SpriteRegistry.GetSprite("Textures/" + _map.bgTextureKey);
            if (bgSp != null)
            {
                _bgRenderer.sprite = bgSp;
                float scaleX = (LogicalW * WorldScale) / bgSp.bounds.size.x;
                float scaleY = (LogicalH * WorldScale) / bgSp.bounds.size.y;
                float s = Mathf.Max(scaleX, scaleY);
                bgGo.transform.localScale = new Vector3(s, s, 1f);
            }
            if (_map.id == 4) _bgRenderer.color = new Color(0.8f, 0.72f, 0.95f, 1f);
            else if (_map.id == 5) _bgRenderer.color = new Color(0.75f, 0.85f, 1f, 1f);
            else if (_map.id == 6) _bgRenderer.color = new Color(1f, 0.82f, 0.78f, 1f);

            // Barricade line
            _barricadeGo = new GameObject("Barricade");
            _barricadeGo.transform.SetParent(_worldRoot.transform);
            _barricadeGo.transform.position = ToWorld(RoadMid, BarricadeY, 0f);
            var barSr = _barricadeGo.AddComponent<SpriteRenderer>();
            barSr.sprite = SpriteRegistry.GetSquareSprite();
            barSr.color = new Color(0.28f, 0.36f, 0.48f, 0.9f);
            barSr.sortingOrder = 2;
            _barricadeGo.transform.localScale = new Vector3((RoadRight - RoadLeft) * WorldScale, 0.14f, 1f);

            // Barricade HP bar
            var hpBg = new GameObject("BarricadeHpBg");
            hpBg.transform.SetParent(_worldRoot.transform);
            hpBg.transform.position = ToWorld(RoadMid, BarricadeY + 14f, 0f);
            var hpBgSr = hpBg.AddComponent<SpriteRenderer>();
            hpBgSr.sprite = SpriteRegistry.GetSquareSprite();
            hpBgSr.color = new Color(0.06f, 0.09f, 0.16f, 0.9f);
            hpBgSr.sortingOrder = 3;
            hpBg.transform.localScale = new Vector3(2.4f, 0.1f, 1f);

            var hpFillGo = new GameObject("BarricadeHpFill");
            hpFillGo.transform.SetParent(hpBg.transform);
            hpFillGo.transform.localPosition = Vector3.zero;
            var hpFillSr = hpFillGo.AddComponent<SpriteRenderer>();
            hpFillSr.sprite = SpriteRegistry.GetSquareSprite();
            hpFillSr.color = new Color(0.13f, 0.77f, 0.37f, 1f);
            hpFillSr.sortingOrder = 4;
            _barricadeHpFill = hpFillGo.transform;

            // Player Chariot
            _chariotGo = new GameObject("Chariot");
            _chariotGo.transform.SetParent(_worldRoot.transform);
            _chariotGo.transform.position = ToWorld(_vehicleX, VehicleY, 0f);
            _chariotSr = _chariotGo.AddComponent<SpriteRenderer>();
            _chariotSr.sprite = SpriteRegistry.GetSprite("Sprites/chariot_vehicle") ?? SpriteRegistry.GetCircleSprite();
            _chariotSr.sortingOrder = 20;
            if (_chariotSr.sprite != null)
            {
                float targetSize = 0.88f;
                float sc = targetSize / Mathf.Max(_chariotSr.sprite.bounds.size.x, _chariotSr.sprite.bounds.size.y);
                _chariotGo.transform.localScale = new Vector3(sc, sc, 1f);
            }

            // 4 turret icon markers on Chariot
            _turretIcons.Clear();
            Vector2[] offsets =
            {
                new Vector2(0f, 0.18f),
                new Vector2(-0.26f, -0.02f),
                new Vector2(0.26f, -0.02f),
                new Vector2(0f, -0.22f)
            };
            for (int i = 0; i < 4; i++)
            {
                var tGo = new GameObject("Turret_" + i);
                tGo.transform.SetParent(_chariotGo.transform);
                tGo.transform.position = _chariotGo.transform.position + (Vector3)offsets[i];
                var tSr = tGo.AddComponent<SpriteRenderer>();
                tSr.sortingOrder = 22;
                tGo.transform.localScale = Vector3.one * (0.28f / Mathf.Max(0.01f, _chariotGo.transform.localScale.x));
                _turretIcons.Add(tSr);
            }
            RefreshTurretVisuals();
        }

        private void RefreshTurretVisuals()
        {
            for (int i = 0; i < _turretIcons.Count; i++)
            {
                if (i < _squad.Count)
                {
                    _turretIcons[i].enabled = true;
                    _turretIcons[i].sprite = SpriteRegistry.GetHeroSprite(_squad[i]) ?? SpriteRegistry.GetCircleSprite();
                }
                else
                {
                    _turretIcons[i].enabled = false;
                }
            }
        }

        private void SpawnOpeningFormation()
        {
            int openRows = _stage.globalStage <= 2 ? 2 : 3;
            for (int row = 0; row < openRows; row++)
            {
                float yBase = 88f + row * 50f;
                for (int lane = 0; lane < 2; lane++)
                {
                    float cx = lane == 0 ? LeftLaneCenter : RightLaneCenter;
                    int count = 2 + (row == 0 ? 1 : 0);
                    for (int c = 0; c < count; c++)
                    {
                        float ox = (c - (count - 1) * 0.5f) * 34f;
                        string sp = (row + c) % 3 == 0 ? "agile" : "primary";
                        SpawnMob(lane, cx + ox, yBase + (c % 2) * 14f, sp);
                    }
                }
            }
        }

        private void SpawnMob(int lane, float x, float y, string species)
        {
            bool isArmored = species == "armored";
            bool isAgile = species == "agile";
            float progress = Mathf.Clamp01(_elapsed / Mathf.Max(1f, _totalDuration));
            float earlyRamp = _stage.globalStage <= 3 ? 0.55f + progress * 0.55f : 0.72f + progress * 0.58f;
            float hpMult = isArmored ? 2.5f : isAgile ? 0.85f : 1.08f;
            float hp = Mathf.Round((32f + _stage.globalStage * 10f) * _stage.mobHpMult * hpMult * earlyRamp);
            float spd = (isAgile ? 46f : isArmored ? 24f : 32f) * _stage.mobSpeedMult;
            float radius = isArmored ? 21f : isAgile ? 15f : 16f;

            string key = GetBiomeMobKey(species);
            var go = new GameObject("Mob_" + _nextId);
            go.transform.SetParent(_worldRoot.transform);
            go.transform.position = ToWorld(x, y, 0f);

            var sr = go.AddComponent<SpriteRenderer>();
            sr.sprite = SpriteRegistry.GetSprite("Sprites/" + key) ?? SpriteRegistry.GetCircleSprite();
            sr.sortingOrder = 10;
            float drawWorld = (isArmored ? 0.58f : isAgile ? 0.50f : 0.48f);
            float sc = drawWorld / Mathf.Max(0.01f, Mathf.Max(sr.sprite.bounds.size.x, sr.sprite.bounds.size.y));
            go.transform.localScale = new Vector3(sc, sc, 1f);

            var hpInfo = CreateWorldHpBar(go.transform, 0.42f, 0.36f, new Color(0.94f, 0.27f, 0.27f, 1f));
            _enemies.Add(new EnemyEntity
            {
                id = _nextId++,
                lane = lane,
                x = x,
                y = y,
                speed = spd,
                hp = hp,
                maxHp = hp,
                radius = radius,
                kind = isArmored ? "crab" : "mob",
                species = species,
                coinValue = isArmored ? 9 : 4,
                wobbleOffset = UnityEngine.Random.Range(0f, 4f),
                go = go,
                sr = sr,
                hpRoot = hpInfo.root,
                hpFill = hpInfo.fill
            });
        }

        private void SpawnBoss()
        {
            _bossSpawned = true;
            bool isMajor = _mode == "dungeon" || _stage.isMajorBoss;
            string bossKey = _map.bossType == "bee" ? "boss_forest" : _map.bossType == "pharaoh" ? "boss_desert" : "boss_ocean";
            float hp = _mode == "dungeon" ? _stage.bossHp * 1.4f : _stage.bossHp;
            float radius = isMajor ? 52f : 42f;

            var go = new GameObject("Boss");
            go.transform.SetParent(_worldRoot.transform);
            go.transform.position = ToWorld(RoadMid, -70f, 0f);
            var sr = go.AddComponent<SpriteRenderer>();
            sr.sprite = SpriteRegistry.GetSprite("Sprites/" + bossKey) ?? SpriteRegistry.GetCircleSprite();
            sr.sortingOrder = 15;
            float drawWorld = radius * 2.2f * WorldScale;
            float sc = drawWorld / Mathf.Max(0.01f, Mathf.Max(sr.sprite.bounds.size.x, sr.sprite.bounds.size.y));
            go.transform.localScale = new Vector3(sc, sc, 1f);

            var hpInfo = CreateWorldHpBar(go.transform, 1.0f, 0.65f, new Color(0.98f, 0.45f, 0.09f, 1f));
            _enemies.Add(new EnemyEntity
            {
                id = _nextId++,
                lane = 0,
                x = RoadMid,
                y = -70f,
                speed = isMajor ? 22f : 26f,
                hp = hp,
                maxHp = hp,
                radius = radius,
                kind = isMajor ? "boss" : "miniboss",
                species = "boss",
                coinValue = isMajor ? 180 : 65,
                bossState = "patrol",
                bossDir = 1,
                bossTimer = 1.8f,
                bossTargetY = isMajor ? 132f : 120f,
                go = go,
                sr = sr,
                hpRoot = hpInfo.root,
                hpFill = hpInfo.fill
            });
            AudioManager.Instance?.Play("explosion");
            AddFloatingText(RoadMid, 95f, isMajor ? "大 Boss 降临！" : "小 Boss 来袭！", new Color(1f, 0.85f, 0.2f));
        }

        private string GetBiomeMobKey(string species)
        {
            if (_map.bossType == "bee")
                return species == "agile" ? "monster_forest_wasp" : species == "armored" ? "monster_forest_beetle" : "monster_forest";
            if (_map.bossType == "pharaoh")
                return species == "agile" ? "monster_desert_scorpion" : species == "armored" ? "monster_desert_scarab" : "monster_desert";
            return species == "agile" ? "monster_ocean_jelly" : species == "armored" ? "monster_ocean_crab" : "monster_ocean";
        }

        private (GameObject root, Transform fill) CreateWorldHpBar(Transform parent, float widthWorld, float yOffsetWorld, Color fillColor)
        {
            var root = new GameObject("HpBar");
            root.transform.SetParent(parent);
            root.transform.localPosition = new Vector3(0f, yOffsetWorld / Mathf.Max(0.01f, parent.localScale.y), 0f);
            root.transform.localScale = new Vector3(1f / Mathf.Max(0.01f, parent.localScale.x), 1f / Mathf.Max(0.01f, parent.localScale.y), 1f);

            var bg = new GameObject("Bg");
            bg.transform.SetParent(root.transform);
            bg.transform.localPosition = Vector3.zero;
            bg.transform.localScale = new Vector3(widthWorld, 0.06f, 1f);
            var bgSr = bg.AddComponent<SpriteRenderer>();
            bgSr.sprite = SpriteRegistry.GetSquareSprite();
            bgSr.color = new Color(0.06f, 0.09f, 0.16f, 0.85f);
            bgSr.sortingOrder = 18;

            var fill = new GameObject("Fill");
            fill.transform.SetParent(root.transform);
            fill.transform.localPosition = Vector3.zero;
            fill.transform.localScale = new Vector3(widthWorld, 0.045f, 1f);
            var fSr = fill.AddComponent<SpriteRenderer>();
            fSr.sprite = SpriteRegistry.GetSquareSprite();
            fSr.color = fillColor;
            fSr.sortingOrder = 19;

            return (root, fill.transform);
        }

        private void Update()
        {
            if (!IsRunning || IsPaused || _ended) return;

            HandleInput();

            float dt = Mathf.Min(0.05f, Time.deltaTime) * SpeedMult;
            StepSimulation(dt);

            if (_cam != null)
            {
                if (_screenShake > 0f)
                {
                    _screenShake = Mathf.Max(0f, _screenShake - dt * 24f);
                    _cam.transform.position = new Vector3(
                        UnityEngine.Random.Range(-1f, 1f) * _screenShake * 0.005f,
                        UnityEngine.Random.Range(-1f, 1f) * _screenShake * 0.005f,
                        -10f
                    );
                }
                else
                {
                    _cam.transform.position = new Vector3(0f, 0f, -10f);
                }
            }

            // Push HUD state
            EnemyEntity boss = _enemies.Find(e => e.kind == "boss" || e.kind == "miniboss");
            float pct = Mathf.Clamp(_elapsed / Mathf.Max(1f, _totalDuration) * 100f, 0f, 100f);
            _onHudTick?.Invoke(
                _barricadeHp,
                _maxBarricadeHp,
                pct,
                boss != null ? _stage.bossName : "",
                boss != null ? boss.hp : 0f,
                boss != null ? boss.maxHp : 0f,
                _kills,
                _coins,
                Mathf.Max(0, Mathf.CeilToInt(_overdriveUntil - _elapsed)),
                _squad,
                _modifiers
            );
        }

        private void HandleInput()
        {
            float moveAxis = 0f;
            if (Input.GetKey(KeyCode.A) || Input.GetKey(KeyCode.LeftArrow)) moveAxis -= 1f;
            if (Input.GetKey(KeyCode.D) || Input.GetKey(KeyCode.RightArrow)) moveAxis += 1f;
            if (Mathf.Abs(moveAxis) > 0.01f)
            {
                _targetX = Mathf.Clamp(_targetX + moveAxis * 340f * Time.deltaTime, RoadLeft + 18f, RoadRight - 18f);
            }

            if (Input.GetMouseButton(0) && _cam != null)
            {
                Vector3 wp = _cam.ScreenToWorldPoint(Input.mousePosition);
                if (wp.y < 2.8f && wp.y > -3.5f)
                {
                    float logicalX = wp.x / WorldScale + 210f;
                    _targetX = Mathf.Clamp(logicalX, RoadLeft + 18f, RoadRight - 18f);
                }
            }
        }

        private void StepSimulation(float dt)
        {
            _elapsed += dt;
            _battleActiveSec += dt;

            // Smooth chariot movement
            _vehicleX += (_targetX - _vehicleX) * Mathf.Min(1f, dt * 15f);
            if (_chariotGo != null)
            {
                _chariotGo.transform.position = ToWorld(_vehicleX, VehicleY, 0f);
            }

            // Barricade HP bar update
            if (_barricadeHpFill != null)
            {
                float ratio = Mathf.Clamp01(_barricadeHp / Mathf.Max(1f, _maxBarricadeHp));
                _barricadeHpFill.localScale = new Vector3(2.36f * ratio, 0.06f, 1f);
                _barricadeHpFill.localPosition = new Vector3(-2.36f * (1f - ratio) * 0.5f, 0f, 0f);
            }

            // Boss trigger
            if (!_bossSpawned && _elapsed >= _totalDuration * 0.65f)
            {
                SpawnBoss();
            }

            // Wave spawning
            _waveTimer -= dt;
            if (_waveTimer <= 0f)
            {
                float progress = Mathf.Clamp01(_elapsed / Mathf.Max(1f, _totalDuration));
                _waveTimer = _bossSpawned ? 2.4f : Mathf.Lerp(1.65f, 1.05f, progress);
                int count = _bossSpawned ? 2 : (progress > 0.5f ? 4 : 3);
                for (int i = 0; i < count; i++)
                {
                    int lane = UnityEngine.Random.value < 0.5f ? 0 : 1;
                    float cx = lane == 0 ? LeftLaneCenter : RightLaneCenter;
                    float x = Mathf.Clamp(cx + UnityEngine.Random.Range(-42f, 42f), RoadLeft + 22f, RoadRight - 22f);
                    float y = -28f - i * 16f;
                    float roll = UnityEngine.Random.value;
                    string sp = roll < 0.18f && progress > 0.25f ? "armored" : roll < 0.5f ? "agile" : "primary";
                    SpawnMob(lane, x, y, sp);
                }
            }

            // Crate spawning (All combat buffs + new squad heroes come from crates!)
            _crateTimer -= dt;
            if (_crateTimer <= 0f)
            {
                int lane = UnityEngine.Random.value < 0.5f ? 0 : 1;
                _crateTimer = _bossSpawned ? 7.8f : (_mode == "dungeon" ? 4.4f : 5.2f);
                SpawnCrate(lane);
            }

            // Fire all squad turrets
            FireTurrets();

            // Update projectiles, AOEs, enemies, crates
            UpdateBullets(dt);
            UpdateCudgels(dt);
            UpdateTornados(dt);
            UpdatePuddles(dt);
            UpdateEffects(dt);
            UpdateCrates(dt);
            UpdateEnemies(dt);
            UpdateParticlesAndText(dt);
        }

        private void SpawnCrate(int lane)
        {
            float cx = lane == 0 ? LeftLaneCenter : RightLaneCenter;
            var save = SaveManager.Data;
            var unequipped = new List<string>();
            foreach (var id in save.equippedSlots)
            {
                if (!_squad.Contains(id)) unequipped.Add(id);
            }
            bool shouldDropHero = _squad.Count < 4 && unequipped.Count > 0 && UnityEngine.Random.value < 0.5f;
            float progress = Mathf.Clamp01(_elapsed / Mathf.Max(1f, _totalDuration));
            float hp = Mathf.Round((shouldDropHero ? 360f + progress * 340f : 210f + progress * 240f) * _stage.crateHpMult);
            string rewardHero = shouldDropHero ? unequipped[0] : "";

            string[] types = { "stream", "firerate", "damage", "pierce", "crit", "spread" };
            string[] labels = { "弹道+1", "攻速+12%", "火力+12%", "穿透+1", "暴击+10%", "散射阵型" };
            int idx = UnityEngine.Random.Range(0, types.Length);
            string rType = shouldDropHero ? "hero" : types[idx];
            string rLabel = shouldDropHero ? (GameDataLoader.GetHero(rewardHero)?.name ?? "新英雄") : labels[idx];
            if (!shouldDropHero && _barricadeHp < _maxBarricadeHp * 0.75f && UnityEngine.Random.value < 0.25f)
            {
                rType = "heal";
                rLabel = "防线修复";
            }

            var go = new GameObject("Crate_" + _nextId);
            go.transform.SetParent(_worldRoot.transform);
            go.transform.position = ToWorld(cx, -45f, 0f);
            var sr = go.AddComponent<SpriteRenderer>();
            sr.sprite = SpriteRegistry.GetSprite(shouldDropHero ? "Sprites/chest_gold" : "Sprites/chest_wood") ?? SpriteRegistry.GetSquareSprite();
            sr.sortingOrder = 11;
            float drawWorld = shouldDropHero ? 0.78f : 0.74f;
            float sc = drawWorld / Mathf.Max(0.01f, Mathf.Max(sr.sprite.bounds.size.x, sr.sprite.bounds.size.y));
            go.transform.localScale = new Vector3(sc, sc, 1f);

            var hpInfo = CreateWorldHpBar(go.transform, 0.56f, 0.4f, new Color(0.98f, 0.75f, 0.14f, 1f));
            _crates.Add(new CrateEntity
            {
                id = _nextId++,
                lane = lane,
                x = cx,
                y = -45f,
                w = shouldDropHero ? 72f : 68f,
                h = shouldDropHero ? 48f : 46f,
                hp = hp,
                maxHp = hp,
                speed = 25f,
                isGolden = shouldDropHero,
                rewardHero = rewardHero,
                rewardType = rType,
                badgeLabel = rLabel,
                go = go,
                sr = sr,
                hpFill = hpInfo.fill
            });
        }

        private void FireTurrets()
        {
            float overdriveMult = _elapsed < _overdriveUntil ? 1.5f : 1f;
            Vector2[] slotOffsets =
            {
                new Vector2(0f, -14f),
                new Vector2(-24f, 6f),
                new Vector2(24f, 6f),
                new Vector2(0f, 18f)
            };

            for (int slotIdx = 0; slotIdx < _squad.Count; slotIdx++)
            {
                string heroId = _squad[slotIdx];
                var cfg = GameDataLoader.GetHero(heroId);
                if (cfg == null) continue;
                int lv = SaveManager.GetHeroLevel(heroId);
                float intervalSec = (cfg.fireIntervalMs * 0.001f) / Mathf.Max(0.3f, _modifiers.fireRateMult * overdriveMult * (1f + (lv - 1) * 0.04f));
                float last = _heroLastFire.TryGetValue(heroId, out float v) ? v : -10f;
                if (_elapsed - last < intervalSec) continue;
                _heroLastFire[heroId] = _elapsed;

                float baseX = _vehicleX + slotOffsets[Mathf.Min(slotIdx, 3)].x;
                float baseY = VehicleY + slotOffsets[Mathf.Min(slotIdx, 3)].y - 18f;
                float dmgBase = cfg.baseDamage * (1f + (lv - 1) * 0.2f) * _modifiers.damageMult;
                int extraStreams = slotIdx == 0 ? Mathf.Min(2, _modifiers.extraStreams) : 0;

                FireHeroWeapon(heroId, cfg, lv, slotIdx, baseX, baseY, dmgBase, extraStreams);
            }
        }

        private void SpawnBullet(string heroId, string behavior, float x, float y, float vx, float vy, float dmg, int pierce, float radius,
            float knockback = 0f, float slowSec = 0f, float slowMult = 0.62f, float burnDps = 0f, float burnSec = 0f,
            int bouncesLeft = 0, float maxDist = 0f, int chainCount = 0, int splitCount = 0, float coinDropChance = 0f)
        {
            var cfg = GameDataLoader.GetHero(heroId);
            bool isCrit = UnityEngine.Random.value < Mathf.Min(0.9f, _modifiers.critChance + (heroId == "cleaver" ? 0.35f + (SaveManager.GetHeroLevel(heroId) - 1) * 0.03f : 0f));
            float critMult = heroId == "cleaver" ? _modifiers.critDamageMult + 0.45f : _modifiers.critDamageMult;
            float finalDmg = dmg * (isCrit ? critMult : 1f);

            var go = new GameObject("B_" + heroId);
            go.transform.SetParent(_worldRoot.transform);
            go.transform.position = ToWorld(x, y, 0f);
            var sr = go.AddComponent<SpriteRenderer>();
            sr.sprite = SpriteRegistry.GetCircleSprite();
            sr.color = isCrit ? new Color(1f, 0.9f, 0.25f, 1f) : GameDataLoader.ParseHexColor(cfg?.accentColor, Color.yellow);
            sr.sortingOrder = 16;
            float sc = Mathf.Max(0.08f, radius * 2f * WorldScale);
            go.transform.localScale = new Vector3(sc, sc, 1f);

            _bullets.Add(new BulletEntity
            {
                id = _nextId++,
                x = x,
                y = y,
                vx = vx,
                vy = vy,
                damage = finalDmg,
                heroId = heroId,
                pierceLeft = pierce,
                isCrit = isCrit,
                behavior = behavior,
                radius = radius,
                bouncesLeft = bouncesLeft,
                maxDist = maxDist,
                knockback = knockback,
                slowSec = slowSec,
                slowMult = slowMult,
                burnDps = burnDps,
                burnSec = burnSec,
                chainCount = chainCount,
                splitCount = splitCount,
                coinDropChance = coinDropChance,
                go = go,
                sr = sr
            });
        }

        private void FireHeroWeapon(string heroId, HeroConfig cfg, int lv, int slotIdx, float baseX, float baseY, float dmg, int extra)
        {
            AudioManager.Instance?.Play("shoot", 0.4f);
            float spd = cfg.projectileSpeed;

            switch (heroId)
            {
                case "wukong":
                    if (_cudgels.Count > 0) return;
                    var nearest = FindNearestEnemy();
                    float tx = nearest != null ? Mathf.Clamp(nearest.x, RoadLeft + 36f, RoadRight - 36f) : Mathf.Clamp(baseX, RoadLeft + 44f, RoadRight - 44f);
                    float ty = nearest != null ? Mathf.Clamp(nearest.y, 110f, 440f) : 260f;
                    var cGo = new GameObject("Cudgel");
                    cGo.transform.SetParent(_worldRoot.transform);
                    cGo.transform.position = ToWorld(baseX, baseY, 0f);
                    var cSr = cGo.AddComponent<SpriteRenderer>();
                    cSr.sprite = SpriteRegistry.GetHeroSprite("wukong") ?? SpriteRegistry.GetCircleSprite();
                    cSr.sortingOrder = 17;
                    cGo.transform.localScale = Vector3.one * 0.45f;
                    _cudgels.Add(new CudgelEntity
                    {
                        x = baseX, y = baseY, targetX = tx, targetY = ty, speed = spd,
                        radius = 46f + Mathf.Min(28f, (lv - 1) * 4f), damage = dmg * 0.85f,
                        heroId = heroId, life = 2.5f + Mathf.Min(1.5f, (lv - 1) * 0.22f), go = cGo
                    });
                    break;

                case "tornado":
                    var tGo = new GameObject("Tornado");
                    tGo.transform.SetParent(_worldRoot.transform);
                    tGo.transform.position = ToWorld(baseX, baseY - 24f, 0f);
                    var tSr = tGo.AddComponent<SpriteRenderer>();
                    tSr.sprite = SpriteRegistry.GetHeroSprite("tornado") ?? SpriteRegistry.GetCircleSprite();
                    tSr.sortingOrder = 17;
                    tGo.transform.localScale = Vector3.one * 0.55f;
                    _tornados.Add(new TornadoEntity
                    {
                        x = baseX, y = baseY - 24f, vx = (UnityEngine.Random.value < 0.5f ? -1f : 1f) * 80f, vy = -135f,
                        radius = 42f + Mathf.Min(20f, (lv - 1) * 3f), damage = dmg * 0.8f, heroId = heroId,
                        life = 3.4f + Mathf.Min(1.4f, (lv - 1) * 0.2f), maxLife = 3.4f, go = tGo
                    });
                    break;

                case "flashlight":
                    float range = 255f + Mathf.Min(110f, (lv - 1) * 15f);
                    float halfAng = 0.44f + Mathf.Min(0.24f, (lv - 1) * 0.03f);
                    SpawnBeamLine(baseX, baseY, baseX, baseY - range, 1.4f, new Color(1f, 0.95f, 0.5f, 0.55f), 0.24f);
                    for (int i = _enemies.Count - 1; i >= 0; i--)
                    {
                        var e = _enemies[i];
                        float dy = baseY - e.y;
                        if (dy > 0f && dy <= range + e.radius && Mathf.Abs(e.x - baseX) <= Mathf.Tan(halfAng) * dy + e.radius)
                            if (ApplyEnemyHit(i, dmg, heroId, false)) return;
                    }
                    for (int i = _crates.Count - 1; i >= 0; i--)
                    {
                        var c = _crates[i];
                        float dy = baseY - c.y;
                        if (dy > 0f && dy <= range + c.h * 0.5f && Mathf.Abs(c.x - baseX) <= Mathf.Tan(halfAng) * dy + c.w * 0.42f)
                            ApplyCrateHit(i, dmg, heroId);
                    }
                    break;

                case "laserbeam":
                    float halfW = 14f + Mathf.Min(12f, (lv - 1) * 2f);
                    SpawnBeamLine(baseX, baseY, baseX, 20f, halfW * 2f * WorldScale, new Color(0.22f, 0.74f, 0.97f, 0.85f), 0.22f);
                    for (int i = _enemies.Count - 1; i >= 0; i--)
                    {
                        var e = _enemies[i];
                        if (e.y < baseY && Mathf.Abs(e.x - baseX) <= halfW + e.radius)
                            if (ApplyEnemyHit(i, dmg, heroId, false)) return;
                    }
                    for (int i = _crates.Count - 1; i >= 0; i--)
                    {
                        var c = _crates[i];
                        if (c.y < baseY && Mathf.Abs(c.x - baseX) <= halfW + c.w * 0.45f)
                            ApplyCrateHit(i, dmg, heroId);
                    }
                    break;

                case "relic":
                    EnemyEntity high = null;
                    foreach (var e in _enemies)
                    {
                        if (e.y >= 36f && e.y <= BarricadeY && (high == null || e.hp > high.hp)) high = e;
                    }
                    if (high != null)
                    {
                        int ei = _enemies.IndexOf(high);
                        float total = dmg + Mathf.Min(dmg * 3.2f, high.maxHp * (0.04f + (lv - 1) * 0.005f));
                        SpawnBeamLine(high.x, 10f, high.x, high.y, 0.36f, new Color(0.4f, 0.7f, 1f, 0.9f), 0.38f);
                        SpawnParticles(high.x, high.y, new Color(0.38f, 0.65f, 0.98f), 10);
                        if (ei >= 0) ApplyEnemyHit(ei, total, heroId, true);
                    }
                    break;

                case "vine":
                case "dragon":
                    bool isDragon = heroId == "dragon";
                    float swRad = (isDragon ? 148f : 128f) + Mathf.Min(48f, (lv - 1) * 7f);
                    float swY = Mathf.Max(isDragon ? 180f : 220f, VehicleY - (isDragon ? 170f : 135f));
                    SpawnRingFlash(baseX, swY, swRad * 2f * WorldScale, isDragon ? new Color(0.95f, 0.3f, 0.2f, 0.55f) : new Color(0.2f, 0.85f, 0.4f, 0.55f), 0.32f);
                    for (int i = _enemies.Count - 1; i >= 0; i--)
                    {
                        var e = _enemies[i];
                        float dx = e.x - baseX; float dy = e.y - swY;
                        if (dx * dx + dy * dy <= (swRad + e.radius) * (swRad + e.radius))
                        {
                            bool killedBoss = isDragon
                                ? ApplyEnemyHit(i, dmg, heroId, false, 0f, 0f, 1f, dmg * 0.45f, 2.6f)
                                : ApplyEnemyHit(i, dmg, heroId, false, 26f, 2.5f, 0.55f);
                            if (killedBoss) return;
                        }
                    }
                    for (int i = _crates.Count - 1; i >= 0; i--)
                    {
                        var c = _crates[i];
                        if (Mathf.Abs(c.x - baseX) <= swRad && Mathf.Abs(c.y - swY) <= 95f) ApplyCrateHit(i, dmg, heroId);
                    }
                    break;

                case "needle":
                    int nCnt = 1 + (lv - 1) / 2 + (slotIdx == 0 ? Mathf.Min(1, extra) : 0);
                    for (int i = 0; i < nCnt; i++)
                    {
                        float ox = (i - (nCnt - 1) * 0.5f) * 12f;
                        SpawnBullet(heroId, "needle", baseX + ox, baseY, (i - (nCnt - 1) * 0.5f) * 18f, -spd, dmg, 2 + lv / 2 + _modifiers.pierceCount, 6f);
                    }
                    break;

                case "caishen":
                    int ingots = 3 + (lv - 1) / 3 + extra;
                    for (int i = 0; i < ingots; i++)
                    {
                        float ang = (i - (ingots - 1) * 0.5f) * 0.16f;
                        SpawnBullet(heroId, "caishen", baseX, baseY, Mathf.Sin(ang) * spd, -Mathf.Cos(ang) * spd, dmg, _modifiers.pierceCount, 8f, coinDropChance: 0.22f + (lv - 1) * 0.02f);
                    }
                    break;

                case "wanbing":
                    int wCnt = 3 + (lv - 1) / 2 + extra;
                    for (int i = 0; i < wCnt; i++)
                    {
                        float ang = (i - (wCnt - 1) * 0.5f) * 0.085f;
                        SpawnBullet(heroId, "wanbing", baseX + (i - (wCnt - 1) * 0.5f) * 8f, baseY, Mathf.Sin(ang) * spd, -Mathf.Cos(ang) * spd, dmg, 3 + lv / 2 + _modifiers.pierceCount, 7f);
                    }
                    break;

                case "icicle":
                    int icCnt = 3 + (lv - 1) / 2 + extra;
                    for (int i = 0; i < icCnt; i++)
                    {
                        float ang = (i - (icCnt - 1) * 0.5f) * 0.14f;
                        SpawnBullet(heroId, "icicle", baseX, baseY, Mathf.Sin(ang) * spd, -Mathf.Cos(ang) * spd, dmg, 2 + (lv - 1) / 2 + _modifiers.pierceCount, 7f, slowSec: 2.2f + (lv - 1) * 0.2f, slowMult: 0.55f);
                    }
                    break;

                case "trieye":
                    float[] triAngs = { -0.26f, 0f, 0.26f };
                    foreach (float ang in triAngs)
                        SpawnBullet(heroId, "trieye", baseX, baseY, Mathf.Sin(ang) * spd, -Mathf.Cos(ang) * spd, dmg, 3 + (lv - 1) / 2 + _modifiers.pierceCount, 8f);
                    break;

                case "wheel":
                case "basketball":
                    int bCnt = 1 + (lv - 1) / 4;
                    for (int i = 0; i < bCnt; i++)
                    {
                        float dir = i % 2 == 0 ? (UnityEngine.Random.value < 0.5f ? -1f : 1f) : -1f;
                        SpawnBullet(heroId, heroId, baseX, baseY, dir * (215f + i * 35f), -spd * 0.88f, dmg, 5 + lv + _modifiers.pierceCount, heroId == "wheel" ? 13f : 11f, bouncesLeft: 3 + lv / 2);
                    }
                    break;

                case "boomerang":
                case "banana":
                    int bmCnt = 1 + (lv - 1) / 3 + (slotIdx == 0 ? Mathf.Min(1, extra) : 0);
                    for (int i = 0; i < bmCnt; i++)
                    {
                        float vx = (i - (bmCnt - 1) * 0.5f) * 75f;
                        SpawnBullet(heroId, heroId, baseX, baseY, vx, -spd, dmg, 8 + lv + _modifiers.pierceCount, 12f, maxDist: 420f + Mathf.Min(85f, (lv - 1) * 14f), slowSec: heroId == "banana" ? 1.6f : 0f, slowMult: 0.65f);
                    }
                    break;

                case "droplet":
                    SpawnBullet(heroId, "droplet", baseX, baseY, 0f, -spd, dmg, _modifiers.pierceCount, 8f, splitCount: 4 + (lv - 1) / 2);
                    break;

                case "plug":
                    SpawnBullet(heroId, "plug", baseX, baseY, 0f, -spd, dmg, 0, 8f, chainCount: 3 + (lv - 1) / 2);
                    break;

                case "poop":
                case "capsule":
                case "icetea":
                    SpawnBullet(heroId, heroId, baseX, baseY, UnityEngine.Random.Range(-15f, 15f), -spd, dmg, 0, 9.5f, slowSec: heroId == "icetea" ? 3.2f : 2.2f, slowMult: heroId == "icetea" ? 0.5f : 0.65f);
                    break;

                case "sword":
                case "monstereye":
                    int hCnt = 1 + (lv - 1) / 3 + (slotIdx == 0 ? Mathf.Min(1, extra) : 0);
                    for (int i = 0; i < hCnt; i++)
                    {
                        float ox = (i - (hCnt - 1) * 0.5f) * 18f;
                        SpawnBullet(heroId, heroId, baseX + ox, baseY, ox * 2.5f, -spd, dmg, heroId == "sword" ? 2 + (lv - 1) / 2 + _modifiers.pierceCount : 0, 8f);
                    }
                    break;

                case "icepalm":
                case "fan":
                case "tianlong":
                    int wvCnt = 1 + (slotIdx == 0 ? Mathf.Min(1, extra) : 0);
                    for (int i = 0; i < wvCnt; i++)
                    {
                        float ox = (i - (wvCnt - 1) * 0.5f) * 34f;
                        SpawnBullet(heroId, heroId, baseX + ox, baseY, 0f, -spd, dmg, 5 + lv + _modifiers.pierceCount, 24f,
                            knockback: heroId == "fan" ? 26f : heroId == "tianlong" ? 14f : 0f,
                            slowSec: heroId == "icepalm" ? 2.4f : heroId == "fan" ? 1.4f : 0f,
                            slowMult: heroId == "icepalm" ? 0.62f : 0.72f);
                    }
                    break;

                case "fireman":
                    SpawnBullet(heroId, "fireman", baseX, baseY, 0f, -spd, dmg, 1 + _modifiers.pierceCount, 10f, burnDps: dmg * (0.42f + (lv - 1) * 0.06f), burnSec: 2.6f);
                    break;

                case "fist":
                case "sausage":
                case "cleaver":
                    SpawnBullet(heroId, heroId, baseX, baseY, 0f, -spd, dmg, 1 + _modifiers.pierceCount, 12f, knockback: heroId == "fist" ? 34f : heroId == "sausage" ? 18f : 10f);
                    break;

                case "pea":
                    int pCnt = 2 + (lv - 1) / 2 + extra;
                    for (int i = 0; i < pCnt; i++)
                    {
                        float ox = (i - (pCnt - 1) * 0.5f) * 10f;
                        SpawnBullet(heroId, "pea", baseX + ox, baseY - (i % 2) * 8f, 0f, -spd, dmg, _modifiers.pierceCount, 6.5f);
                    }
                    break;

                case "paperplane":
                    int ppCnt = 1 + (lv - 1) / 3 + (slotIdx == 0 ? Mathf.Min(1, extra) : 0);
                    for (int i = 0; i < ppCnt; i++)
                    {
                        var bGo = new GameObject("B_pp");
                        bGo.transform.SetParent(_worldRoot.transform);
                        float px = baseX + (i - (ppCnt - 1) * 0.5f) * 18f;
                        bGo.transform.position = ToWorld(px, baseY, 0f);
                        var bSr = bGo.AddComponent<SpriteRenderer>();
                        bSr.sprite = SpriteRegistry.GetCircleSprite();
                        bSr.color = Color.white;
                        bSr.sortingOrder = 16;
                        bGo.transform.localScale = Vector3.one * 0.18f;
                        _bullets.Add(new BulletEntity
                        {
                            id = _nextId++, x = px, y = baseY, vx = 90f, vy = -spd, damage = dmg, heroId = heroId,
                            pierceLeft = 4 + lv / 2 + _modifiers.pierceCount, behavior = "paperplane", radius = 9f,
                            wavePhase = i * Mathf.PI, go = bGo, sr = bSr
                        });
                    }
                    break;

                default: // bullet, luckycat, battery, etc.
                    int cnt = 1 + extra;
                    for (int i = 0; i < cnt; i++)
                    {
                        float ox = (i - (cnt - 1) * 0.5f) * 11f;
                        float spreadVx = _modifiers.spreadShot ? (i - (cnt - 1) * 0.5f) * 65f : 0f;
                        SpawnBullet(heroId, heroId, baseX + ox, baseY, spreadVx, -spd, dmg, _modifiers.pierceCount, heroId == "luckycat" ? 10f : 6.5f);
                    }
                    break;
            }
        }

        private EnemyEntity FindNearestEnemy()
        {
            EnemyEntity best = null;
            foreach (var e in _enemies)
            {
                if (e.y > 40f && e.y < BarricadeY - 40f && (best == null || e.y > best.y)) best = e;
            }
            return best;
        }

        private void UpdateBullets(float dt)
        {
            for (int bi = _bullets.Count - 1; bi >= 0; bi--)
            {
                var b = _bullets[bi];
                if ((b.behavior == "sword" || b.behavior == "monstereye") && _enemies.Count > 0)
                {
                    var target = _enemies.Find(e => !b.hitIds.Contains(e.id) && e.y >= 20f);
                    if (target != null)
                    {
                        float dx = target.x - b.x; float dy = target.y - b.y;
                        float d = Mathf.Max(1f, Mathf.Sqrt(dx * dx + dy * dy));
                        float spd = Mathf.Max(100f, Mathf.Sqrt(b.vx * b.vx + b.vy * b.vy));
                        b.vx = Mathf.Lerp(b.vx, (dx / d) * spd, dt * 8.5f);
                        b.vy = Mathf.Lerp(b.vy, (dy / d) * spd, dt * 8.5f);
                    }
                }
                if (b.behavior == "paperplane")
                {
                    b.age += dt;
                    b.vx = Mathf.Sin(b.age * 9f + b.wavePhase) * 220f;
                }
                if (b.behavior == "boomerang" || b.behavior == "banana")
                {
                    b.traveled += Mathf.Sqrt(b.vx * b.vx + b.vy * b.vy) * dt;
                    if (!b.returning && (b.traveled >= b.maxDist || b.y <= 55f))
                    {
                        b.returning = true;
                        b.hitIds.Clear();
                    }
                    if (b.returning)
                    {
                        float dx = _vehicleX - b.x; float dy = VehicleY - b.y;
                        float d = Mathf.Max(1f, Mathf.Sqrt(dx * dx + dy * dy));
                        if (d < 28f) { RemoveBullet(bi); continue; }
                        b.vx = (dx / d) * 640f; b.vy = (dy / d) * 640f;
                    }
                }

                b.x += b.vx * dt;
                b.y += b.vy * dt;

                if ((b.behavior == "wheel" || b.behavior == "basketball") && b.bouncesLeft > 0)
                {
                    if (b.x < RoadLeft + b.radius) { b.x = RoadLeft + b.radius; b.vx = Mathf.Abs(b.vx); b.bouncesLeft--; b.hitIds.Clear(); }
                    else if (b.x > RoadRight - b.radius) { b.x = RoadRight - b.radius; b.vx = -Mathf.Abs(b.vx); b.bouncesLeft--; b.hitIds.Clear(); }
                    if (b.y < 32f && b.bouncesLeft > 0) { b.y = 32f; b.vy = Mathf.Abs(b.vy); b.bouncesLeft--; b.hitIds.Clear(); }
                }

                if (b.y < -35f || b.y > LogicalH + 30f || b.x < RoadLeft - 16f || b.x > RoadRight + 16f)
                {
                    RemoveBullet(bi);
                    continue;
                }

                if (b.go != null) b.go.transform.position = ToWorld(b.x, b.y, 0f);

                bool consumed = false;
                for (int ei = _enemies.Count - 1; ei >= 0; ei--)
                {
                    var e = _enemies[ei];
                    if (b.hitIds.Contains(e.id)) continue;
                    if ((e.kind == "boss" || e.kind == "miniboss") && e.y < 36f) continue;
                    float dx = b.x - e.x; float dy = b.y - e.y;
                    float rad = e.radius + b.radius;
                    if (dx * dx + dy * dy <= rad * rad)
                    {
                        b.hitIds.Add(e.id);
                        if (ApplyEnemyHit(ei, b.damage, b.heroId, b.isCrit, b.knockback, b.slowSec, b.slowMult, b.burnDps, b.burnSec))
                            return;

                        if (b.coinDropChance > 0f && UnityEngine.Random.value < b.coinDropChance)
                        {
                            _coins += 2;
                            AddFloatingText(e.x, e.y - 10f, "+2 金币", new Color(0.98f, 0.8f, 0.08f));
                        }
                        if (b.behavior == "droplet")
                        {
                            int cnt = Mathf.Max(4, b.splitCount);
                            for (int si = 0; si < cnt; si++)
                            {
                                float ang = (si / (float)cnt) * Mathf.PI * 2f + 0.78f;
                                SpawnBullet(b.heroId, "droplet_mini", b.x, b.y, Mathf.Cos(ang) * 420f, Mathf.Sin(ang) * 420f, b.damage * 0.48f, 0, 4.5f, slowSec: 1f);
                            }
                        }
                        if (b.behavior == "capsule" || b.behavior == "poop" || b.behavior == "icetea")
                        {
                            SpawnPuddle(b.behavior, b.x, b.y, b.damage * 0.4f, b.heroId);
                        }
                        if (b.behavior == "battery")
                        {
                            SpawnRingFlash(b.x, b.y, 1.36f, new Color(0.98f, 0.8f, 0.08f, 0.65f), 0.24f);
                            for (int k = _enemies.Count - 1; k >= 0; k--)
                            {
                                var cand = _enemies[k];
                                if (cand.id != e.id && (cand.x - b.x) * (cand.x - b.x) + (cand.y - b.y) * (cand.y - b.y) <= (68f + cand.radius) * (68f + cand.radius))
                                    if (ApplyEnemyHit(k, b.damage * 0.65f, b.heroId, false)) return;
                            }
                        }
                        if (b.behavior == "monstereye")
                        {
                            SpawnRingFlash(b.x, b.y, 1.12f, new Color(0.66f, 0.33f, 0.97f, 0.65f), 0.24f);
                            for (int k = _enemies.Count - 1; k >= 0; k--)
                            {
                                var cand = _enemies[k];
                                if (cand.id != e.id && (cand.x - b.x) * (cand.x - b.x) + (cand.y - b.y) * (cand.y - b.y) <= (56f + cand.radius) * (56f + cand.radius))
                                    if (ApplyEnemyHit(k, b.damage * 0.6f, b.heroId, false)) return;
                            }
                        }
                        if (b.behavior == "plug" && b.chainCount > 0)
                        {
                            float cx = e.x; float cy = e.y;
                            var jumped = new HashSet<int> { e.id };
                            for (int ci = 0; ci < b.chainCount; ci++)
                            {
                                int bestIdx = -1; float bestD2 = 145f * 145f;
                                for (int k = 0; k < _enemies.Count; k++)
                                {
                                    if (jumped.Contains(_enemies[k].id)) continue;
                                    float d2 = (_enemies[k].x - cx) * (_enemies[k].x - cx) + (_enemies[k].y - cy) * (_enemies[k].y - cy);
                                    if (d2 < bestD2) { bestD2 = d2; bestIdx = k; }
                                }
                                if (bestIdx < 0) break;
                                var jt = _enemies[bestIdx];
                                jumped.Add(jt.id);
                                SpawnBeamLine(cx, cy, jt.x, jt.y, 0.06f, new Color(0.22f, 0.85f, 0.98f, 0.9f), 0.2f);
                                cx = jt.x; cy = jt.y;
                                if (ApplyEnemyHit(bestIdx, b.damage * 0.65f, b.heroId, false)) return;
                            }
                        }

                        if (b.pierceLeft > 0) b.pierceLeft--;
                        else { consumed = true; break; }
                    }
                }

                if (!consumed)
                {
                    for (int ci = _crates.Count - 1; ci >= 0; ci--)
                    {
                        var c = _crates[ci];
                        if (b.hitIds.Contains(c.id)) continue;
                        if (Mathf.Abs(b.x - c.x) < c.w * 0.5f + b.radius * 0.4f && Mathf.Abs(b.y - c.y) < c.h * 0.5f + b.radius * 0.4f)
                        {
                            b.hitIds.Add(c.id);
                            ApplyCrateHit(ci, b.damage, b.heroId);
                            consumed = true;
                            break;
                        }
                    }
                }

                if (consumed) RemoveBullet(bi);
            }
        }

        private void RemoveBullet(int idx)
        {
            if (_bullets[idx].go != null) Destroy(_bullets[idx].go);
            _bullets.RemoveAt(idx);
        }

        private void SpawnPuddle(string behavior, float x, float y, float dmg, string heroId)
        {
            var go = new GameObject("Puddle");
            go.transform.SetParent(_worldRoot.transform);
            go.transform.position = ToWorld(x, y, 0.1f);
            var sr = go.AddComponent<SpriteRenderer>();
            sr.sprite = SpriteRegistry.GetCircleSprite();
            Color col = behavior == "icetea" ? new Color(0.22f, 0.74f, 0.97f, 0.45f)
                : behavior == "poop" ? new Color(0.57f, 0.25f, 0.05f, 0.5f)
                : new Color(0.29f, 0.87f, 0.5f, 0.48f);
            sr.color = col;
            sr.sortingOrder = 5;
            float rad = behavior == "icetea" ? 72f : 45f;
            go.transform.localScale = Vector3.one * (rad * 2f * WorldScale);
            _puddles.Add(new PuddleEntity
            {
                kind = behavior, x = x, y = y, radius = rad, damage = dmg, heroId = heroId,
                life = 3.2f, maxLife = 3.2f, slowMult = behavior == "icetea" ? 0.5f : 0.65f, go = go, sr = sr
            });
        }

        private void UpdateCudgels(float dt)
        {
            for (int i = _cudgels.Count - 1; i >= 0; i--)
            {
                var c = _cudgels[i];
                c.spin += dt * 720f;
                if (!c.arrived)
                {
                    float dx = c.targetX - c.x; float dy = c.targetY - c.y;
                    float dist = Mathf.Sqrt(dx * dx + dy * dy);
                    if (dist <= c.speed * dt + 8f) { c.x = c.targetX; c.y = c.targetY; c.arrived = true; }
                    else { c.x += (dx / dist) * c.speed * dt; c.y += (dy / dist) * c.speed * dt; }
                }
                else
                {
                    c.life -= dt;
                    c.tickTimer -= dt;
                    if (c.tickTimer <= 0f)
                    {
                        c.tickTimer = 0.28f;
                        for (int ei = _enemies.Count - 1; ei >= 0; ei--)
                        {
                            var e = _enemies[ei];
                            if ((e.x - c.x) * (e.x - c.x) + (e.y - c.y) * (e.y - c.y) <= (c.radius + e.radius) * (c.radius + e.radius))
                                if (ApplyEnemyHit(ei, c.damage, c.heroId, false)) return;
                        }
                        for (int ci = _crates.Count - 1; ci >= 0; ci--)
                        {
                            var cr = _crates[ci];
                            if (Mathf.Abs(cr.x - c.x) <= c.radius + cr.w * 0.4f && Mathf.Abs(cr.y - c.y) <= c.radius + cr.h * 0.4f)
                                ApplyCrateHit(ci, c.damage, c.heroId);
                        }
                    }
                }
                if (c.go != null)
                {
                    c.go.transform.position = ToWorld(c.x, c.y, 0f);
                    c.go.transform.rotation = Quaternion.Euler(0f, 0f, c.spin);
                }
                if (c.life <= 0f)
                {
                    if (c.go != null) Destroy(c.go);
                    _cudgels.RemoveAt(i);
                }
            }
        }

        private void UpdateTornados(float dt)
        {
            for (int i = _tornados.Count - 1; i >= 0; i--)
            {
                var td = _tornados[i];
                td.life -= dt;
                td.spin += dt * 760f;
                td.x += td.vx * dt;
                td.y += td.vy * dt;
                if (td.x < RoadLeft + td.radius * 0.6f) { td.x = RoadLeft + td.radius * 0.6f; td.vx = Mathf.Abs(td.vx); }
                else if (td.x > RoadRight - td.radius * 0.6f) { td.x = RoadRight - td.radius * 0.6f; td.vx = -Mathf.Abs(td.vx); }
                if (td.y < 110f) { td.y = 110f; td.vy = Mathf.Abs(td.vy) * 0.7f; }
                else if (td.y > BarricadeY - 70f) { td.y = BarricadeY - 70f; td.vy = -Mathf.Abs(td.vy); }

                td.tickTimer -= dt;
                if (td.tickTimer <= 0f)
                {
                    td.tickTimer = 0.26f;
                    for (int ei = _enemies.Count - 1; ei >= 0; ei--)
                    {
                        var e = _enemies[ei];
                        float dx = td.x - e.x; float dy = td.y - e.y;
                        float dist = Mathf.Sqrt(dx * dx + dy * dy);
                        if (dist <= td.radius + e.radius + 14f)
                        {
                            if (e.kind != "boss" && dist > 6f) { e.x += (dx / dist) * 12f; e.y += (dy / dist) * 8f; }
                            if (ApplyEnemyHit(ei, td.damage, td.heroId, false)) return;
                        }
                    }
                }
                if (td.go != null)
                {
                    td.go.transform.position = ToWorld(td.x, td.y, 0f);
                    td.go.transform.rotation = Quaternion.Euler(0f, 0f, td.spin);
                }
                if (td.life <= 0f)
                {
                    if (td.go != null) Destroy(td.go);
                    _tornados.RemoveAt(i);
                }
            }
        }

        private void UpdatePuddles(float dt)
        {
            for (int i = _puddles.Count - 1; i >= 0; i--)
            {
                var p = _puddles[i];
                p.life -= dt;
                p.tickTimer -= dt;
                if (p.tickTimer <= 0f)
                {
                    p.tickTimer = 0.35f;
                    for (int ei = _enemies.Count - 1; ei >= 0; ei--)
                    {
                        var e = _enemies[ei];
                        if ((e.x - p.x) * (e.x - p.x) + (e.y - p.y) * (e.y - p.y) <= (p.radius + e.radius) * (p.radius + e.radius))
                        {
                            if (ApplyEnemyHit(ei, p.damage, p.heroId, false, 0f, 0.8f, p.slowMult)) return;
                        }
                    }
                }
                if (p.sr != null)
                {
                    Color c = p.sr.color;
                    c.a = Mathf.Clamp01(p.life / p.maxLife) * 0.5f;
                    p.sr.color = c;
                }
                if (p.life <= 0f)
                {
                    if (p.go != null) Destroy(p.go);
                    _puddles.RemoveAt(i);
                }
            }
        }

        private void UpdateCrates(float dt)
        {
            for (int i = _crates.Count - 1; i >= 0; i--)
            {
                var c = _crates[i];
                c.y += c.speed * dt;
                if (c.hitFlash > 0f) c.hitFlash = Mathf.Max(0f, c.hitFlash - dt * 8f);
                if (c.go != null) c.go.transform.position = ToWorld(c.x, c.y, 0f);
                if (c.sr != null) c.sr.color = c.hitFlash > 0f ? new Color(1f, 0.92f, 0.55f, 1f) : Color.white;
                if (c.hpFill != null)
                {
                    float r = Mathf.Clamp01(c.hp / Mathf.Max(1f, c.maxHp));
                    c.hpFill.localScale = new Vector3(0.54f * r, 0.045f, 1f);
                }
                if (c.y >= BarricadeY - 12f)
                {
                    if (c.go != null) Destroy(c.go);
                    _crates.RemoveAt(i);
                }
            }
        }

        private void UpdateEnemies(float dt)
        {
            for (int i = _enemies.Count - 1; i >= 0; i--)
            {
                var e = _enemies[i];
                e.age += dt;
                if (e.hitFlash > 0f) e.hitFlash = Mathf.Max(0f, e.hitFlash - dt * 8f);
                if (e.slowTimer > 0f) { e.slowTimer -= dt; if (e.slowTimer <= 0f) e.slowMult = 1f; }
                if (e.burnTimer > 0f)
                {
                    e.burnTimer -= dt;
                    if (ApplyEnemyHit(i, e.burnDps * dt, _squad[0], false)) return;
                    if (i >= _enemies.Count || _enemies[i].id != e.id) continue;
                }

                float effSpeed = e.speed * (e.slowTimer > 0f ? e.slowMult : 1f);
                if (e.kind == "boss" || e.kind == "miniboss")
                {
                    if (e.bossState == "patrol")
                    {
                        if (e.y < e.bossTargetY) e.y += effSpeed * 1.4f * dt;
                        else
                        {
                            e.x += e.bossDir * effSpeed * 1.3f * dt;
                            if (e.x > RoadRight - e.radius - 12f) { e.x = RoadRight - e.radius - 12f; e.bossDir = -1; }
                            if (e.x < RoadLeft + e.radius + 12f) { e.x = RoadLeft + e.radius + 12f; e.bossDir = 1; }
                            e.bossTimer -= dt;
                            if (e.bossTimer <= 0f)
                            {
                                e.bossState = "sieging";
                                e.bossTimer = 4.5f;
                            }
                        }
                    }
                    else if (e.bossState == "sieging")
                    {
                        if (e.y < BarricadeY - e.radius - 6f) e.y += effSpeed * 2.1f * dt;
                        else
                        {
                            e.nextActionAt -= dt;
                            if (e.nextActionAt <= 0f)
                            {
                                e.nextActionAt = 1.0f;
                                DamageBarricade(e.kind == "boss" ? 16f : 10f);
                                if (_ended) return;
                            }
                            e.bossTimer -= dt;
                            if (e.bossTimer <= 0f) e.bossState = "returning";
                        }
                    }
                    else // returning
                    {
                        e.y -= effSpeed * 1.9f * dt;
                        if (e.y <= e.bossTargetY)
                        {
                            e.bossState = "patrol";
                            e.bossTimer = 3.2f;
                        }
                    }
                }
                else
                {
                    e.y += effSpeed * dt;
                    if (e.species == "agile")
                    {
                        e.x = Mathf.Clamp(e.x + Mathf.Sin(e.age * 4f + e.wobbleOffset) * 26f * dt, RoadLeft + e.radius, RoadRight - e.radius);
                    }
                    if (e.y >= BarricadeY - e.radius * 0.4f)
                    {
                        DamageBarricade(e.kind == "crab" ? 12f : 7f);
                        if (e.go != null) Destroy(e.go);
                        _enemies.RemoveAt(i);
                        if (_ended) return;
                        continue;
                    }
                }

                if (e.go != null) e.go.transform.position = ToWorld(e.x, e.y, 0f);
                if (e.sr != null) e.sr.color = e.hitFlash > 0f ? new Color(1f, 0.7f, 0.7f, 1f) : Color.white;
                if (e.hpFill != null)
                {
                    float r = Mathf.Clamp01(e.hp / Mathf.Max(1f, e.maxHp));
                    float w = (e.kind == "boss" || e.kind == "miniboss") ? 0.98f : 0.4f;
                    e.hpFill.localScale = new Vector3(w * r, 0.045f, 1f);
                }
            }
        }

        private bool ApplyEnemyHit(int idx, float dmg, string heroId, bool isCrit, float knockback = 0f, float slowSec = 0f, float slowMult = 0.62f, float burnDps = 0f, float burnSec = 0f)
        {
            if (idx < 0 || idx >= _enemies.Count) return false;
            var e = _enemies[idx];
            e.hp -= dmg;
            e.hitFlash = 1f;
            if (!_heroDamage.ContainsKey(heroId)) _heroDamage[heroId] = 0f;
            _heroDamage[heroId] += dmg;

            if (knockback > 0f && e.kind != "boss") e.y = Mathf.Max(30f, e.y - knockback * 0.5f);
            if (slowSec > 0f) { e.slowTimer = Mathf.Max(e.slowTimer, slowSec); e.slowMult = Mathf.Min(e.slowMult, slowMult); }
            if (burnSec > 0f && burnDps > 0f) { e.burnTimer = Mathf.Max(e.burnTimer, burnSec); e.burnDps = Mathf.Max(e.burnDps, burnDps); }

            AudioManager.Instance?.Play("hit", 0.35f);
            if (isCrit || UnityEngine.Random.value < 0.28f)
            {
                AddFloatingText(e.x + UnityEngine.Random.Range(-10f, 10f), e.y - 12f,
                    Mathf.RoundToInt(dmg).ToString(), isCrit ? new Color(1f, 0.85f, 0.1f) : Color.white);
            }

            if (e.hp <= 0f)
            {
                _kills++;
                _coins += e.coinValue;
                SpawnParticles(e.x, e.y, new Color(0.98f, 0.75f, 0.25f), e.kind == "boss" ? 18 : 6);
                bool wasBoss = e.kind == "boss" || e.kind == "miniboss";
                if (e.go != null) Destroy(e.go);
                _enemies.RemoveAt(idx);

                if (wasBoss)
                {
                    _bossDefeated = true;
                    AudioManager.Instance?.Play("boss_shatter");
                    FinishBattle(true);
                    return true;
                }
                else
                {
                    AudioManager.Instance?.Play("pop", 0.5f);
                }
            }
            return false;
        }

        private void ApplyCrateHit(int idx, float rawDmg, string heroId)
        {
            if (idx < 0 || idx >= _crates.Count) return;
            var c = _crates[idx];
            float dmg = rawDmg * _modifiers.crateDamageMult;
            c.hp -= dmg;
            c.hitFlash = 1f;
            if (!_heroDamage.ContainsKey(heroId)) _heroDamage[heroId] = 0f;
            _heroDamage[heroId] += dmg;

            if (c.hp <= 0f)
            {
                if (c.isGolden && !string.IsNullOrEmpty(c.rewardHero))
                {
                    AudioManager.Instance?.Play("chest_unlock");
                    if (!_squad.Contains(c.rewardHero) && _squad.Count < 4)
                    {
                        _squad.Add(c.rewardHero);
                        if (!_heroDamage.ContainsKey(c.rewardHero)) _heroDamage[c.rewardHero] = 0f;
                        RefreshTurretVisuals();
                        AddFloatingText(c.x, c.y, "解锁 " + c.badgeLabel + "！", new Color(1f, 0.85f, 0.1f));
                    }
                    else
                    {
                        _modifiers.damageMult += 0.15f;
                        AddFloatingText(c.x, c.y, "全队火力 +15%", new Color(1f, 0.85f, 0.1f));
                    }
                }
                else
                {
                    AudioManager.Instance?.Play("crate_break");
                    switch (c.rewardType)
                    {
                        case "stream": _modifiers.extraStreams++; break;
                        case "firerate": _modifiers.fireRateMult += 0.12f; break;
                        case "damage": _modifiers.damageMult += 0.12f; break;
                        case "pierce": _modifiers.pierceCount++; break;
                        case "crit": _modifiers.critChance = Mathf.Min(0.85f, _modifiers.critChance + 0.1f); break;
                        case "spread": _modifiers.spreadShot = true; break;
                        case "heal": _barricadeHp = Mathf.Min(_maxBarricadeHp, _barricadeHp + _maxBarricadeHp * 0.22f); break;
                    }
                    AddFloatingText(c.x, c.y, c.badgeLabel + "！", new Color(0.3f, 0.95f, 0.65f));
                }
                _overdriveUntil = Mathf.Max(_overdriveUntil, _elapsed + 3.5f + SaveManager.Data.reinforcements.overdriveExtendLv * 0.6f);
                SpawnParticles(c.x, c.y, c.isGolden ? new Color(1f, 0.84f, 0.1f) : new Color(0.75f, 0.5f, 0.25f), 10);
                if (c.go != null) Destroy(c.go);
                _crates.RemoveAt(idx);
            }
        }

        private void DamageBarricade(float amount)
        {
            _barricadeHp = Mathf.Max(0f, _barricadeHp - amount);
            _screenShake = 8f;
            AudioManager.Instance?.Play("damage", 0.7f);
            if (_barricadeHp <= 0f)
            {
                FinishBattle(false);
            }
        }

        private void FinishBattle(bool victory)
        {
            if (_ended) return;
            _ended = true;
            IsRunning = false;

            var save = SaveManager.Data;
            float lootMult = 1f + save.reinforcements.lootBonusLv * 0.1f;
            int coinsEarned = Mathf.RoundToInt((_coins + (victory ? _stage.rewardCoins : Mathf.RoundToInt(_stage.rewardCoins * 0.25f))) * lootMult);
            int gemsEarned = victory ? _stage.rewardGems : 0;

            if (victory && save.unlockedHeroes.Count > 0)
            {
                string dropHero = save.unlockedHeroes[UnityEngine.Random.Range(0, save.unlockedHeroes.Count)];
                _shardDrops[dropHero] = _stage.isMajorBoss ? 3 : 1;
            }

            AudioManager.Instance?.Play(victory ? "victory" : "defeat");

            _onFinish?.Invoke(new BattleResult
            {
                victory = victory,
                globalStage = _stage.globalStage,
                progressPct = victory ? 100f : Mathf.Clamp(_elapsed / Mathf.Max(1f, _totalDuration) * 100f, 0f, 99f),
                coinsEarned = coinsEarned,
                gemsEarned = gemsEarned,
                kills = _kills,
                shardDrops = new Dictionary<string, int>(_shardDrops),
                heroDamage = new Dictionary<string, float>(_heroDamage)
            });
        }

        private void SpawnParticles(float x, float y, Color col, int count)
        {
            for (int i = 0; i < count; i++)
            {
                var go = new GameObject("P");
                go.transform.SetParent(_worldRoot.transform);
                go.transform.position = ToWorld(x, y, 0f);
                var sr = go.AddComponent<SpriteRenderer>();
                sr.sprite = SpriteRegistry.GetCircleSprite();
                sr.color = col;
                sr.sortingOrder = 25;
                float sz = UnityEngine.Random.Range(0.06f, 0.12f);
                go.transform.localScale = Vector3.one * sz;
                _particles.Add(new ParticleEntity
                {
                    x = x, y = y,
                    vx = UnityEngine.Random.Range(-110f, 110f),
                    vy = UnityEngine.Random.Range(-110f, 110f),
                    life = 0.35f, maxLife = 0.35f, size = sz, go = go, sr = sr
                });
            }
        }

        private void SpawnBeamLine(float x1, float y1, float x2, float y2, float widthWorld, Color col, float life)
        {
            var go = new GameObject("Beam");
            go.transform.SetParent(_worldRoot.transform);
            var lr = go.AddComponent<LineRenderer>();
            lr.material = new Material(Shader.Find("Sprites/Default"));
            lr.positionCount = 2;
            lr.SetPosition(0, ToWorld(x1, y1, 0f));
            lr.SetPosition(1, ToWorld(x2, y2, 0f));
            lr.startWidth = widthWorld;
            lr.endWidth = widthWorld;
            lr.startColor = col;
            lr.endColor = col;
            lr.sortingOrder = 24;
            _effects.Add(new EffectEntity { life = life, maxLife = life, go = go, lr = lr });
        }

        private void SpawnRingFlash(float x, float y, float scaleWorld, Color col, float life)
        {
            var go = new GameObject("Ring");
            go.transform.SetParent(_worldRoot.transform);
            go.transform.position = ToWorld(x, y, 0f);
            go.transform.localScale = Vector3.one * scaleWorld;
            var sr = go.AddComponent<SpriteRenderer>();
            sr.sprite = SpriteRegistry.GetCircleSprite();
            sr.color = col;
            sr.sortingOrder = 23;
            _effects.Add(new EffectEntity { life = life, maxLife = life, go = go, sr = sr });
        }

        private void AddFloatingText(float x, float y, string text, Color col)
        {
            if (_floaters.Count > 24) return;
            var go = new GameObject("Floater");
            go.transform.SetParent(_worldRoot.transform);
            go.transform.position = ToWorld(x, y, -0.5f);
            go.transform.localScale = Vector3.one * 0.028f;
            var tm = go.AddComponent<TextMesh>();
            tm.text = text;
            tm.fontSize = 42;
            tm.fontStyle = FontStyle.Bold;
            tm.alignment = TextAlignment.Center;
            tm.anchor = TextAnchor.MiddleCenter;
            tm.color = col;
            var mr = go.GetComponent<MeshRenderer>();
            if (mr != null) mr.sortingOrder = 30;
            _floaters.Add(new FloatingTextEntity { x = x, y = y, life = 0.65f, maxLife = 0.65f, go = go, tm = tm });
        }

        private void UpdateEffects(float dt)
        {
            for (int i = _effects.Count - 1; i >= 0; i--)
            {
                var ef = _effects[i];
                ef.life -= dt;
                float a = Mathf.Clamp01(ef.life / ef.maxLife);
                if (ef.sr != null) { var c = ef.sr.color; c.a = a * 0.6f; ef.sr.color = c; }
                if (ef.lr != null) { var c = ef.lr.startColor; c.a = a; ef.lr.startColor = c; ef.lr.endColor = c; }
                if (ef.life <= 0f) { if (ef.go != null) Destroy(ef.go); _effects.RemoveAt(i); }
            }
        }

        private void UpdateParticlesAndText(float dt)
        {
            for (int i = _particles.Count - 1; i >= 0; i--)
            {
                var p = _particles[i];
                p.life -= dt;
                p.x += p.vx * dt; p.y += p.vy * dt;
                if (p.go != null) p.go.transform.position = ToWorld(p.x, p.y, 0f);
                if (p.sr != null) { var c = p.sr.color; c.a = Mathf.Clamp01(p.life / p.maxLife); p.sr.color = c; }
                if (p.life <= 0f) { if (p.go != null) Destroy(p.go); _particles.RemoveAt(i); }
            }
            for (int i = _floaters.Count - 1; i >= 0; i--)
            {
                var f = _floaters[i];
                f.life -= dt;
                f.y -= 38f * dt;
                if (f.go != null) f.go.transform.position = ToWorld(f.x, f.y, -0.5f);
                if (f.tm != null) { var c = f.tm.color; c.a = Mathf.Clamp01(f.life / f.maxLife); f.tm.color = c; }
                if (f.life <= 0f) { if (f.go != null) Destroy(f.go); _floaters.RemoveAt(i); }
            }
        }

        private void CleanupWorld()
        {
            _bullets.Clear();
            _cudgels.Clear();
            _tornados.Clear();
            _puddles.Clear();
            _effects.Clear();
            _enemies.Clear();
            _crates.Clear();
            _particles.Clear();
            _floaters.Clear();
            _turretIcons.Clear();
            if (_worldRoot != null) Destroy(_worldRoot);
            _worldRoot = null;
        }
    }
}
