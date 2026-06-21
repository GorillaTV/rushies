import Phaser from "phaser";
import { GAME_WIDTH, GAME_HEIGHT, COLORS, HEX, FONT, ICON } from "../data/constants";
import { GameState } from "../systems/GameState";
import { SPOTS, HOME_CAMP, MINE_SHAFT, Spot } from "../data/spots";
import { makeButton, parchmentPanel, heading, bodyText } from "../systems/ui";

/** The Map of Ballarat hub: choose a creek to pan, or visit Home Camp. */
export class MapScene extends Phaser.Scene {
  private mapX0 = 0;
  private mapY0 = 0;
  private mapW = 0;
  private mapH = 0;
  private popup?: Phaser.GameObjects.Container;
  /** Chapter 2: the creeks are worked out; only the mine shaft and camp are live. */
  private ch2Map = false;

  constructor() {
    super("Map");
  }

  create(): void {
    this.ch2Map = GameState.ch2Started && !GameState.ch3Started;

    if (GameState.chapterOver && !this.ch2Map) {
      this.scene.start("ChapterEnd");
      return;
    }

    this.drawMap();
    this.drawPins();
    this.drawHud();
  }

  private drawMap(): void {
    // Reserve a band at the top for the HUD so the map's "Map of Ballarat"
    // title is never hidden behind it, and fit the whole map below.
    const HUD_BAND = 60;
    const availH = GAME_HEIGHT - HUD_BAND;
    const map = this.add.image(0, 0, "map").setOrigin(0, 0);
    const scale = Math.min(GAME_WIDTH / map.width, availH / map.height);
    this.mapW = map.width * scale;
    this.mapH = map.height * scale;
    this.mapX0 = (GAME_WIDTH - this.mapW) / 2;
    this.mapY0 = HUD_BAND + (availH - this.mapH) / 2;
    map.setPosition(this.mapX0, this.mapY0).setScale(scale);
    // Letterbox fill around the map.
    this.cameras.main.setBackgroundColor(COLORS.ink);
  }

  private toScreen(fx: number, fy: number): { x: number; y: number } {
    return { x: this.mapX0 + fx * this.mapW, y: this.mapY0 + fy * this.mapH };
  }

  private drawPins(): void {
    if (this.ch2Map) {
      // Creeks are worked out — show them greyed and inert.
      for (const spot of SPOTS) {
        this.makePin(spot, true);
      }
      this.makeMinePin();
      this.makeCampPin();
      return;
    }
    for (const spot of SPOTS) {
      this.makePin(spot);
    }
    this.makeCampPin();
  }

