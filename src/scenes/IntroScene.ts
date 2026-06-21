import Phaser from "phaser";
import { GAME_WIDTH, GAME_HEIGHT, COLORS, HEX, FONT, TOTAL_TURNS, ICON } from "../data/constants";
import { GameState } from "../systems/GameState";
import { FACT_SOURCE } from "../data/facts";
import { makeButton, parchmentPanel, heading, bodyText } from "../systems/ui";

/** Origin-flavoured opening story, shown one page at a time. */
export class IntroScene extends Phaser.Scene {
  private page = 0;
  private pages: { title: string; text: string }[] = [];

  constructor() {
    super("Intro");
  }

  create(): void {
    this.page = 0;
    const o = GameState.origin;

    this.pages = [
      {
        title: `You are ${o.name}, from ${o.homeland}`,
        text: o.backstory,
      },
      {
        title: "A long voyage's end",
        text: `After months at sea you step ashore in Victoria, Australia, in the year 1853. The whole world, it seems, has caught gold fever — and so have you.`,
      },
      {
        title: "Did you know?",
        text: o.fact,
      },
      {
        title: "The diggings of Ballarat",
        text: `You reach a digger's camp beside the creeks of Ballarat. You have ${TOTAL_TURNS} days to pan for gold before the easy pickings run dry. Choose your spots wisely, ${o.name}.`,
      },
    ];

    // Faint map backdrop for atmosphere.
    const map = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, "map").setOrigin(0.5);
    const s = Math.max(GAME_WIDTH / map.width, GAME_HEIGHT / map.height);
    map.setScale(s).setAlpha(0.35).setTint(0x8a7a5a);
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, HEX.ink, 0.35);

    this.render();
  }

  private render(): void {
    // Clear any previous page objects (tagged via a container).
    this.children.list
      .filter((c) => c.getData && c.getData("page"))
      .forEach((c) => c.destroy());

    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const p = this.pages[this.page];

    const panel = parchmentPanel(this, cx, cy, 820, 360);
    panel.setData("page", true);

    const h = heading(this, cx, cy - 120, p.title, 38, COLORS.ink);
    h.setData("page", true);

    const body = bodyText(this, cx, cy - 10, p.text, 720, 26);
    body.setData("page", true);

    // Cite the source on the historical "Did you know?" page.
    if (p.title === "Did you know?") {
      const cite = this.add
        .text(cx, cy + 78, FACT_SOURCE, {
          fontFamily: FONT,
          fontSize: "15px",
          color: COLORS.inkSoft,
          align: "center",
          wordWrap: { width: 700 },
        })
        .setOrigin(0.5);
      cite.setData("page", true);
    }

    const last = this.page === this.pages.length - 1;
    const btn = makeButton(
      this,
      cx,
      cy + 130,
      last ? "Head to the Map" : "Next",
      () => this.advance(),
      { width: 300, icon: ICON.forward, iconRight: true },
    );
    btn.setData("page", true);

    const skip = this.add
      .text(GAME_WIDTH - 24, GAME_HEIGHT - 22, "Skip story \u00BB", {
        fontFamily: FONT,
        fontSize: "18px",
        color: COLORS.white,
      })
      .setOrigin(1, 1)
      .setInteractive({ useHandCursor: true });
    skip.on("pointerup", () => this.scene.start("Map"));
    skip.setData("page", true);
  }

  private advance(): void {
    if (this.page < this.pages.length - 1) {
      this.page += 1;
      this.render();
    } else {
      this.scene.start("Map");
    }
  }
}
