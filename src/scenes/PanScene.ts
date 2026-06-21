import Phaser from "phaser";
import { GAME_WIDTH, GAME_HEIGHT, COLORS, HEX, FONT, ICON } from "../data/constants";
import { GameState } from "../systems/GameState";
import { getSpot, getSpotArt, PanArt } from "../data/spots";
import { getPanTier } from "../data/shop";
import { makeButton, parchmentPanel, heading, bodyText } from "../systems/ui";
import { randomFact } from "../data/facts";

interface Speck {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  cover: number;
  revealed: boolean;
  collected: boolean;
  value: number;
}

// Fallback round-pan geometry (spots without bespoke art).
const PAN_CX = GAME_WIDTH / 2;
const PAN_CY = 380;
const PAN_R = 250;

/**
 * The core touch panning mini-game. For spots with bespoke art the player stands
 * on the riverbank and swirls over an elliptical patch of river; for other spots
 * it falls back to a classic round pan. Either way the mechanic is the same:
 * swirl to wash away the silt, reveal gold specks, and pick them out before the
 * water runs low.
 */
export class PanScene extends Phaser.Scene {
  private spotId = "";
  private art?: PanArt;
  // Active swirl region (an ellipse; a circle in fallback mode).
  private cx = PAN_CX;
  private cy = PAN_CY;
  private rx = PAN_R;
  private ry = PAN_R;
  private bgShift = 0;

  private brushRadius = 34;
  private water = 100;
  private waterMax = 100;
  private goldFound = 0;
  private specks: Speck[] = [];
  private dirt!: Phaser.GameObjects.RenderTexture;
  private brushImg!: Phaser.GameObjects.Image;
  private waterBar!: Phaser.GameObjects.Rectangle;
  private goldLabel!: Phaser.GameObjects.Text;
  private finished = false;
  private lastErase = { x: 0, y: 0, has: false };
  private washing = false;
  /** Water drained per second of active washing (predictable, not motion-dependent). */
  private readonly drainPerSec = 7;

  constructor() {
    super("Pan");
  }

  init(data: { spotId: string }): void {
    this.spotId = data.spotId;
    this.finished = false;
    this.goldFound = 0;
    this.specks = [];
    this.washing = false;
    this.lastErase = { x: 0, y: 0, has: false };
  }

  create(): void {
    const spot = getSpot(this.spotId);
    const tier = getPanTier(GameState.panTier);
    this.art = getSpotArt(this.spotId);
    this.brushRadius = tier.brushRadius;
    this.waterMax = tier.water + GameState.nextPanBonusWater;
    this.water = this.waterMax;

    // Set the active swirl region from the art (ellipse) or the default round pan.
    if (this.art) {
      this.cx = this.art.river.cx;
      this.cy = this.art.river.cy;
      this.rx = this.art.river.rx;
      this.ry = this.art.river.ry;
    } else {
      this.cx = PAN_CX;
      this.cy = PAN_CY;
      this.rx = PAN_R;
      this.ry = PAN_R;
    }

    // Diminishing returns: re-panning a spot yields less.
    const repeat = GameState.pannedSpots.includes(this.spotId);
    const richness = (spot?.richness ?? 0.4) * (repeat ? 0.5 : 1);

    if (this.art) {
      this.drawRiverbank(spot?.name ?? "The Creek");
    } else {
      this.drawBackground(spot?.name ?? "The Creek");
      this.drawPan();
    }
    this.createSpecks(richness);
    this.createDirt();
    if (this.art) this.drawDigger();
    this.drawHud(tier.name);
    this.bindInput();
  }

  // --- Riverbank (bespoke art) presentation --------------------------------

