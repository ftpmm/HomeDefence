using System;
using System.Collections.Generic;
using UnityEngine;

namespace HomeDefense
{
    public enum ScreenState
    {
        Splash,
        Loading,
        Lobby,
        Battle
    }

    public enum LobbyTab
    {
        Shop,
        Upgrade,
        Battle,
        Dungeon
    }

    [Serializable]
    public class HeroConfig
    {
        public string id;
        public string name;
        public string rarity;
        public string role;
        public string description;
        public string attackSummary;
        public string upgradeSummary;
        public string unlockNote;
        public int unlockStage;
        public bool canStarter;
        public string weaponName;
        public float baseDamage;
        public float fireIntervalMs;
        public float projectileSpeed;
        public string accentColor;
        public int unlockGems;
        public int upgradeBaseCoins;
    }

    [Serializable]
    public class MapConfig
    {
        public int id;
        public string name;
        public string subtitle;
        public string bgTextureKey;
        public string themeAccent;
        public string miniBossName;
        public string majorBossName;
        public string bossType;
        public string description;
    }

    [Serializable]
    public class StageConfig
    {
        public int globalStage;
        public int mapId;
        public int stageInMap;
        public bool isMajorBoss;
        public string bossName;
        public int durationSec;
        public float mobHpMult;
        public float mobSpeedMult;
        public float crateHpMult;
        public int bossHp;
        public int rewardCoins;
        public int rewardGems;
    }

    [Serializable]
    public class ReinforcementTierMeta
    {
        public int tier;
        public string title;
        public string subtitle;
        public int unlockStage;
    }

    [Serializable]
    public class ReinforcementItemMeta
    {
        public string key;
        public int tier;
        public string name;
        public string effect;
        public int maxLv;
        public int baseCost;
        public int costStep;
    }

    [Serializable]
    public class ReinforcementLevels
    {
        public int chariotDamage;
        public int chariotFireRate;
        public int barricadeShield;
        public int critChanceLv;
        public int critDamageLv;
        public int crateMasteryLv;
        public int initialStreamLv;
        public int overdriveExtendLv;
        public int lootBonusLv;

        public int GetLevel(string key)
        {
            switch (key)
            {
                case "chariotDamage": return chariotDamage;
                case "chariotFireRate": return chariotFireRate;
                case "barricadeShield": return barricadeShield;
                case "critChanceLv": return critChanceLv;
                case "critDamageLv": return critDamageLv;
                case "crateMasteryLv": return crateMasteryLv;
                case "initialStreamLv": return initialStreamLv;
                case "overdriveExtendLv": return overdriveExtendLv;
                case "lootBonusLv": return lootBonusLv;
                default: return 0;
            }
        }

        public void SetLevel(string key, int value)
        {
            switch (key)
            {
                case "chariotDamage": chariotDamage = value; break;
                case "chariotFireRate": chariotFireRate = value; break;
                case "barricadeShield": barricadeShield = value; break;
                case "critChanceLv": critChanceLv = value; break;
                case "critDamageLv": critDamageLv = value; break;
                case "crateMasteryLv": crateMasteryLv = value; break;
                case "initialStreamLv": initialStreamLv = value; break;
                case "overdriveExtendLv": overdriveExtendLv = value; break;
                case "lootBonusLv": lootBonusLv = value; break;
            }
        }
    }

    [Serializable]
    public class DailyShopItem
    {
        public string id;
        public string title;
        public string subtitle;
        public string currency;
        public int price;
        public int dailyLimit;
        public string rewardType;
        public int rewardAmount;
    }

    [Serializable]
    public class DiamondPack
    {
        public string id;
        public int amount;
        public string amountLabel;
        public int bonusAmount;
        public string bonusLabel;
        public int priceYuan;
    }

    [Serializable]
    public class CoinPack
    {
        public string id;
        public int amount;
        public string amountLabel;
        public string currency;
        public int price;
        public int dailyLimit;
    }

    [Serializable]
    public class CheckInReward
    {
        public int day;
        public string label;
        public string type;
        public int amount;
    }

    [Serializable]
    public class DefaultSaveConfig
    {
        public int stamina;
        public int maxStamina;
        public int coins;
        public int gems;
        public int tickets;
        public int selectedStage;
        public int maxUnlockedStage;
        public int[] clearedStages;
        public string[] unlockedHeroes;
        public string[] equippedSlots;
        public ReinforcementLevels reinforcements;
        public bool soundEnabled;
        public int shopLevel;
        public int shopExp;
    }

    [Serializable]
    public class GameConfigData
    {
        public string[] heroOrder;
        public HeroConfig[] heroes;
        public MapConfig[] maps;
        public StageConfig[] stages;
        public ReinforcementTierMeta[] reinforcementTiers;
        public ReinforcementItemMeta[] reinforcementItems;
        public DailyShopItem[] dailyShopItems;
        public DiamondPack[] diamondPacks;
        public CoinPack[] coinPacks;
        public CheckInReward[] checkInRewards;
        public DefaultSaveConfig defaultSave;
    }

    [Serializable]
    public class StringIntEntry
    {
        public string key;
        public int value;
    }

    [Serializable]
    public class PlayerSaveData
    {
        public int stamina = 30;
        public int maxStamina = 30;
        public int coins = 150;
        public int gems = 20;
        public int tickets = 2;
        public int selectedStage = 1;
        public int maxUnlockedStage = 1;
        public List<int> clearedStages = new List<int>();
        public List<string> unlockedHeroes = new List<string>();
        public List<string> equippedSlots = new List<string>();
        public List<StringIntEntry> heroLevels = new List<StringIntEntry>();
        public List<StringIntEntry> weaponShards = new List<StringIntEntry>();
        public List<StringIntEntry> dailyShopBought = new List<StringIntEntry>();
        public List<string> claimedMilestones = new List<string>(); // "mapId_stage"
        public List<string> firstRechargeClaimed = new List<string>();
        public ReinforcementLevels reinforcements = new ReinforcementLevels();
        public string dailyDate = "";
        public int dailyAdGemsCount = 0;
        public int checkInCount = 0;
        public string lastCheckInDate = "";
        public bool soundEnabled = true;
        public int totalKills = 0;
        public int shopLevel = 1;
        public int shopExp = 0;
    }

    public class BattleModifiers
    {
        public float damageMult = 1f;
        public float fireRateMult = 1f;
        public int extraStreams = 0;
        public int pierceCount = 0;
        public float critChance = 0.08f;
        public float critDamageMult = 1.75f;
        public float crateDamageMult = 1f;
        public bool spreadShot = false;
    }

    public class BattleResult
    {
        public bool victory;
        public int globalStage;
        public float progressPct;
        public int coinsEarned;
        public int gemsEarned;
        public int kills;
        public Dictionary<string, int> shardDrops = new Dictionary<string, int>();
        public Dictionary<string, float> heroDamage = new Dictionary<string, float>();
    }
}
