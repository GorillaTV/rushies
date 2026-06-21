import Phaser from "phaser";
import { GAME_WIDTH, GAME_HEIGHT, HEX, COLORS, FONT, ICON } from "../data/constants";
import { GameState } from "../systems/GameState";
import { PAN_TIERS, FOOD, getPanTier } from "../data/shop";
import { makeButton, parchmentPanel, heading, bodyText } from "../systems/ui";

const CAMP_BEATS = [
  "Smoke curls from a hundred campfires. Diggers from every corner of the world swap stories of the gold they'll find tomorrow.",
  "You patch your boots by firelight and listen to a Welsh miner sing. Tomorrow, you tell yourself, will be the lucky day.",
  "A storekeeper eyes your pouch of gold. Everything costs dearly on the diggings \u2014 flour, tools, even a clean drink of water.",
];

/** Home Camp: buy a better pan, share a meal, hear a story, then return to the map. */
export class CampScene extends Phaser.Scene {
  constructor() {
    super("Camp");
  }

  create(): void {
    const cx = GAME_WIDTH / 2;

    // Warm camp backdrop.
    this.cameras.main.setBackgroundColor("#2b1d10");
    const map = this.add.image(cx, GAME_HEIGHT / 2, "map").setOrigin(0.5);
    const s = Math.max(GAME_WIDTH / map.width, GAME_HEIGHT / map.height);
    map.setScale(s).setAlpha(0.18).setTint(0xffb060);

    heading(this, cx, 60, "Home Camp", 44, COLORS.gold);
    this.add
      .text(cx, 104, `Gold pouch: ${GameState.gold}`, {
        fontFamily: FONT,
        fontSize: "24px",
        color: COLORS.goldBright,
      })
      .setOrigin(0.5);

    this.drawPanShop(cx - 290, 320);
    this.drawFood(cx + 290, 320);
    this.drawStoryBeat(cx, 540);

    makeButton(this, cx, GAME_HEIGHT - 60, "Back to the Map", () => this.scene.start("Map"), {
      width: 360,
      cancel: true,
      icon: ICON.back,
    });
  }

  private drawPanShop(x: number, y: number): void {
    parchmentPanel(this, x, y, 500, 320);
    const current = getPanTier(GameState.panTier);
    heading(this, x, y - 120, "Your Pan", 30);
    bodyText(this, x, y - 70, `${current.name}\n${current.description}`, 440, 22);

    const next = PAN_TIERS[GameState.panTier + 1];
    if (!next) {
      bodyText(this, x, y + 60, "You own the finest gear on the diggings!", 440, 22, COLORS.good);
      return;
    }

    bodyText(this, x, y + 30, `Upgrade: ${next.name}  \u2014  ${next.cost} gold`, 440, 22, COLORS.bad);
    const canAfford = GameState.gold >= next.cost;
    makeButton(
      this,
      x,
      y + 100,
      canAfford ? `Buy (${next.cost} gold)` : "Not enough gold",
      () => {
        if (GameState.gold >= next.cost) {
          GameState.addGold(-next.cost);
          GameState.panTier += 1;
          GameState.persist();
          this.scene.restart();
        }
      },
      { width: 300, height: 60, bg: HEX.good, disabled: !canAfford },
    );
  }

  private drawFood(x: number, y: number): void {
    parchmentPanel(this, x, y, 500, 320);
    heading(this, x, y - 120, "Rest & Eat", 30);
    bodyText(this, x, y - 60, `${FOOD.name}\n${FOOD.description}`, 440, 22);

    const hasBonus = GameState.nextPanBonusWater > 0;
    const canAfford = GameState.gold >= FOOD.cost;
    const label = hasBonus
      ? "Hands already steady"
      : canAfford
        ? `Buy (${FOOD.cost} gold)`
        : "Not enough gold";

    bodyText(this, x, y + 30, `Cost: ${FOOD.cost} gold`, 440, 22, COLORS.bad);
    makeButton(
      this,
      x,
      y + 100,
      label,
      () => {
        if (!hasBonus && GameState.gold >= FOOD.cost) {
          GameState.addGold(-FOOD.cost);
          GameState.nextPanBonusWater = FOOD.bonusWater;
          GameState.persist();
          this.scene.restart();
        }
      },
      { width: 300, height: 60, bg: HEX.good, disabled: hasBonus || !canAfford },
    );
  }

  private drawStoryBeat(x: number, y: number): void {
    const beat = CAMP_BEATS[Math.min(GameState.turnsUsed, CAMP_BEATS.length - 1)];
    parchmentPanel(this, x, y, 1020, 120, HEX.parchmentDark);
    bodyText(this, x, y, beat, 960, 22, COLORS.ink);
  }
}