  private drawRiverbank(spotName: string): void {
    const art = this.art!;
    this.cameras.main.setBackgroundColor("#1a120b");

    // Anchor the art to the top so its painted title is never cropped, then
    // slide the gameplay region (swirl + digger) down by the amount of art
    // that this reveals, keeping the swirl ellipse over the painted river.
    const img = this.add.image(GAME_WIDTH / 2, 0, art.bg).setOrigin(0.5, 0);
    const s = Math.max(GAME_WIDTH / img.width, GAME_HEIGHT / img.height);
    img.setScale(s);
    this.bgShift = (img.displayHeight - GAME_HEIGHT) / 2;
    this.cy += this.bgShift;

    // A soft instruction just above the river so children know where to swirl.
    this.add
      .text(this.cx, this.cy - this.ry - 26, "Swirl over the river to wash the silt and pick out the gold", {
        fontFamily: FONT,
        fontSize: "20px",
        color: COLORS.white,
        align: "center",
        backgroundColor: "#2a1c10aa",
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5);

    // Pulsing ring hint around the river patch.
    const ring = this.add.ellipse(this.cx, this.cy, this.rx * 2, this.ry * 2);
    ring.setStrokeStyle(3, HEX.goldBright, 0.8);
    ring.isFilled = false;
    this.tweens.add({ targets: ring, alpha: { from: 0.85, to: 0.25 }, duration: 900, yoyo: true, repeat: -1 });

    // Small corner label naming the spot.
    this.add
      .text(20, 16, spotName, { fontFamily: FONT, fontSize: "20px", color: COLORS.white })
      .setOrigin(0, 0)
      .setAlpha(0.85);
  }

  private drawDigger(): void {
    const d = this.art!.digger;
    const dy = d.y + this.bgShift;
    const tex = this.textures.get("digger").getSourceImage() as HTMLImageElement;
    const targetH = 230 * (d.scale / 2.2);
    const scale = targetH / tex.height;
    const displayW = tex.width * scale;

    const shadow = this.add.ellipse(d.x, dy + 2, displayW * 0.7, 22, 0x000000, 0.3);
    shadow.setDepth(dy - 1);
    const digger = this.add.image(d.x, dy, "digger").setOrigin(0.5, 1).setScale(scale);
    digger.setDepth(dy);
    // Gentle idle bob.
    this.tweens.add({ targets: digger, y: dy - 4, duration: 1400, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  }

  // --- Fallback round-pan presentation -------------------------------------

  private drawBackground(spotName: string): void {
    this.cameras.main.setBackgroundColor("#3c4a3a");
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, HEX.water, 0.25);
    this.add
      .text(GAME_WIDTH / 2, 30, spotName, {
        fontFamily: FONT,
        fontSize: "30px",
        color: COLORS.white,
      })
      .setOrigin(0.5, 0);
    this.add
      .text(GAME_WIDTH / 2, 70, "Swirl with your finger to wash away the dirt, then pick out the gold", {
        fontFamily: FONT,
        fontSize: "18px",
        color: COLORS.white,
      })
      .setOrigin(0.5, 0)
      .setAlpha(0.85);
  }

  private drawPan(): void {
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.3);
    g.fillCircle(this.cx + 6, this.cy + 10, this.rx + 22);
    g.fillStyle(0x3a3a3a, 1);
    g.fillCircle(this.cx, this.cy, this.rx + 22);
    g.fillStyle(0x5a5a5a, 1);
    g.fillCircle(this.cx, this.cy, this.rx + 10);
    g.fillStyle(0x6e5a3a, 1);
    g.fillCircle(this.cx, this.cy, this.rx);
  }

  // --- Shared gameplay -----------------------------------------------------

  private createSpecks(richness: number): void {
    const count = Math.round(Phaser.Math.Linear(3, 12, richness));
    for (let i = 0; i < count; i++) {
      // Random point inside the elliptical region (avoid the very edge).
      const a = Math.random() * Math.PI * 2;
      const rad = Math.sqrt(Math.random());
      const x = this.cx + Math.cos(a) * rad * (this.rx - 30);
      const y = this.cy + Math.sin(a) * rad * (this.ry - 24);

      let value = 1;
      if (Math.random() < richness) value += 1;
      if (Math.random() < richness * 0.4) value += 1;

      const sprite = this.add
        .image(x, y, "speck")
        .setScale(0.55 + value * 0.12)
        .setVisible(false);
      this.specks.push({ sprite, x, y, cover: 1, revealed: false, collected: false, value });
    }
  }

  private createDirt(): void {
    const w = this.rx * 2;
    const h = this.ry * 2;
    const rt = this.add.renderTexture(this.cx - this.rx, this.cy - this.ry, w, h);
    rt.setOrigin(0, 0);

    if (this.art) {
      // Murky riverbed silt: semi-opaque so a hint of water shows through.
      rt.fill(0x6b5a3a, 0.82);
    } else {
      rt.fill(HEX.dirt, 1);
    }

    // Texture: scatter darker and lighter blobs for a gravelly look.
    const blobs = this.add.graphics();
    for (let i = 0; i < 600; i++) {
      const a = Math.random() * Math.PI * 2;
      const rad = Math.sqrt(Math.random());
      const x = this.rx + Math.cos(a) * rad * this.rx;
      const y = this.ry + Math.sin(a) * rad * this.ry;
      const shade = Math.random();
      const color = shade < 0.5 ? HEX.dirtDark : 0x8a6a44;
      blobs.fillStyle(color, this.art ? 0.4 : 0.5);
      blobs.fillCircle(x, y, 4 + Math.random() * 7);
    }
    rt.draw(blobs);
    blobs.destroy();

    // Clip the silt/dirt to the elliptical region.
    const maskShape = this.make.graphics({ x: 0, y: 0 }, false);
    maskShape.fillStyle(0xffffff);
    maskShape.fillEllipse(this.cx, this.cy, this.rx * 2, this.ry * 2);
    rt.setMask(maskShape.createGeometryMask());

    this.dirt = rt;

    // A reusable, off-screen brush used to erase the dirt. Scaled to the pan tier.
    this.brushImg = this.add.image(-999, -999, "brush").setVisible(false);
    this.brushImg.setScale((this.brushRadius * 2) / 90);
  }

  private drawHud(panName: string): void {
    const barW = 360;
    this.add
      .text(GAME_WIDTH / 2 - barW / 2, GAME_HEIGHT - 78, "Water", {
        fontFamily: FONT,
        fontSize: "18px",
        color: COLORS.white,
      })
      .setOrigin(0, 0.5);
    this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 50, barW, 24, 0x000000, 0.5)
      .setStrokeStyle(2, HEX.white);
    this.waterBar = this.add
      .rectangle(GAME_WIDTH / 2 - barW / 2 + 2, GAME_HEIGHT - 50, barW - 4, 18, HEX.water)
      .setOrigin(0, 0.5);

    this.goldLabel = this.add
      .text(24, GAME_HEIGHT - 56, "Gold this pan: 0", {
        fontFamily: FONT,
        fontSize: "24px",
        color: COLORS.goldBright,
        backgroundColor: "#2a1c10aa",
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0, 0.5);

    // A faint corner note of the current pan tier.
    this.add
      .text(GAME_WIDTH - 24, 20, panName, {
        fontFamily: FONT,
        fontSize: "16px",
        color: COLORS.white,
      })
      .setOrigin(1, 0)
      .setAlpha(0.7);

    makeButton(this, GAME_WIDTH - 130, GAME_HEIGHT - 50, "Finish", () => this.finish(), {
      width: 200,
      height: 56,
      fontSize: 22,
      bg: HEX.good,
      icon: ICON.forward,
      iconRight: true,
    });
  }

  private bindInput(): void {
    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
      this.lastErase = { x: p.x, y: p.y, has: true };
      this.washing = this.insideRegion(p.x, p.y);
      this.handleSwirl(p.x, p.y);
    });
    this.input.on("pointermove", (p: Phaser.Input.Pointer) => {
      if (!p.isDown) return;
      this.washing = this.insideRegion(p.x, p.y);
      this.handleSwirl(p.x, p.y);
    });
    this.input.on("pointerup", () => {
      this.lastErase.has = false;
      this.washing = false;
    });
  }

  private insideRegion(x: number, y: number): boolean {
    const dx = (x - this.cx) / this.rx;
    const dy = (y - this.cy) / this.ry;
    return dx * dx + dy * dy <= 1;
  }

  /** Water drains gently with time spent washing, not with how wildly you swirl. */
  update(_time: number, delta: number): void {
    if (this.finished || !this.washing || this.water <= 0) return;
    this.water = Math.max(0, this.water - this.drainPerSec * (delta / 1000));
    this.updateWaterBar();
  }

  private handleSwirl(x: number, y: number): void {
    if (this.finished) return;
    if (!this.insideRegion(x, y)) return;
    if (this.water <= 0) {
      this.tryCollectAt(x, y); // out of water, but can still pick revealed gold
      return;
    }

    // Erase silt along the path from the last point for smooth strokes.
    if (this.lastErase.has) {
      const moved = Phaser.Math.Distance.Between(this.lastErase.x, this.lastErase.y, x, y);
      const steps = Math.max(1, Math.floor(moved / 10));
      for (let i = 1; i <= steps; i++) {
        const ix = Phaser.Math.Linear(this.lastErase.x, x, i / steps);
        const iy = Phaser.Math.Linear(this.lastErase.y, y, i / steps);
        this.eraseAt(ix, iy);
      }
    }
    this.eraseAt(x, y);
    this.lastErase = { x, y, has: true };

    this.revealAndCollect(x, y);
  }

  private eraseAt(x: number, y: number): void {
    // RenderTexture erase coordinates are local to the texture's top-left.
    const lx = x - (this.cx - this.rx);
    const ly = y - (this.cy - this.ry);
    this.dirt.erase(this.brushImg, lx, ly);
  }

  private updateWaterBar(): void {
    const frac = this.water / this.waterMax;
    this.waterBar.width = (360 - 4) * frac;
    this.waterBar.setFillStyle(frac < 0.25 ? HEX.bad : HEX.water);
  }

  private revealAndCollect(x: number, y: number): void {
    for (const s of this.specks) {
      if (s.collected) continue;
      const d = Phaser.Math.Distance.Between(x, y, s.x, s.y);
      if (d < this.brushRadius * 0.9 + 16) {
        s.cover = Math.max(0, s.cover - 0.5);
        if (!s.revealed && s.cover <= 0.35) this.reveal(s);
      }
      if (s.revealed && d < 28) this.collect(s);
    }
  }

  private tryCollectAt(x: number, y: number): void {
    for (const s of this.specks) {
      if (s.collected || !s.revealed) continue;
      if (Phaser.Math.Distance.Between(x, y, s.x, s.y) < 28) this.collect(s);
    }
  }

  private reveal(s: Speck): void {
    s.revealed = true;
    s.sprite.setVisible(true).setScale(0.2);
    this.tweens.add({
      targets: s.sprite,
      scale: 0.55 + s.value * 0.12,
      duration: 220,
      ease: "Back.out",
    });
    this.tweens.add({
      targets: s.sprite,
      alpha: { from: 1, to: 0.7 },
      duration: 500,
      yoyo: true,
      repeat: -1,
    });
  }

  private collect(s: Speck): void {
    s.collected = true;
    this.goldFound += s.value;
    this.goldLabel.setText(`Gold this pan: ${this.goldFound}`);
    this.tweens.killTweensOf(s.sprite);
    this.tweens.add({
      targets: s.sprite,
      y: s.sprite.y - 60,
      alpha: 0,
      scale: 0,
      duration: 350,
      ease: "Quad.in",
      onComplete: () => s.sprite.destroy(),
    });
    if (this.specks.every((sp) => sp.collected)) {
      this.time.delayedCall(400, () => this.finish());
    }
  }

  private finish(): void {
    if (this.finished) return;
    this.finished = true;

    GameState.addGold(this.goldFound);
    GameState.recordPan(this.spotId);

    this.showResult();
  }

  private showResult(): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.5).setInteractive();
    parchmentPanel(this, cx, cy, 620, 320);
    heading(this, cx, cy - 110, "Pan complete", 36);

    const left = this.specks.filter((s) => !s.collected).length;
    const msg =
      this.goldFound > 0
        ? `You washed out ${this.goldFound} gold!` +
          (left > 0 ? ` (${left} speck${left > 1 ? "s" : ""} slipped away.)` : " Not a flake wasted!")
        : "No luck this time. The dirt held no gold.";
    bodyText(this, cx, cy - 30, msg, 540, 24);
    bodyText(this, cx, cy + 20, `Total gold: ${GameState.gold}   \u2022   Days left: ${GameState.turnsLeft}`, 540, 22, COLORS.inkSoft);

    makeButton(this, cx, cy + 110, "Continue", () => {
      const next = GameState.chapterOver ? "ChapterEnd" : "Map";
      this.scene.start("Interstitial", { fact: randomFact(), next });
    }, { icon: ICON.forward, iconRight: true });
  }
}
