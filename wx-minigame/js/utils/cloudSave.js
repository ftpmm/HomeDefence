/**
 * 微信小游戏云存档模块（基于微信云开发 wx.cloud.database）
 *
 * 使用说明：
 * 1. 在微信开发者工具顶部点击「云开发」开通环境（默认环境可留空 CLOUD_ENV_ID = ''）。
 * 2. 在云数据库控制台新建集合：player_saves（权限保持默认「仅创建者可读写」）。
 * 3. 本模块会自动按当前玩家的 _openid 读写云端存档记录。
 */
const CLOUD_ENV_ID = '';
const CLOUD_COLLECTION = 'player_saves';

let cloudInitialized = false;

function isCloudAvailable() {
  return (
    typeof wx !== 'undefined' &&
    Boolean(wx.cloud) &&
    typeof wx.cloud.init === 'function' &&
    typeof wx.cloud.database === 'function'
  );
}

function ensureCloudInit() {
  if (!isCloudAvailable()) return false;
  if (!cloudInitialized) {
    try {
      const initOpts = { traceUser: true };
      if (CLOUD_ENV_ID) {
        initOpts.env = CLOUD_ENV_ID;
      }
      wx.cloud.init(initOpts);
      cloudInitialized = true;
    } catch (e) {
      return false;
    }
  }
  return true;
}

function formatCloudError(err, fallbackMsg) {
  const msg = String((err && (err.errMsg || err.message)) || '');
  if (
    msg.includes('COLLECTION_NOT_EXIST') ||
    msg.includes('-502005') ||
    msg.includes('collection not exists')
  ) {
    return '请在云开发控制台新建 player_saves 数据库集合';
  }
  if (msg.includes('-501001') || msg.includes('env') || msg.includes('cloud init')) {
    return '请先在微信开发者工具开通云开发服务';
  }
  if (msg.includes('permission') || msg.includes('auth')) {
    return '云数据库权限不足，请检查集合读写权限';
  }
  return fallbackMsg;
}

function formatCloudTime(ts) {
  if (!ts || !Number.isFinite(Number(ts))) return '';
  const d = new Date(Number(ts));
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${mm}-${dd} ${hh}:${mi}`;
}

async function getCloudMeta() {
  if (!ensureCloudInit()) {
    return {
      ok: false,
      notSupported: true,
      message: '当前基础库未启用微信云开发能力',
    };
  }
  try {
    const db = wx.cloud.database();
    const res = await db
      .collection(CLOUD_COLLECTION)
      .orderBy('updatedAt', 'desc')
      .limit(1)
      .get();
    const doc = res && res.data && res.data[0];
    if (!doc) {
      return {
        ok: true,
        message: '云端暂无存档',
        data: { exists: false },
      };
    }
    return {
      ok: true,
      message: '查询成功',
      data: {
        exists: true,
        updatedAt: doc.updatedAt || 0,
        stage: doc.stage || (doc.saveData && doc.saveData.selectedStage) || 1,
        unlockedCount:
          doc.unlockedCount ||
          (doc.saveData && Array.isArray(doc.saveData.unlockedHeroes)
            ? doc.saveData.unlockedHeroes.length
            : 4),
      },
    };
  } catch (err) {
    return {
      ok: false,
      message: formatCloudError(err, '查询微信云端存档失败'),
    };
  }
}

async function uploadSave(save) {
  if (!ensureCloudInit()) {
    return {
      ok: false,
      notSupported: true,
      message: '请在真机或已开通云开发的微信开发者工具中使用',
    };
  }
  try {
    const db = wx.cloud.database();
    const cleanSave = JSON.parse(JSON.stringify(save || {}));
    const payload = {
      version: 2,
      updatedAt: Date.now(),
      stage: cleanSave.selectedStage || 1,
      unlockedCount: Array.isArray(cleanSave.unlockedHeroes)
        ? cleanSave.unlockedHeroes.length
        : 4,
      saveData: cleanSave,
    };

    const existing = await db
      .collection(CLOUD_COLLECTION)
      .orderBy('updatedAt', 'desc')
      .limit(1)
      .get();

    const doc = existing && existing.data && existing.data[0];
    if (doc && doc._id) {
      await db.collection(CLOUD_COLLECTION).doc(doc._id).update({
        data: payload,
      });
    } else {
      await db.collection(CLOUD_COLLECTION).add({
        data: payload,
      });
    }

    return {
      ok: true,
      message: '已同步存档到微信云端',
      updatedAt: payload.updatedAt,
      stage: payload.stage,
      unlockedCount: payload.unlockedCount,
    };
  } catch (err) {
    return {
      ok: false,
      message: formatCloudError(err, '上传云端存档失败，请稍后重试'),
    };
  }
}

async function downloadSave() {
  if (!ensureCloudInit()) {
    return {
      ok: false,
      notSupported: true,
      message: '请在真机或已开通云开发的微信开发者工具中使用',
    };
  }
  try {
    const db = wx.cloud.database();
    const res = await db
      .collection(CLOUD_COLLECTION)
      .orderBy('updatedAt', 'desc')
      .limit(1)
      .get();

    const doc = res && res.data && res.data[0];
    if (!doc || !doc.saveData) {
      return {
        ok: false,
        message: '云端暂无可恢复的存档记录',
      };
    }

    return {
      ok: true,
      message: '已从微信云端恢复存档',
      data: doc.saveData,
      updatedAt: doc.updatedAt || Date.now(),
      stage: doc.stage || doc.saveData.selectedStage || 1,
    };
  } catch (err) {
    return {
      ok: false,
      message: formatCloudError(err, '从云端拉取存档失败，请稍后重试'),
    };
  }
}

module.exports = {
  CLOUD_COLLECTION,
  isCloudAvailable,
  ensureCloudInit,
  getCloudMeta,
  uploadSave,
  downloadSave,
  formatCloudTime,
};
