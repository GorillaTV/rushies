import Phaser from "phaser";
import { GAME_WIDTH, GAME_HEIGHT, HEX, COLORS, ICON } from "../data/constants";
import { GameState } from "../systems/GameState";
import { SaveManager } from "../systems/SaveManager";
import { makeButton, parchmentPanel, heading, bodyText } from "../systems/ui";

/** End of Chapter 1: final tally, a closing story beat, and a teaser for Chapter 2. */
export class ChapterEndScene extends Phaser.Scene {
  constructor() {
    super("ChapterEnd");
  }

  create(): void {
    const cx = GAME_WIDTH / 2;
    const o = GameState.origin;

    // Faint map backdrop.
    const map = this.add.image(cx, GAME_HEIGHT / 2, "map").setOrigin(0.5);
    const s = Math.max(GAME_WIDTH / map.width, GAME_HEIGHT / map.height);
    map.setScale(s).setAlpha(0.3).setTint(0x8a7a5a);
    this.add.rectangle(cx, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, HEX.ink, 0.4);

    parchmentPanel(this, cx, GAME_HEIGHT / 2, 880, 460);

    heading(this, cx, 150, "End of Chapter One", 42, COLORS.ink);
    heading(this, cx, 215, `${o.name} of ${o.homeland}`, 26, COLORS.bad);

    bodyText(
      this,
      cx,
      300,
      `Over three days at the creeks you washed out ${GameState.gold} gold.`,
      720,
      28,
    );

    bodyText(
      this,
      cx,
      385,
      "The easy creek gold is running out. Diggers now sink deep shafts into the earth — harder, costlier work. And the government wants its licence fee, whether you strike gold or not...",
      720,
      24,
      COLORS.inkSoft,
    );

    bodyText(this, cx, 470, "Chapter 2 \u2014 The Deep Lead", 720, 22, COLORS.bad);

    makeButton(this, cx + 240, GAME_HEIGHT - 110, "Begin Chapter 2", () => {
      GameState.startChapter2();
      this.scene.start("Map");
    }, { width: 360, icon: ICON.forward, iconRight: true });

    makeButton(this, cx - 240, GAME_HEIGHT - 110, "Play Chapter 1 Again", () => {
      SaveManager.clear();
      GameState.newGame();
      this.scene.start("Intro");
    }, { width: 360, cancel: true });
  }
}
