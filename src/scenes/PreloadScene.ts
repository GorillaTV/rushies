import Phaser from "phaser";
import { GAME_WIDTH, GAME_HEIGHT, HEX, COLORS, FONT } from "../data/constants";

/** Loads image assets and generates procedural textures, with a loading bar. */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super("Preload");
  }

  preload(): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.add
      .text(cx, cy - 60, "Gold Rush: A Digger's Tale", {
        fontFamily: FONT,
        fontSize: "32px",
        color: COLORS.gold,
      })
      .setOrigin(0.5);

    const barW = 420;
    const barBg = this.add
      .rectangle(cx, cy + 20, barW, 26, 0x000000, 0.4)
      .setStrokeStyle(2, HEX.gold);
    const bar = this.add
      .rectangle(cx - barW / 2 + 3, cy + 20, 0, 18, HEX.gold)
      .setOrigin(0, 0.5);

    this.load.on("progress", (p: number) => {
      bar.width = (barW - 6) * p;
    });
    this.load.once("complete", () => {
      barBg.destroy();
      bar.destroy();
    });

    this.load.image("title", "assets/img/title.png");
    this.load.image("map", "assets/img/map_ballarat.png");
    this.load.image("creek_misty_falls", "assets/img/creek_misty_falls.png");
    this.load.image("creek_eaglehawk", "assets/img/creek_eaglehawk.png");
    this.load.image("creek_quartz", "assets/img/creek_quartz.png");
    this.load.image("creek_stony", "assets/img/creek_stony.png");
    this.load.image("creek_bullock", "assets/img/creek_bullock.png");
    this.load.image("digger", "assets/img/digger.png");
    this.load.image("camp", "assets/img/camp.png");
    this.load.image("mine_shaft", "assets/img/mine_shaft.png");
  }

  create(): void {
    this.makeBrushTexture();
    this.makeSpeckTexture();
    this.makePinTexture();
    this.scene.start("Menu");
  }

  /** Soft-edged white brush used to erase dirt from the pan. */
  private makeBrushTexture(): void {
    const size = 128;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    const steps = 24;
    for (let i = steps; i > 0; i--) {
      const r = (size / 2) * (i / steps);
      const alpha = 0.08 * (1 - i / steps) + 0.02;
      g.fillStyle(0xffffff, alpha);
      g.fillCircle(size / 2, size / 2, r);
    }
    g.fillStyle(0xffffff, 1);
    g.fillCircle(size / 2, size / 2, size * 0.18);
    g.generateTexture("brush", size, size);
    g.destroy();
  }

  /** A round gold speck with a bright glint. */
  private makeSpeckTexture(): void {
    const size = 40;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x8a6a12, 1);
    g.fillCircle(size / 2, size / 2, size / 2 - 2);
    g.fillStyle(HEX.gold, 1);
    g.fillCircle(size / 2, size / 2, size / 2 - 6);
    g.fillStyle(HEX.goldBright, 1);
    g.fillCircle(size / 2 - 5, size / 2 - 5, 5);
    g.generateTexture("speck", size, size);
    g.destroy();
  }

  /** A map pin marker (teardrop + dot). */
  private makePinTexture(): void {
    const w = 44;
    const h = 56;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x000000, 0.25);
    g.fillEllipse(w / 2, h - 4, 22, 8);
    g.fillStyle(HEX.bad, 1);
    g.lineStyle(3, 0x4a1d14, 1);
    g.beginPath();
    g.arc(w / 2, h / 2 - 8, 16, Phaser.Math.DegToRad(150), Phaser.Math.DegToRad(30), false);
    g.lineTo(w / 2, h - 8);
    g.closePath();
    g.fillPath();
    g.strokePath();
    g.fillStyle(0xfff3d0, 1);
    g.fillCircle(w / 2, h / 2 - 10, 7);
    g.generateTexture("pin", w, h);
    g.destroy();
  }
}
