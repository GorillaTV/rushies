// Central, in-memory game state for a single playthrough. Persisted via SaveManager.

import { SaveManager, SaveData } from "./SaveManager";
import { pickRandomOrigin, getOrigin, Origin } from "../data/origins";
import { TOTAL_TURNS } from "../data/constants";

class GameStateClass {
  originId = "";
  gold = 0;
  panTier = 0;
  turnsUsed = 0;
  /** One-shot water bonus from food, applied to the next pan only. */
  nextPanBonusWater = 0;
  pannedSpots: string[] = [];

  // --- Chapter 2: The Deep Lead ---
  money = 0; // shillings carried (seeded from Chapter 1 panning)
  energy = 100;
  maxEnergy = 100;
  shaftDepth = 0; // feet dug
  licenceDays = 30; // days until the Miner's Licence lapses (monthly)
  day = 1;
  ch2Started = false;

  // --- Chapter 3 / ending ---
  ch3Started = false;
  gameComplete = false;

  get origin(): Origin {
    return getOrigin(this.originId);
  }

  get turnsLeft(): number {
    return Math.max(0, TOTAL_TURNS - this.turnsUsed);
  }

  get chapterOver(): boolean {
    return this.turnsUsed >= TOTAL_TURNS;
  }

  /** Begin a brand new game with a randomly assigned origin. */
  newGame(): void {
    this.originId = pickRandomOrigin().id;
    this.gold = 0;
    this.panTier = 0;
    this.turnsUsed = 0;
    this.nextPanBonusWater = 0;
    this.pannedSpots = [];
    this.money = 0;
    this.energy = this.maxEnergy;
    this.shaftDepth = 0;
    this.licenceDays = 30;
    this.day = 1;
    this.ch2Started = false;
    this.ch3Started = false;
    this.gameComplete = false;
    this.persist();
  }

  loadFrom(data: SaveData): void {
    this.originId = data.originId;
    this.gold = data.gold;
    this.panTier = data.panTier;
    this.turnsUsed = data.turnsUsed;
    this.nextPanBonusWater = data.nextPanBonusWater;
    this.pannedSpots = data.pannedSpots ?? [];
    this.money = data.money ?? 0;
    this.energy = data.energy ?? this.maxEnergy;
    this.shaftDepth = data.shaftDepth ?? 0;
    this.licenceDays = data.licenceDays ?? 30;
    this.day = data.day ?? 1;
    this.ch2Started = data.ch2Started ?? false;
    this.ch3Started = data.ch3Started ?? false;
    this.gameComplete = data.gameComplete ?? false;
  }

  /** Seed Chapter 2 state from the player's Chapter 1 earnings. */
  startChapter2(): void {
    this.ch2Started = true;
    this.money = this.gold; // creek earnings become starting shillings
    this.energy = this.maxEnergy;
    this.shaftDepth = 0;
    this.licenceDays = 30; // arrive with a fresh month's licence
    this.day = 1;
    this.persist();
  }

  /** Begin Chapter 3 — the diggers organise at the Eureka Stockade. */
  startChapter3(): void {
    this.ch3Started = true;
    this.persist();
  }

  /** Mark the whole story finished (after the ending cutscene). */
  completeGame(): void {
    this.gameComplete = true;
    this.persist();
  }

  addGold(amount: number): void {
    this.gold = Math.max(0, this.gold + amount);
    this.persist();
  }

  recordPan(spotId: string): void {
    this.turnsUsed += 1;
    if (!this.pannedSpots.includes(spotId)) this.pannedSpots.push(spotId);
    this.nextPanBonusWater = 0; // consumed by the pan just played
    this.persist();
  }

  persist(): void {
    SaveManager.save({
      originId: this.originId,
      gold: this.gold,
      panTier: this.panTier,
      turnsUsed: this.turnsUsed,
      nextPanBonusWater: this.nextPanBonusWater,
      pannedSpots: this.pannedSpots,
      money: this.money,
      energy: this.energy,
      shaftDepth: this.shaftDepth,
      licenceDays: this.licenceDays,
      day: this.day,
      ch2Started: this.ch2Started,
      ch3Started: this.ch3Started,
      gameComplete: this.gameComplete,
    });
  }
}

export const GameState = new GameStateClass();
