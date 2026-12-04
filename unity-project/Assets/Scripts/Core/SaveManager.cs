using System;
using System.Collections.Generic;
using UnityEngine;

namespace HomeDefense
{
    public static class SaveManager
    {
        private const string SaveKey = "home_defense_unity_save_v1";
        private static PlayerSaveData _save;

        public static PlayerSaveData Data
        {
            get
            {
                if (_save == null) Load();
                return _save;
            }
        }

        public static void Load()
        {
            GameDataLoader.Load();
            string raw = PlayerPrefs.GetString(SaveKey, "");
            if (string.IsNullOrEmpty(raw))
            {
                _save = CreateDefaultSave();
            }
            else
            {
                try
                {
                    _save = JsonUtility.FromJson<PlayerSaveData>(raw);
                    if (_save == null) _save = CreateDefaultSave();
                }
                catch
                {
                    _save = CreateDefaultSave();
                }
            }

            EnsureDailyRefresh();
            ApplyShardAndStageUnlocks();
            Save();
        }

        public static PlayerSaveData CreateDefaultSave()
        {
            var def = GameDataLoader.Config.defaultSave;
            var s = new PlayerSaveData();
            if (def != null)
            {
                s.stamina = def.stamina;
                s.maxStamina = def.maxStamina;
                s.coins = def.coins;
                s.gems = def.gems;
                s.tickets = def.tickets;
                s.selectedStage = def.selectedStage;
                s.maxUnlockedStage = def.maxUnlockedStage;
                if (def.clearedStages != null) s.clearedStages.AddRange(def.clearedStages);
                if (def.unlockedHeroes != null) s.unlockedHeroes.AddRange(def.unlockedHeroes);
                if (def.equippedSlots != null) s.equippedSlots.AddRange(def.equippedSlots);
                if (def.reinforcements != null) s.reinforcements = def.reinforcements;
                s.soundEnabled = def.soundEnabled;
                s.shopLevel = Mathf.Max(1, def.shopLevel);
                s.shopExp = def.shopExp;
            }
            if (s.unlockedHeroes.Count == 0)
                s.unlockedHeroes.AddRange(new[] { "bullet", "wukong", "needle", "flashlight" });
            if (s.equippedSlots.Count == 0)
                s.equippedSlots.AddRange(new[] { "bullet", "wukong", "needle", "flashlight" });
            foreach (var h in s.unlockedHeroes)
                SetHeroLevel(s, h, 1);
            s.dailyDate = DateTime.Now.ToString("yyyy-MM-dd");
            return s;
        }

        public static void Save()
        {
            if (_save == null) return;
            ApplyShardAndStageUnlocks();
            PlayerPrefs.SetString(SaveKey, JsonUtility.ToJson(_save));
            PlayerPrefs.Save();
        }

        public static void ResetSave()
        {
            PlayerPrefs.DeleteKey(SaveKey);
            _save = CreateDefaultSave();
            Save();
        }

        public static void EnsureDailyRefresh()
        {
            string today = DateTime.Now.ToString("yyyy-MM-dd");
            if (_save.dailyDate != today)
            {
                _save.dailyDate = today;
                _save.dailyShopBought.Clear();
                _save.dailyAdGemsCount = 0;
            }
        }

        public static int GetEntry(List<StringIntEntry> list, string key, int defaultVal = 0)
        {
            if (list == null) return defaultVal;
            for (int i = 0; i < list.Count; i++)
            {
                if (list[i].key == key) return list[i].value;
            }
            return defaultVal;
        }

        public static void SetEntry(List<StringIntEntry> list, string key, int val)
        {
            for (int i = 0; i < list.Count; i++)
            {
                if (list[i].key == key)
                {
                    list[i].value = val;
                    return;
                }
            }
            list.Add(new StringIntEntry { key = key, value = val });
        }

        public static int GetHeroLevel(string heroId)
        {
            return Mathf.Max(1, GetEntry(Data.heroLevels, heroId, 1));
        }

        public static void SetHeroLevel(PlayerSaveData s, string heroId, int lv)
        {
            SetEntry(s.heroLevels, heroId, Mathf.Max(1, lv));
        }

        public static int GetHeroShards(string heroId)
        {
            return Mathf.Max(0, GetEntry(Data.weaponShards, heroId, 0));
        }

        public static void AddHeroShards(string heroId, int delta)
        {
            SetEntry(Data.weaponShards, heroId, Mathf.Max(0, GetHeroShards(heroId) + delta));
            ApplyShardAndStageUnlocks();
        }

        public static int GetDailyBought(string itemId)
        {
            EnsureDailyRefresh();
            return GetEntry(Data.dailyShopBought, itemId, 0);
        }

        public static void IncrementDailyBought(string itemId)
        {
            EnsureDailyRefresh();
            SetEntry(Data.dailyShopBought, itemId, GetDailyBought(itemId) + 1);
        }

        public static bool CanCheckInToday()
        {
            return Data.lastCheckInDate != DateTime.Now.ToString("yyyy-MM-dd");
        }

        public static void ApplyShardAndStageUnlocks()
        {
            if (_save == null) return;
            int maxCleared = 0;
            foreach (var st in _save.clearedStages)
                if (st > maxCleared) maxCleared = st;

            int unlockReq = GameDataLoader.GetWeaponShardsRequired(1);
            var order = GameDataLoader.Config.heroOrder;
            if (order != null)
            {
                foreach (var heroId in order)
                {
                    if (_save.unlockedHeroes.Contains(heroId)) continue;
                    var cfg = GameDataLoader.GetHero(heroId);
                    bool stageReached = cfg != null && cfg.unlockStage > 0 &&
                                        (_save.clearedStages.Contains(cfg.unlockStage) || maxCleared >= cfg.unlockStage);
                    int shards = GetEntry(_save.weaponShards, heroId, 0);
                    if (stageReached)
                    {
                        _save.unlockedHeroes.Add(heroId);
                        SetHeroLevel(_save, heroId, 1);
                    }
                    else if (shards >= unlockReq)
                    {
                        _save.unlockedHeroes.Add(heroId);
                        SetHeroLevel(_save, heroId, 1);
                        SetEntry(_save.weaponShards, heroId, shards - unlockReq);
                    }
                }
            }

            // Ensure slot 0 is a valid starter
            var unique = new List<string>();
            foreach (var id in _save.equippedSlots)
            {
                if (_save.unlockedHeroes.Contains(id) && !unique.Contains(id))
                    unique.Add(id);
            }
            if (unique.Count == 0 || !(GameDataLoader.GetHero(unique[0])?.canStarter ?? false))
            {
                int starterIdx = unique.FindIndex(id => GameDataLoader.GetHero(id)?.canStarter ?? false);
                if (starterIdx > 0)
                {
                    string starter = unique[starterIdx];
                    unique.RemoveAt(starterIdx);
                    unique.Insert(0, starter);
                }
                else if (starterIdx == -1)
                {
                    string fallback = _save.unlockedHeroes.Find(id => GameDataLoader.GetHero(id)?.canStarter ?? false) ?? "bullet";
                    unique.Insert(0, fallback);
                }
            }
            if (unique.Count > 4) unique.RemoveRange(4, unique.Count - 4);
            _save.equippedSlots = unique;
        }
    }
}