  private makePin(spot: Spot, disabled = false): void {
    const { x, y } = this.toScreen(spot.fx, spot.fy);
    const panned = GameState.pannedSpots.includes(spot.id);

    const pin = this.add.image(x, y, "pin").setOrigin(0.5, 1).setScale(0.9);

    const label = this.add
      .text(x, y + 6, spot.name, {
        fontFamily: FONT,
        fontSize: "18px",
        color: COLORS.ink,
        backgroundColor: "rgba(241,227,194,0.85)",
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 0);

    if (disabled) {
      // Chapter 2: creek is exhausted. Grey out, no interaction.
      pin.setTint(0x6b6b6b).setAlpha(0.6);
      label.setText(`${spot.name}  (worked out)`).setAlpha(0.6);
      return;
    }

    pin.setInteractive({ useHandCursor: true });

    if (panned) {
      pin.setTint(0x888888);
      label.setText(`${spot.name}  (panned)`);
    }

    // Gentle bob to draw the eye.
    this.tweens.add({
      targets: pin,
      y: y - 6,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut",
      delay: Math.random() * 600,
    });

    pin.on("pointerover", () => pin.setScale(1.05));
    pin.on("pointerout", () => pin.setScale(0.9));
    pin.on("pointerup", () => this.showSpotPopup(spot));
  }

  /** Chapter 2: the live Mining Shaft pin. */
  private makeMinePin(): void {
    const { x, y } = this.toScreen(MINE_SHAFT.fx, MINE_SHAFT.fy);
    const pin = this.add.image(x, y, "pin").setOrigin(0.5, 1).setScale(1.05).setTint(0xc9a227);
    pin.setInteractive({ useHandCursor: true });
    this.add
      .text(x, y + 6, MINE_SHAFT.name, {
        fontFamily: FONT,
        fontSize: "18px",
        color: COLORS.ink,
        backgroundColor: "rgba(241,227,194,0.9)",
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 0);
    this.tweens.add({
      targets: pin,
      y: y - 7,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut",
    });
    pin.on("pointerover", () => pin.setScale(1.2));
    pin.on("pointerout", () => pin.setScale(1.05));
    pin.on("pointerup", () => this.showMinePopup());
  }

  private makeCampPin(): void {
    const { x, y } = this.toScreen(HOME_CAMP.fx, HOME_CAMP.fy);
    const star = this.add
      .star(x, y, 5, 10, 22, HEX.gold)
      .setStrokeStyle(3, HEX.ink)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(x, y + 24, "Home Camp", {
        fontFamily: FONT,
        fontSize: "18px",
        color: COLORS.ink,
        backgroundColor: "rgba(241,227,194,0.9)",
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 0);
    star.on("pointerup", () => this.scene.start("Camp"));
  }

  private showSpotPopup(spot: Spot): void {
    this.popup?.destroy();
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    const container = this.add.container(0, 0);
    const shade = this.add
      .rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.45)
      .setInteractive();
    const panel = parchmentPanel(this, cx, cy, 640, 320);
    const title = heading(this, cx, cy - 110, spot.name, 36);
    const hint = bodyText(this, cx, cy - 30, spot.hint, 560, 24);

    const goBtn = makeButton(this, cx + 150, cy + 100, "Pan here", () => {
      this.scene.start("Pan", { spotId: spot.id });
    }, { icon: ICON.forward, iconRight: true });
    const backBtn = makeButton(this, cx - 150, cy + 100, "Back", () => container.destroy(), {
      cancel: true,
      icon: ICON.back,
    });

    container.add([shade, panel, title, hint, goBtn, backBtn]);
    this.popup = container;
  }

  private showMinePopup(): void {
    this.popup?.destroy();
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    const container = this.add.container(0, 0);
    const shade = this.add
      .rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.45)
      .setInteractive();
    const panel = parchmentPanel(this, cx, cy, 680, 340);
    const title = heading(this, cx, cy - 120, MINE_SHAFT.name, 36);
    const hint = bodyText(this, cx, cy - 30, MINE_SHAFT.hint, 600, 24);

    const goBtn = makeButton(this, cx + 160, cy + 110, "Start digging", () => {
      this.scene.start("Chapter2");
    }, { width: 300, icon: ICON.forward, iconRight: true });
    const backBtn = makeButton(this, cx - 160, cy + 110, "Back", () => container.destroy(), {
      width: 220,
      cancel: true,
      icon: ICON.back,
    });

    container.add([shade, panel, title, hint, goBtn, backBtn]);
    this.popup = container;
  }

  private drawHud(): void {
    // Top bar.
    this.add.rectangle(GAME_WIDTH / 2, 30, GAME_WIDTH, 60, HEX.ink, 0.55);
    const o = GameState.origin;
    this.add
      .text(20, 18, `${o.name} of ${o.homeland}`, {
        fontFamily: FONT,
        fontSize: "22px",
        color: COLORS.white,
      })
      .setOrigin(0, 0);

    if (this.ch2Map) {
      this.add
        .text(GAME_WIDTH / 2, 18, `Money: ${GameState.money} shillings`, {
          fontFamily: FONT,
          fontSize: "24px",
          color: COLORS.goldBright,
        })
        .setOrigin(0.5, 0);
      this.add
        .text(GAME_WIDTH - 20, 18, "Chapter 2", {
          fontFamily: FONT,
          fontSize: "22px",
          color: COLORS.white,
        })
        .setOrigin(1, 0);

      this.add
        .text(GAME_WIDTH / 2, GAME_HEIGHT - 18, "The creeks are worked out. Head to the Mining Shaft, or rest at Home Camp.", {
          fontFamily: FONT,
          fontSize: "18px",
          color: COLORS.white,
          backgroundColor: "rgba(42,28,16,0.55)",
          padding: { x: 10, y: 4 },
        })
        .setOrigin(0.5, 1);
      return;
    }

    this.add
      .text(GAME_WIDTH / 2, 18, `Gold: ${GameState.gold}`, {
        fontFamily: FONT,
        fontSize: "24px",
        color: COLORS.goldBright,
      })
      .setOrigin(0.5, 0);
    this.add
      .text(GAME_WIDTH - 20, 18, `Days left: ${GameState.turnsLeft}`, {
        fontFamily: FONT,
        fontSize: "22px",
        color: COLORS.white,
      })
      .setOrigin(1, 0);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 18, "Tap a pin to pan a creek, or the gold star to visit Home Camp", {
        fontFamily: FONT,
        fontSize: "18px",
        color: COLORS.white,
        backgroundColor: "rgba(42,28,16,0.55)",
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5, 1);
  }
}
