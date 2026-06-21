import Phaser from "phaser";
import { GAME_WIDTH, GAME_HEIGHT, HEX, COLORS, FONT, ICON } from "../data/constants";
import { GameState } from "../systems/GameState";
import { makeButton, parchmentPanel, heading, bodyText } from "../systems/ui";
import { registerCh3Sprites } from "../pixel/sprites";
import { randomEurekaFact, FACT_SOURCE } from "../data/facts";

type Phase = "intro" | "rally" | "build" | "oath" | "hold" | "done";

const RALLY_GOAL = 8;
const PLANK_GOAL = 12;
const HOLD_SECONDS = 6;

const OATH =
  "We swear by the Southern Cross\nto stand truly by each other\nand fight to defend\nour rights and liberties.";

/** Chapter 3 — The Eureka Stockade. Rally, build, swear the oath, hold the line. */
export class Chapter3Scene extends Phaser.Scene {
  private phase: Phase = "intro";

  // Banner / meter
  private bannerTitle!: Phaser.GameObjects.Text;
  private bannerSub!: Phaser.GameObjects.Text;
  private meterLabel!: Phaser.GameObjects.Text;
  private meterFill!: Phaser.GameObjects.Rectangle;

  // Scene anchors
  private speaker = { x: 640, y: 300 };
  private poleX = 792;
  private flag?: Phaser.GameObjects.Image;

  // Rally
  private rallied = 0;
  private crowd: Phaser.GameObjects.Image[] = [];

  // Build
  private plankG!: Phaser.GameObjects.Graphics;
  private planks = 0;
  private buildZone?: Phaser.GameObjects.Zone;
  private buildHint?: Phaser.GameObjects.Text;

  // Hold
  private dawn?: Phaser.GameObjects.Rectangle;
  private troopers: Phaser.GameObjects.Image[] = [];
  private courage = 100;
  private holdTimeLeft = HOLD_SECONDS;
  private holdActive = false;
  private holdButton?: Phaser.GameObjects.Container;

  constructor() {
    super("Chapter3");
  }

  create(): void {
    if (!GameState.ch3Started) GameState.startChapter3();
    this.phase = "intro";
    this.rallied = 0;
    this.crowd = [];
    this.planks = 0;
    this.troopers = [];
    this.courage = 100;
    this.holdTimeLeft = HOLD_SECONDS;
    this.holdActive = false;

    registerCh3Sprites(this);
    this.buildBackdrop();
    this.buildBanner();

    this.plankG = this.add.graphics().setDepth(40);

    this.showIntro();
  }

  // --- Backdrop ------------------------------------------------------------

