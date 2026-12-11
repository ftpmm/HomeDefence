import { PlayerSaveData } from '../../types/game';
import {
  downloadSaveFromCloud as webDownloadSave,
  formatCloudSyncTime,
  getCloudSaveMeta as webGetCloudMeta,
  uploadSaveToCloud as webUploadSave,
} from '../../utils/cloudSave';
import { getMiniGameApi, getRuntimePlatform } from '../platform';

const CLOUD_ENV_ID = '';
const CLOUD_COLLECTION = 'player_saves';

let cloudInitialized = false;

export function isCloudAvailable(): boolean {
  const platform = getRuntimePlatform();
  const mg = getMiniGameApi();
  if ((platform === 'wx' || platform === 'tt') && mg) {
    return Boolean(
      mg.cloud &&
        typeof mg.cloud.init === 'function' &&
        typeof mg.cloud.database === 'function'
    );
  }
  return true;
}

function ensureMiniGameCloudInit(): boolean {
  const mg = getMiniGameApi();
  if (!mg || !mg.cloud || typeof mg.cloud.init !== 'function' || typeof mg.cloud.database !== 'function') {
    return false;
  }
  if (!cloudInitialized) {
    try {
      const initOpts: Record<string, any> = { traceUser: true };
      if (CLOUD_ENV_ID) {
        initOpts.env = CLOUD_ENV_ID;
      }
      mg.cloud.init(initOpts);
      cloudInitialized = true;
    } catch {
      return false;
    }
  }
  return true;
}

function formatCloudError(err: any, fallbackMsg: string): string {
  const msg = String((err && (err.errMsg || err.message)) || '');
  if (
    msg.includes('COLLECTION_NOT_EXIST') ||
    msg.includes('-502005') ||
    msg.includes('collection not exists')
  ) {
    return '请在云开发控制台新建 player_saves 数据库集合';
  }
  if (msg.includes('-501001') || msg.includes('env') || msg.includes('cloud init')) {
    return '请先在开发者工具开通云开发服务';
  }
  if (msg.includes('permission') || msg.includes('auth')) {
    return '云数据库权限不足，请检查集合读写权限';
  }
  return fallbackMsg;
}

export function formatCloudTime(ts?: number): string {
  return formatCloudSyncTime(ts);
}

export async function getCloudMeta(): Promise<any> {
  const platform = getRuntimePlatform();
  if (platform === 'wx' || platform === 'tt') {
    if (!ensureMiniGameCloudInit()) {
      return {
        ok: false,
        notSupported: true,
        message: '当前基础库未启用云开发能力',
      };
    }
    const mg = getMiniGameApi();
    try {
      const db = mg.cloud.database();
      const res = await db
        .collection(CLOUD_COLLECTION)
        .orderBy('updatedAt', 'desc')
        .limit(1)
        .get();
      const doc = res && res.data && res.data[0];
      if (!doc) {
        return { ok: true, message: '云端暂无存档', data: { exists: false } };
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
      return { ok: false, message: formatCloudError(err, '查询云端存档失败') };
    }
  }

  return webGetCloudMeta();
}

export async function uploadSave(save: PlayerSaveData): Promise<any> {
  const platform = getRuntimePlatform();
  if (platform === 'wx' || platform === 'tt') {
    if (!ensureMiniGameCloudInit()) {
      return {
        ok: false,
        notSupported: true,
        message: '请在真机或已开通云开发的开发者工具中使用',
      };
    }
    const mg = getMiniGameApi();
    try {
      const db = mg.cloud.database();
      const now = Date.now();
      const payload = {
        version: 2,
        updatedAt: now,
        stage: save.selectedStage || 1,
        unlockedCount: Array.isArray(save.unlockedHeroes) ? save.unlockedHeroes.length : 4,
        saveData: JSON.parse(JSON.stringify(save)),
      };
      const existing = await db.collection(CLOUD_COLLECTION).limit(1).get();
      const doc = existing && existing.data && existing.data[0];
      if (doc && doc._id) {
        await db.collection(CLOUD_COLLECTION).doc(doc._id).update({ data: payload });
      } else {
        await db.collection(CLOUD_COLLECTION).add({ data: payload });
      }
      return {
        ok: true,
        message: `云端存档已上传 (${formatCloudTime(now)})`,
        updatedAt: now,
        data: payload,
      };
    } catch (err) {
      return { ok: false, message: formatCloudError(err, '上传云端存档失败') };
    }
  }

  return webUploadSave(save);
}

export async function downloadSave(): Promise<any> {
  const platform = getRuntimePlatform();
  if (platform === 'wx' || platform === 'tt') {
    if (!ensureMiniGameCloudInit()) {
      return {
        ok: false,
        notSupported: true,
        message: '请在真机或已开通云开发的开发者工具中使用',
      };
    }
    const mg = getMiniGameApi();
    try {
      const db = mg.cloud.database();
      const res = await db
        .collection(CLOUD_COLLECTION)
        .orderBy('updatedAt', 'desc')
        .limit(1)
        .get();
      const doc = res && res.data && res.data[0];
      if (!doc || !doc.saveData) {
        return { ok: false, message: '云端尚无你的存档，请先上传本地进度' };
      }
      return {
        ok: true,
        message: `已拉取云端存档（${formatCloudTime(doc.updatedAt)}）`,
        updatedAt: doc.updatedAt || 0,
        data: {
          version: doc.version || 2,
          updatedAt: doc.updatedAt || 0,
          saveData: doc.saveData,
          stage: doc.stage,
          unlockedCount: doc.unlockedCount,
        },
      };
    } catch (err) {
      return { ok: false, message: formatCloudError(err, '拉取云端存档失败') };
    }
  }

  return webDownloadSave();
}
