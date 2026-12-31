export type GameState = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';

export interface RunRecord {
  id: string;
  score: number;
  height: number;
  bestCombo: number;
  perfectCount: number;
  playedAt: string;
}

export interface StoredStats {
  bestScore: number;
  bestHeight: number;
  bestCombo: number;
  totalRuns: number;
  muted: boolean;
  history: RunRecord[];
}

export interface CalloutEvent {
  id: number;
  text: string;
  subtext?: string;
  tone: 'perfect' | 'expand' | 'record';
}

export interface HudSnapshot {
  gameState: GameState;
  score: number;
  height: number;
  combo: number;
  bestComboThisRun: number;
  perfectCount: number;
  isNewRecord: boolean;
  lastRun: RunRecord | null;
  callout: CalloutEvent | null;
}