  private buildBackdrop(): void {
    // Night sky gradient (top dark → horizon warm), drawn as bands.
    const g = this.add.graphics().setDepth(-20);
    const bands = [0x141a2e, 0x1d2640, 0x283455, 0x3a3f5a, 0x5b4a52];
    const bandH = 90;
    for (let i = 0; i < bands.length; i++) {
      g.fillStyle(bands[i], 1);
      g.fillRect(0, i * bandH, GAME_WIDTH, bandH + 1);
    }
    g.fillStyle(0x2c3a22, 1); // dark hill ground
    g.fillRect(0, bands.length * bandH - 30, GAME_WIDTH, GAME_HEIGHT);

    // Stars.
    const stars = this.add.graphics().setDepth(-19);
    stars.fillStyle(0xfff7e6, 1);
    for (let i = 0; i < 70; i++) {
      const x = Phaser.Math.Between(0, GAME_WIDTH);
      const y = Phaser.Math.Between(0, 250);
      stars.fillRect(x, y, Phaser.Math.Between(1, 2), Phaser.Math.Between(1, 2));
    }

    // Distant tent silhouettes along the ridge.
    const tents = this.add.graphics().setDepth(-18);
    tents.fillStyle(0x10160d, 1);
    for (let x = 40; x < GAME_WIDTH; x += Phaser.Math.Between(90, 150)) {
      const ty = 360;
      tents.fillTriangle(x - 26, ty, x + 26, ty, x, ty - 26);
    }

    // Ground.
    const ground = this.add.graphics().setDepth(-15);
    ground.fillStyle(0x3a4a2a, 1);
    ground.fillRect(0, 380, GAME_WIDTH, GAME_HEIGHT - 380);

    // Speaker's stump / platform.
    const s = this.speaker;
    const stump = this.add.graphics().setDepth(s.y - 5);
    stump.fillStyle(0x6f4a22, 1);
    stump.fillRect(s.x - 34, s.y + 6, 68, 30);
    stump.fillStyle(0x8a5a2b, 1);
    stump.fillEllipse(s.x, s.y + 6, 70, 16);

    // Peter Lalor on the stump (a digger figure), with a name label.
    const lalor = this.add.image(s.x, s.y + 4, "px_digger_idle").setOrigin(0.5, 1).setScale(3.2);
    lalor.setTint(0xd9c08a);
    lalor.setDepth(s.y + 2);
    this.add
      .text(s.x, s.y + 44, "Peter Lalor", { fontFamily: FONT, fontSize: "16px", color: COLORS.white })
      .setOrigin(0.5)
      .setDepth(s.y + 3);

    // Flagpole beside the speaker (flag raised later, in the oath phase).
    const pole = this.add.graphics().setDepth(s.y);
    pole.fillStyle(0x4a3018, 1);
    pole.fillRect(this.poleX - 3, 150, 6, s.y - 110);

    // A flickering campfire down front.
    this.makeCampfire(180, 560);
    this.makeCampfire(1080, 560);
  }

