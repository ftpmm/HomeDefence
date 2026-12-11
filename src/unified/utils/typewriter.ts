import { soundFX } from './sound';

export type TalkBlipRole = 'hero' | 'player' | 'npc' | 'villager' | 'boss';

export interface TypewriterState {
  key: string;
  text: string;
  chars: string[];
  revealedCount: number;
  charAccum: number;
  pauseTimer: number;
  completed: boolean;
}

const SILENT_CHAR_RE = /^[\s「」『』（）()《》【】\[\]，。！？、：；…,.!?·—\-~～·"']$/;
const SHORT_PAUSE_RE = /^[，、：；,;·]$/;
const LONG_PAUSE_RE = /^[。！？…!?]$/;

export function createTypewriterState(key: string, text: string, startCompleted = false): TypewriterState {
  const safeText = String(text || '');
  const chars = Array.from(safeText);
  const completed = startCompleted || chars.length === 0;
  return {
    key,
    text: safeText,
    chars,
    revealedCount: completed ? chars.length : 0,
    charAccum: 0,
    pauseTimer: 0,
    completed,
  };
}

export function completeTypewriter(state: TypewriterState | null | undefined): boolean {
  if (!state || state.completed) return false;
  state.revealedCount = state.chars.length;
  state.charAccum = 0;
  state.pauseTimer = 0;
  state.completed = true;
  return true;
}

export function advanceTypewriter(
  state: TypewriterState | null | undefined,
  dt: number,
  options?: {
    role?: TalkBlipRole;
    charsPerSec?: number;
    playSound?: boolean;
  }
): boolean {
  if (!state || state.completed) return false;

  const charsPerSec = options?.charsPerSec ?? 34;
  const charInterval = 1 / Math.max(1, charsPerSec);
  const playSound = options?.playSound !== false;
  const role: TalkBlipRole = options?.role || 'npc';

  let stepDt = Math.max(0, dt);
  if (state.pauseTimer > 0) {
    if (stepDt <= state.pauseTimer) {
      state.pauseTimer -= stepDt;
      return false;
    }
    stepDt -= state.pauseTimer;
    state.pauseTimer = 0;
  }

  state.charAccum += stepDt;
  let voicedCharIdx: number | null = null;

  while (state.charAccum >= charInterval && !state.completed) {
    state.charAccum -= charInterval;
    const ch = state.chars[state.revealedCount] || '';
    state.revealedCount += 1;

    if (playSound && ch && !SILENT_CHAR_RE.test(ch)) {
      voicedCharIdx = state.revealedCount - 1;
    }

    if (state.revealedCount >= state.chars.length) {
      state.revealedCount = state.chars.length;
      state.completed = true;
      state.charAccum = 0;
      state.pauseTimer = 0;
      break;
    }

    if (LONG_PAUSE_RE.test(ch)) {
      state.pauseTimer = 0.14;
      break;
    }
    if (SHORT_PAUSE_RE.test(ch)) {
      state.pauseTimer = 0.08;
      break;
    }
  }

  if (voicedCharIdx !== null) {
    soundFX.playTalkBlip(role, voicedCharIdx);
  }

  return voicedCharIdx !== null;
}

export function sliceWrappedLinesByCount(fullLines: string[], visibleChars: number): string[] {
  if (!Array.isArray(fullLines) || fullLines.length === 0) return [];
  let remaining = Math.max(0, Math.floor(visibleChars));
  if (remaining === 0) return [];
  const out: string[] = [];
  for (let i = 0; i < fullLines.length; i++) {
    if (remaining <= 0) break;
    const lineChars = Array.from(fullLines[i] || '');
    if (remaining >= lineChars.length) {
      out.push(fullLines[i]);
      remaining -= lineChars.length;
    } else {
      out.push(lineChars.slice(0, remaining).join(''));
      remaining = 0;
    }
  }
  return out;
}

export function sliceQuotedWrappedLines(
  fullLines: string[],
  revealedBodyChars: number,
  totalBodyChars: number
): string[] {
  const isComplete = revealedBodyChars >= totalBodyChars;
  // Opening '「' is always shown while typing; closing '」' appears once finished
  const visibleTotal = isComplete
    ? totalBodyChars + 2
    : Math.max(1, 1 + Math.max(0, revealedBodyChars));
  return sliceWrappedLinesByCount(fullLines, visibleTotal);
}
