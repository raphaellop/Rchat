import { RunRecord, StoredStats } from './types';

const STORAGE_KEY = 'rchat_pile_stats_v1';

const DEFAULT_STATS: StoredStats = {
  bestScore: 0,
  bestHeight: 0,
  bestCombo: 0,
  totalRuns: 0,
  muted: false,
  history: [],
};

export function loadStats(): StoredStats {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_STATS };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    const parsed = JSON.parse(raw) as Partial<StoredStats>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      bestHeight: typeof parsed.bestHeight === 'number' ? parsed.bestHeight : 0,
      bestCombo: typeof parsed.bestCombo === 'number' ? parsed.bestCombo : 0,
      totalRuns: typeof parsed.totalRuns === 'number' ? parsed.totalRuns : 0,
      muted: Boolean(parsed.muted),
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 8) : [],
    };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function saveStats(stats: StoredStats): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota or private-mode failures
  }
}

export function recordRun(
  prev: StoredStats,
  score: number,
  height: number,
  bestCombo: number,
  perfectCount: number
): { next: StoredStats; run: RunRecord; isNewRecord: boolean } {
  const isNewRecord = score > 0 && score > prev.bestScore;
  const run: RunRecord = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    score,
    height,
    bestCombo,
    perfectCount,
    playedAt: new Date().toISOString(),
  };

  const next: StoredStats = {
    bestScore: Math.max(prev.bestScore, score),
    bestHeight: Math.max(prev.bestHeight, height),
    bestCombo: Math.max(prev.bestCombo, bestCombo),
    totalRuns: prev.totalRuns + 1,
    muted: prev.muted,
    history: [run, ...prev.history].slice(0, 8),
  };

  saveStats(next);
  return { next, run, isNewRecord };
}
