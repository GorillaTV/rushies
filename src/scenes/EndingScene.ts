import Phaser from "phaser";
import { GAME_WIDTH, GAME_HEIGHT, HEX, COLORS, FONT, ICON } from "../data/constants";
import { GameState } from "../systems/GameState";
import { makeButton, parchmentPanel, heading, bodyText } from "../systems/ui";
import { registerCh2Sprites } from "../pixel/sprites";

/** The ending cutscene: a handshake and the reforms that replaced the licence. */
export class EndingScene extends Phaser.Scene {
  constructor() {
    super("Ending");
  }

  create(): void {
    GameState.completeGame();
    registerCh2Sprites(this);

    this.buildBackdrop();

    heading(this, GAME_WIDTH / 2, 70, "1855 \u2014 A Fairer Deal", 40, COLORS.goldBright).setDepth(10);
    this.add
      .text(GAME_WIDTH / 2, 116, "After Eureka, the government listened.", {
        fontFamily: FONT,
        fontSize: "22px",
        color: COLORS.white,
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.buildSignpost();
    this.buildFigures();

    // Choreograph the cutscene.
    this.time.delayedCall(700, () => this.figuresApproach());
    this.time.delayedCall(2000, () => this.shakeHands());
    this.time.delayedCall(2600, () => this.swapSign());
    this.time.delayedCall(4400, () => this.showCaption());
  }

  // --- Backdrop ------------------------------------------------------------

  private buildBackdrop(): void {
    const g = this.add.graphics().setDepth(-20);
    const bands = [0xf3d9a2, 0xeccb8c, 0xe2b873, 0xcf9d5a, 0x9c7a45];
    const bandH = GAME_HEIGHT / bands.length;
    for (let i = 0; i < bands.length; i++) {
      g.fillStyle(bands[i], 1);
      g.fillRect(0, i * bandH, GAME_WIDTH, bandH + 1);
    }
    // Soft sun.
    this.add.circle(GAME_WIDTH / 2, 250, 120, 0xfff0c0, 0.5).setDepth(-19);

    // Ground.
    const ground = this.add.graphics().setDepth(-15);
    ground.fillStyle(0x6e5836, 1);
    ground.fillRect(0, 560, GAME_WIDTH, GAME_HEIGHT - 560);
  }

  // --- Signpost ------------------------------------------------------------

  private oldSign!: Phaser.GameObjects.Container;
  private newSign!: Phaser.GameObjects.Container;

  private buildSignpost(): void {
    const x = GAME_WIDTH / 2;
    const postTop = 250;

    const post = this.add.graphics().setDepth(2);
    post.fillStyle(0x6f4a22, 1);
    post.fillRect(x - 6, postTop, 12, 320);

    // Old sign: the hated licence.
    this.oldSign = this.add.container(x, postTop + 10).setDepth(3);
    const oldBoard = this.add.rectangle(0, 0, 360, 110, 0x8a5a2b).setStrokeStyle(4, 0x4a3018);
    const oldText = this.add
      .text(0, -10, "MINER'S LICENCE", { fontFamily: FONT, fontSize: "26px", color: COLORS.white, fontStyle: "bold" })
      .setOrigin(0.5);
    const oldSub = this.add
      .text(0, 24, "30 shillings a month \u2014 no vote", { fontFamily: FONT, fontSize: "18px", color: "#f0dcc0" })
      .setOrigin(0.5);
    const strike = this.add.rectangle(0, 0, 360, 8, 0xa61f1f).setRotation(-0.08).setAlpha(0);
    this.oldSign.add([oldBoard, oldText, oldSub, strike]);
    this.oldStrike = strike;

    // New sign: the Miner's Right (hidden above, drops in later).
    this.newSign = this.add.container(x, postTop - 180).setDepth(3).setAlpha(0);
    const newBoard = this.add.rectangle(0, 0, 380, 120, 0x3f7d3f).setStrokeStyle(4, 0x244a24);
    const newTitle = this.add
      .text(0, -28, "MINER'S RIGHT", { fontFamily: FONT, fontSize: "28px", color: COLORS.goldBright, fontStyle: "bold" })
      .setOrigin(0.5);
    const newSub = this.add
      .text(0, 8, "\u00a31 a year", { fontFamily: FONT, fontSize: "20px", color: COLORS.white })
      .setOrigin(0.5);
    const newVote = this.add
      .text(0, 36, "+ THE RIGHT TO VOTE", { fontFamily: FONT, fontSize: "20px", color: COLORS.goldBright, fontStyle: "bold" })
      .setOrigin(0.5);
    this.newSign.add([newBoard, newTitle, newSub, newVote]);
  }

  private oldStrike!: Phaser.GameObjects.Rectangle;

  private swapSign(): void {
    // Strike out the old sign, drop it away, raise the new one.
    this.tweens.add({ targets: this.oldStrike, alpha: 1, duration: 300 });
    this.time.delayedCall(450, () => {
      this.tweens.add({
        targets: this.oldSign,
        y: this.oldSign.y + 420,
        alpha: 0,
        angle: 8,
        duration: 700,
        ease: "Back.easeIn",
      });
      this.tweens.add({
        targets: this.newSign,
        y: 260,
        alpha: 1,
        duration: 800,
        delay: 300,
        ease: "Bounce.easeOut",
      });
    });
  }

  // --- Figures & handshake -------------------------------------------------

  private digger!: Phaser.GameObjects.Image;
  private official!: Phaser.GameObjects.Image;

  private buildFigures(): void {
    const groundY = 600;
    // Hero digger (painterly art), entering from the left.
    const dScale = 230 / 1548;
    this.digger = this.add
      .image(180, groundY, "digger")
      .setOrigin(0.5, 1)
      .setScale(dScale)
      .setDepth(20)
      .setFlipX(true); // face toward the centre
    // Government official (pixel sprite), entering from the right. Scaled to
    // roughly match the hero's height so the handshake reads as equals.
    this.official = this.add
      .image(GAME_WIDTH + 120, groundY, "px_official")
      .setOrigin(0.5, 1)
      .setScale(3.3)
      .setDepth(20);
  }

  private figuresApproach(): void {
    this.tweens.add({ targets: this.digger, x: GAME_WIDTH / 2 - 215, duration: 1100, ease: "Sine.easeOut" });
    this.tweens.add({ targets: this.official, x: GAME_WIDTH / 2 + 215, duration: 1100, ease: "Sine.easeOut" });
  }

  private shakeHands(): void {
    const midX = GAME_WIDTH / 2;
    const handY = 470;
    // A little up-and-down handshake bob on both figures.
    this.tweens.add({ targets: [this.digger, this.official], y: 600 - 6, duration: 180, yoyo: true, repeat: 3 });

    // Sparkle of goodwill at the join.
    for (let i = 0; i < 10; i++) {
      const s = this.add.star(midX, handY, 4, 3, 7, 0xffe08a).setDepth(30);
      this.tweens.add({
        targets: s,
        x: midX + Phaser.Math.Between(-60, 60),
        y: handY - Phaser.Math.Between(10, 70),
        alpha: 0,
        duration: 900,
        delay: i * 40,
        onComplete: () => s.destroy(),
      });
    }
    this.add
      .text(midX, 430, "\u2014 a fair agreement \u2014", { fontFamily: FONT, fontSize: "22px", color: COLORS.ink })
      .setOrigin(0.5)
      .setDepth(31);
  }

  // --- Caption & buttons ---------------------------------------------------

  private showCaption(): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    const dim = this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0).setDepth(40);
    this.tweens.add({ targets: dim, fillAlpha: 0.45, duration: 600 });

    const panel = parchmentPanel(this, cx, cy, 940, 440).setDepth(41).setAlpha(0);
    const title = heading(this, cx, cy - 160, "The End", 46, COLORS.bad).setDepth(42).setAlpha(0);
    const text = bodyText(
      this,
      cx,
      cy - 30,
      "The hated licence was abolished. The cheap Miner's Right gave diggers the vote, and Peter Lalor \u2014 once a hunted rebel \u2014 was elected to parliament.\n\nThe Eureka Stockade became a foundation stone of Australian democracy.",
      840,
      24,
      COLORS.ink,
    ).setDepth(42).setAlpha(0);

    this.tweens.add({ targets: [panel, title, text], alpha: 1, duration: 700 });

    this.time.delayedCall(800, () => {
      makeButton(this, cx + 200, cy + 150, "Roll the credits", () => {
        this.scene.start("Credits");
      }, { width: 320, bg: HEX.good, icon: ICON.forward, iconRight: true }).setDepth(43);
      makeButton(this, cx - 200, cy + 150, "Back to Title", () => this.scene.start("Menu"), {
        width: 320,
        cancel: true,
        icon: ICON.back,
      }).setDepth(43);
    });
  }
}
