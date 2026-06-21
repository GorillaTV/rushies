// Thin wrapper around localStorage so the rest of the game never touches it directly.

const KEY = "gold-rush-diggers-tale-save-v1";

export interface SaveData {
  originId: string;
  gold: number;
  panTier: number;
  turnsUsed: number;
  nextPanBonusWater: number;
  pannedSpots: string[];
  // Chapter 2 (optional; absent in older saves)
  money?: number;
  energy?: number;
  shaftDepth?: number;
  licenceDays?: number;
  day?: number;
  ch2Started?: boolean;
  // Chapter 3 / ending (optional)
  ch3Started?: boolean;
  gameComplete?: boolean;
}

export const SaveManager = {
  save(data: SaveData): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      // Saving is a nicety; never let a storage error break the game.
    }
  },

  load(): SaveData | null {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      return JSON.parse(raw) as SaveData;
    } catch {
      return null;
    }
  },

  clear(): void {
    try {
      localStorage.removeItem(KEY);
    } catch {
      // ignore
    }
  },

  has(): boolean {
    try {
      return localStorage.getItem(KEY) !== null;
    } catch {
      return false;
    }
  },
};