  private makeCampfire(x: number, y: number): void {
    const logs = this.add.graphics().setDepth(y);
    logs.fillStyle(0x4a3018, 1);
    logs.fillRect(x - 18, y + 6, 36, 8);
    const fire = this.add.ellipse(x, y, 22, 34, 0xff9b3d).setDepth(y + 1);
    const glow = this.add.ellipse(x, y, 80, 60, 0xff7a1a, 0.18).setDepth(y - 1);
    this.tweens.add({
      targets: fire,
      scaleY: 0.7,
      scaleX: 1.15,
      duration: 320,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
    this.tweens.add({ targets: glow, alpha: 0.06, duration: 500, yoyo: true, repeat: -1 });
  }

  // --- Banner & meter ------------------------------------------------------

  private buildBanner(): void {
    const g = this.add.graphics().setDepth(300);
    g.fillStyle(0x1a120b, 0.82);
    g.fillRect(0, 0, GAME_WIDTH, 70);

    this.bannerTitle = this.add
      .text(24, 12, "", { fontFamily: FONT, fontSize: "28px", color: COLORS.goldBright, fontStyle: "bold" })
      .setDepth(301);
    this.bannerSub = this.add
      .text(24, 44, "", { fontFamily: FONT, fontSize: "17px", color: COLORS.white })
      .setDepth(301);

    this.meterLabel = this.add
      .text(GAME_WIDTH - 24, 14, "", { fontFamily: FONT, fontSize: "18px", color: COLORS.white })
      .setOrigin(1, 0)
      .setDepth(301);
    this.add.rectangle(GAME_WIDTH - 24, 46, 240, 16, 0x000000, 0.5).setOrigin(1, 0.5).setDepth(301);
    this.meterFill = this.add
      .rectangle(GAME_WIDTH - 262, 46, 0, 12, HEX.goldBright)
      .setOrigin(0, 0.5)
      .setDepth(302);
  }

  private setBanner(title: string, sub: string): void {
    this.bannerTitle.setText(title);
    this.bannerSub.setText(sub);
  }

  private setMeter(label: string, value: number, max: number): void {
    this.meterLabel.setText(label);
    const frac = Phaser.Math.Clamp(value / max, 0, 1);
    this.meterFill.width = 240 * frac;
  }

  // --- Phase 0: intro ------------------------------------------------------

  private showIntro(): void {
    this.setBanner("Bakery Hill, Ballarat", "1854 \u2014 the diggers have had enough");
    this.showModal({
      title: "Chapter 3 \u2014 The Eureka Stockade",
      lines: [
        "The licence fees, the hunts, the unfair arrests \u2014 the diggers will take no more.",
        "Thousands gather by torchlight on Bakery Hill to demand fair laws and the right to vote.",
        "Stand with them.",
      ],
      button: "Join the meeting",
      onClick: () => this.startRally(),
    });
  }

  // --- Phase 1: rally ------------------------------------------------------

  private startRally(): void {
    this.phase = "rally";
    this.setBanner("Rally the Diggers", "Tap each digger to call them to the meeting");
    this.setMeter("Diggers rallied", 0, RALLY_GOAL);

    // Scatter diggers around the field; tapping one brings them to the crowd.
    const spots: { x: number; y: number }[] = [
      { x: 150, y: 470 }, { x: 320, y: 520 }, { x: 470, y: 560 },
      { x: 820, y: 560 }, { x: 980, y: 510 }, { x: 1140, y: 470 },
      { x: 240, y: 620 }, { x: 1050, y: 630 },
    ];
    const tints = [0xc88a5a, 0x6f8fb0, 0xb0432f, 0x6e8a3f, 0xd9c08a, 0x9a6b35, 0xc0c0b0, 0x8a5a2b];

    spots.forEach((p, i) => {
      const d = this.add.image(p.x, p.y, "px_digger_idle").setOrigin(0.5, 1).setScale(2.6);
      d.setTint(tints[i % tints.length]);
      d.setDepth(p.y);
      d.setInteractive({ useHandCursor: true });
      const pulse = this.tweens.add({ targets: d, scaleX: 2.85, scaleY: 2.85, duration: 600, yoyo: true, repeat: -1 });
      d.once("pointerdown", () => {
        pulse.stop();
        d.disableInteractive();
        this.rallyDigger(d);
      });
    });
  }

  private rallyDigger(d: Phaser.GameObjects.Image): void {
    const slot = this.rallied;
    const col = slot % 4;
    const row = Math.floor(slot / 4);
    const tx = this.speaker.x - 150 + col * 100 + (row % 2) * 24;
    const ty = 470 + row * 40;

    this.tweens.add({
      targets: d,
      x: tx,
      y: ty,
      scaleX: 2.4,
      scaleY: 2.4,
      duration: 600,
      ease: "Sine.easeInOut",
      onUpdate: () => d.setDepth(d.y),
      onComplete: () => {
        // a little cheer bob
        this.tweens.add({ targets: d, y: ty - 8, duration: 220, yoyo: true });
      },
    });
    this.crowd.push(d);
    this.rallied += 1;
    this.setMeter("Diggers rallied", this.rallied, RALLY_GOAL);

    if (this.rallied >= RALLY_GOAL) {
      this.time.delayedCall(700, () => this.finishRally());
    }
  }

  private finishRally(): void {
    this.showModal({
      title: "The Monster Meeting",
      lines: [
        "\u201cWe are not rebels against the law,\u201d the diggers cry, \u201cbut against laws that are unjust!\u201d",
        "Some hold their licences to the campfire and let them burn.",
        "The diggers choose Peter Lalor as their leader. Now \u2014 build the stockade.",
      ],
      button: "Build the stockade",
      onClick: () => this.startBuild(),
    });
  }

  // --- Phase 2: build the stockade ----------------------------------------

  private startBuild(): void {
    this.phase = "build";
    this.setBanner("Build the Stockade", "Tap the barricade line to add timber");
    this.setMeter("Stockade", 0, PLANK_GOAL);

    // A few timber piles for flavour.
    const piles = this.add.graphics().setDepth(45);
    for (const x of [120, 600, 1120]) {
      piles.fillStyle(0x9a6b35, 1);
      piles.fillRect(x - 30, 648, 60, 10);
      piles.fillStyle(0x6f4a22, 1);
      piles.fillRect(x - 24, 642, 48, 8);
    }

    // The whole front line is one big touch target.
    this.buildZone = this.add
      .zone(GAME_WIDTH / 2, 632, GAME_WIDTH, 120)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    this.buildZone.on("pointerdown", () => this.addPlank());

    // Hint arrow.
    const hint = this.add
      .text(GAME_WIDTH / 2, 560, "\u2193  tap here to raise the wall  \u2193", {
        fontFamily: FONT,
        fontSize: "20px",
        color: COLORS.goldBright,
      })
      .setOrigin(0.5)
      .setDepth(46);
    this.tweens.add({ targets: hint, alpha: 0.3, duration: 600, yoyo: true, repeat: -1 });
    this.buildHint = hint;
  }

  private addPlank(): void {
    if (this.phase !== "build" || this.planks >= PLANK_GOAL) return;
    this.planks += 1;

    // Draw a leaning timber slab across the front, left to right.
    const baseY = 640;
    const slotW = GAME_WIDTH / PLANK_GOAL;
    const x = (this.planks - 0.5) * slotW;
    const lean = (this.planks % 2 === 0 ? 1 : -1) * 6;
    this.plankG.fillStyle(0x8a5a2b, 1);
    this.plankG.fillRect(x - 14, baseY - 70, 28, 80);
    this.plankG.fillStyle(0x6f4a22, 1);
    this.plankG.fillRect(x - 14 + lean, baseY - 70, 8, 80);
    this.plankG.lineStyle(2, 0x4a3018, 1);
    this.plankG.strokeRect(x - 14, baseY - 70, 28, 80);

    this.cameras.main.shake(60, 0.002);
    this.setMeter("Stockade", this.planks, PLANK_GOAL);

    if (this.planks >= PLANK_GOAL) {
      this.buildZone?.disableInteractive();
      this.buildHint?.destroy();
      this.time.delayedCall(400, () => this.finishBuild());
    }
  }

  private finishBuild(): void {
    this.showModal({
      title: "The Stockade Stands",
      lines: [
        "From timber slabs and overturned carts, a rough fence rises around the diggings.",
        "It will not stop an army \u2014 but it is a line the diggers will stand behind together.",
        "Now raise the flag and take the oath.",
      ],
      button: "Raise the Eureka Flag",
      onClick: () => this.startOath(),
    });
  }

  // --- Phase 3: the oath ---------------------------------------------------

  private startOath(): void {
    this.phase = "oath";
    this.setBanner("Swear the Oath", "Under the Southern Cross");

    // Raise the flag up the pole.
    this.flag = this.add
      .image(this.poleX + 38, this.speaker.y - 40, "px_flag")
      .setOrigin(0.5, 0.5)
      .setScale(1.6)
      .setDepth(this.speaker.y + 5);
    this.tweens.add({
      targets: this.flag,
      y: 185,
      duration: 1400,
      ease: "Sine.easeOut",
      onComplete: () => {
        this.tweens.add({ targets: this.flag, x: this.poleX + 44, duration: 1600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      },
    });

    this.time.delayedCall(1500, () => {
      const btn = makeButton(this, GAME_WIDTH / 2, 640, "Swear by the Southern Cross", () => {
        btn.destroy();
        this.swearOath();
      }, { width: 460, bg: HEX.good });
      btn.setDepth(120);
    });
  }

  private swearOath(): void {
    const cx = GAME_WIDTH / 2;
    const panel = parchmentPanel(this, cx, 470, 720, 230).setDepth(1500);
    const oath = bodyText(this, cx, 470, OATH, 660, 28, COLORS.ink).setDepth(1501);
    oath.setAlpha(0);
    this.tweens.add({ targets: oath, alpha: 1, duration: 600 });

    // Crowd cheer: everyone jumps.
    this.crowd.forEach((d, i) => {
      this.time.delayedCall(i * 60, () => {
        this.tweens.add({ targets: d, y: d.y - 14, duration: 200, yoyo: true });
      });
    });

    this.time.delayedCall(2600, () => {
      panel.destroy();
      oath.destroy();
      this.startHold();
    });
  }

  // --- Phase 4: hold the line ----------------------------------------------

  private startHold(): void {
    this.phase = "hold";
    this.setBanner("Hold the Line", "Dawn, 3 December 1854");
    this.setMeter("Courage", 100, 100);

    // Dawn light rises over the dark sky.
    this.dawn = this.add.rectangle(0, 0, GAME_WIDTH, 380, 0xff9a4d, 0).setOrigin(0, 0).setDepth(-17);
    this.tweens.add({ targets: this.dawn, alpha: 0.35, duration: HOLD_SECONDS * 1000 });

    // Troopers appear at the far edge and advance toward (but never reach) the stockade.
    const startXs = [-40, -120, 1320, 1400];
    const targetXs = [120, 240, 1160, 1040];
    startXs.forEach((sx, i) => {
      const t = this.add.image(sx, 360, "px_trooper").setOrigin(0.5, 1).setScale(2.4);
      t.setDepth(360);
      this.troopers.push(t);
      this.tweens.add({ targets: t, x: targetXs[i], y: 420, duration: HOLD_SECONDS * 1000, ease: "Sine.easeIn" });
    });

    this.showModal({
      title: "They Come at Dawn",
      lines: [
        "Before sunrise, soldiers and police march on the stockade.",
        "Stand firm with your fellow diggers \u2014 tap \u201cStand firm!\u201d to keep your courage up.",
      ],
      button: "Stand firm together",
      onClick: () => this.beginHoldTimer(),
    });
  }

  private beginHoldTimer(): void {
    this.holdActive = true;
    this.holdTimeLeft = HOLD_SECONDS;
    this.courage = 100;
    this.holdButton = makeButton(this, GAME_WIDTH / 2, 650, "Stand firm!", () => {
      this.courage = Math.min(100, this.courage + 14);
    }, { width: 360, bg: HEX.bad });
    this.holdButton!.setDepth(120);
  }

  update(_time: number, deltaMs: number): void {
    if (this.phase !== "hold" || !this.holdActive) return;
    const dt = deltaMs / 1000;
    this.holdTimeLeft -= dt;
    this.courage = Math.max(8, this.courage - 11 * dt); // gentle decay; never reaches zero
    this.setMeter("Courage", Math.round(this.courage), 100);

    if (this.holdTimeLeft <= 0) {
      this.holdActive = false;
      this.holdButton?.destroy();
      this.finishHold();
    }
  }

  private finishHold(): void {
    this.showModal({
      title: "The Stockade Falls \u2014 but the Cause Rises",
      lines: [
        "The fight is brief. The stockade is overrun in about twenty minutes, and many diggers are taken.",
        "But news of Eureka sweeps the colony. Ordinary people agree: the diggers were treated unjustly.",
        "Change is coming.",
      ],
      button: "See what changed",
      onClick: () => {
        this.fact(); // a closing "did you know"
      },
    });
  }

  private fact(): void {
    const f = randomEurekaFact();
    this.showModal({
      title: f.title,
      lines: [f.text, FACT_SOURCE],
      button: "Continue",
      onClick: () => {
        this.phase = "done";
        this.scene.start("Ending");
      },
    });
  }

  // --- Modal ---------------------------------------------------------------

  private showModal(opts: { title: string; lines: string[]; button: string; onClick: () => void }): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const layer = this.add.container(0, 0).setDepth(2000);

    const dim = this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.6);
    dim.setInteractive();
    const panel = parchmentPanel(this, cx, cy, 780, 380);
    const title = heading(this, cx, cy - 130, opts.title, 30, COLORS.bad);
    const body = bodyText(this, cx, cy - 95, opts.lines.join("\n"), 680, 23).setOrigin(0.5, 0);

    const btn = makeButton(this, cx, cy + 145, opts.button, () => {
      layer.destroy();
      opts.onClick();
    }, { width: 420, icon: ICON.forward, iconRight: true });

    layer.add([dim, panel, title, body, btn]);
  }
}
