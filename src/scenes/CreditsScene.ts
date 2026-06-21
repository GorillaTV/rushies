import Phaser from "phaser";
import { GAME_WIDTH, GAME_HEIGHT, HEX, COLORS, FONT, ICON } from "../data/constants";
import { GameState } from "../systems/GameState";
import { SaveManager } from "../systems/SaveManager";
import { makeButton, parchmentPanel, heading } from "../systems/ui";

interface LinkDef {
  label: string;
  url: string;
}

const LINKS: LinkDef[] = [
  {
    label: "National Museum of Australia \u2014 Defining Moments: Gold rushes",
    url: "https://www.nma.gov.au/defining-moments/resources/gold-rushes",
  },
  {
    label: "National Museum of Australia \u2014 Defining Moments: Eureka Stockade",
    url: "https://www.nma.gov.au/defining-moments/resources/eureka-stockade",
  },
];

/** Closing credits: this game is based on real history, with links to the sources. */
export class CreditsScene extends Phaser.Scene {
  constructor() {
    super("Credits");
  }

  create(): void {
    const cx = GAME_WIDTH / 2;

    // Warm backdrop.
    const g = this.add.graphics().setDepth(-10);
    const bands = [0xf3d9a2, 0xeccb8c, 0xe2b873, 0xcf9d5a, 0x9c7a45];
    const bandH = GAME_HEIGHT / bands.length;
    for (let i = 0; i < bands.length; i++) {
      g.fillStyle(bands[i], 1);
      g.fillRect(0, i * bandH, GAME_WIDTH, bandH + 1);
    }
    this.add.rectangle(cx, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, HEX.ink, 0.35);

    parchmentPanel(this, cx, GAME_HEIGHT / 2, 960, 600);

    heading(this, cx, 80, "Based on a True Story", 42, COLORS.bad);

    const intro =
      "Gold Rush: A Digger's Tale retells real events from the Victorian gold rushes of\n" +
      "the 1850s and the Eureka Stockade of 3 December 1854.";
    this.add
      .text(cx, 150, intro, {
        fontFamily: FONT,
        fontSize: "22px",
        color: COLORS.ink,
        align: "center",
        lineSpacing: 6,
      })
      .setOrigin(0.5, 0);

    const real =
      "The diggers really did pay a hated Miner's Licence, face licence hunts, and rebel\n" +
      "under the Southern Cross. Peter Lalor, Raffaello Carboni and thousands of diggers\n" +
      "from across the world were real people. After Eureka the licence was abolished and\n" +
      "miners won the right to vote \u2014 a foundation stone of Australian democracy.";
    this.add
      .text(cx, 232, real, {
        fontFamily: FONT,
        fontSize: "20px",
        color: COLORS.inkSoft,
        align: "center",
        lineSpacing: 6,
      })
      .setOrigin(0.5, 0);

    this.add
      .text(cx, 372, "The history in this game is grounded in these resources:", {
        fontFamily: FONT,
        fontSize: "20px",
        color: COLORS.ink,
        align: "center",
        fontStyle: "bold",
      })
      .setOrigin(0.5, 0);

    // Clickable source links.
    LINKS.forEach((link, i) => this.makeLink(cx, 412 + i * 40, link));

    this.add
      .text(cx, 500, "Made as a learning game for Year 5\u20136 students.", {
        fontFamily: FONT,
        fontSize: "18px",
        color: COLORS.inkSoft,
        align: "center",
      })
      .setOrigin(0.5, 0);

    makeButton(this, cx + 200, GAME_HEIGHT - 90, "Play Again", () => {
      SaveManager.clear();
      GameState.newGame();
      this.scene.start("Intro");
    }, { width: 320, bg: HEX.good, icon: ICON.forward, iconRight: true });

    makeButton(this, cx - 200, GAME_HEIGHT - 90, "Back to Title", () => this.scene.start("Menu"), {
      width: 320,
      cancel: true,
      icon: ICON.back,
    });
  }

  private makeLink(x: number, y: number, link: LinkDef): void {
    const t = this.add
      .text(x, y, link.label, {
        fontFamily: FONT,
        fontSize: "19px",
        color: "#1d5a8a",
        align: "center",
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    // A simple underline so it reads as a link.
    const underline = this.add
      .rectangle(x, y + t.height / 2 - 1, t.width, 2, 0x1d5a8a)
      .setOrigin(0.5, 0.5);

    t.on("pointerover", () => {
      t.setColor("#2f7ec0");
      underline.setFillStyle(0x2f7ec0);
    });
    t.on("pointerout", () => {
      t.setColor("#1d5a8a");
      underline.setFillStyle(0x1d5a8a);
    });
    t.on("pointerup", () => window.open(link.url, "_blank", "noopener"));
  }
}
