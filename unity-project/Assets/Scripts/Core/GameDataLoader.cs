using System;
using System.Collections.Generic;
using UnityEngine;

namespace HomeDefense
{
    public static class GameDataLoader
    {
        private static GameConfigData _config;
        private static Dictionary<string, HeroConfig> _heroMap;
        private static Dictionary<int, MapConfig> _mapById;
        private static Dictionary<int, StageConfig> _stageByGlobal;

        public static GameConfigData Config
        {
            get
            {
                if (_config == null) Load();
                return _config;
            }
        }

        public static void Load()
        {
            if (_config != null) return;
            TextAsset jsonAsset = Resources.Load<TextAsset>("Data/game_config");
            if (jsonAsset == null)
            {
                Debug.LogError("[HomeDefense] Missing Resources/Data/game_config.json");
                _config = new GameConfigData();
                return;
            }

            _config = JsonUtility.FromJson<GameConfigData>(jsonAsset.text);
            _heroMap = new Dictionary<string, HeroConfig>();
            if (_config.heroes != null)
            {
                foreach (var h in _config.heroes)
                {
                    if (!string.IsNullOrEmpty(h.id))
                        _heroMap[h.id] = h;
                }
            }

            _mapById = new Dictionary<int, MapConfig>();
            if (_config.maps != null)
            {
                foreach (var m in _config.maps)
                    _mapById[m.id] = m;
            }

            _stageByGlobal = new Dictionary<int, StageConfig>();
            if (_config.stages != null)
            {
                foreach (var s in _config.stages)
                    _stageByGlobal[s.globalStage] = s;
            }
        }

        public static HeroConfig GetHero(string id)
        {
            Load();
            if (!string.IsNullOrEmpty(id) && _heroMap.TryGetValue(id, out var cfg))
                return cfg;
            return _heroMap.TryGetValue("bullet", out var fallback) ? fallback : null;
        }

        public static MapConfig GetMap(int mapId)
        {
            Load();
            if (_mapById.TryGetValue(mapId, out var map)) return map;
            return _config.maps != null && _config.maps.Length > 0 ? _config.maps[0] : null;
        }

        public static StageConfig GetStage(int globalStage)
        {
            Load();
            int clamped = Mathf.Clamp(globalStage, 1, 30);
            if (_stageByGlobal.TryGetValue(clamped, out var st)) return st;
            return _config.stages != null && _config.stages.Length > 0 ? _config.stages[0] : null;
        }

        public static int GetWeaponShardsRequired(int level)
        {
            int[] table = { 5, 15, 35, 60, 90, 130, 180, 240, 310 };
            int idx = Mathf.Clamp(level - 1, 0, table.Length - 1);
            return table[idx];
        }

        public static int GetWeaponUpgradeCoins(string heroId, int level)
        {
            var cfg = GetHero(heroId);
            int baseCoins = cfg != null && cfg.upgradeBaseCoins > 0 ? cfg.upgradeBaseCoins : 50;
            return Mathf.RoundToInt(baseCoins * (1f + (level - 1) * 0.65f));
        }

        public static Color ParseHexColor(string hex, Color fallback)
        {
            if (!string.IsNullOrEmpty(hex) && ColorUtility.TryParseHtmlString(hex, out Color c))
                return c;
            return fallback;
        }
    }
}
