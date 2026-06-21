import Phaser from "phaser";
import { GAME_WIDTH, GAME_HEIGHT, HEX, COLORS, FONT, ICON } from "../data/constants";
import { Fact, FACT_SOURCE } from "../data/facts";
import { makeButton, parchmentPanel, heading, bodyText } from "../systems/ui";

/** A "Did you know?" card shown between turns, then continues to the next scene. */
export class InterstitialScene extends Phaser.Scene {
  private fact!: Fact;
  private next = "Map";

  constructor() {
    super("Interstitial");
  }

  init(data: { fact: Fact; next: string }): void {
    this.fact = data.fact;
    this.next = data.next ?? "Map";
  }

  create(): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.cameras.main.setBackgroundColor(COLORS.ink);
    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, HEX.parchmentDark, 0.15);

    parchmentPanel(this, cx, cy, 760, 360);
    heading(this, cx, cy - 120, this.fact.title, 34, COLORS.bad);
    bodyText(this, cx, cy - 20, this.fact.text, 660, 26);
    this.add
      .text(cx, cy + 64, FACT_SOURCE, {
        fontFamily: FONT,
        fontSize: "15px",
        color: COLORS.inkSoft,
        align: "center",
        wordWrap: { width: 660 },
      })
      .setOrigin(0.5);

    makeButton(this, cx, cy + 120, "Continue", () => this.scene.start(this.next), {
      width: 300,
      icon: ICON.forward,
      iconRight: true,
    });
  }
}
