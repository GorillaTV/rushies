import Phaser from "phaser";
import { GAME_WIDTH, GAME_HEIGHT, HEX, COLORS, FONT, ICON } from "../data/constants";
import { GameState } from "../systems/GameState";
import { makeButton, parchmentPanel, heading, bodyText } from "../systems/ui";
import { registerCh2Sprites } from "../pixel/sprites";
import { randomMiningFact, FACT_SOURCE } from "../data/facts";

const LICENCE_COST = 30; // shillings per month
const LICENCE_DECAY = 10; // licence days lost per game day
const DIG_ENERGY = 8;
const DEPTH_PER_DIG = 2; // feet
const END_DAY = 5;
const FINE = 100; // on-the-spot fine for digging without a licence (more than the 30s licence)

interface Layer {
  name: string;
  color: number;
  findChance: number;
  min: number;
  max: number;
}

function layerAt(depth: number): Layer {
  if (depth < 12) return { name: "Topsoil", color: 0x6f5436, findChance: 0.1, min: 1, max: 2 };
  if (depth < 26) return { name: "Clay", color: 0xa9784a, findChance: 0.2, min: 2, max: 4 };
  if (depth < 42) return { name: "Gravel", color: 0x8c8170, findChance: 0.35, min: 3, max: 7 };
  return { name: "Wash dirt (the lead!)", color: 0xd9d2c4, findChance: 0.55, min: 6, max: 14 };
}

/** Chapter 2 — The Deep Lead. Dig a shaft under the pressure of the Miner's Licence. */
export class Chapter2Scene extends Phaser.Scene {
  private digger!: Phaser.GameObjects.Image;
  private official?: Phaser.GameObjects.Image;
  private busy = false;
  private modal?: Phaser.GameObjects.Container;
  private goldToday = 0;
  private struckLead = false;

  // HUD references
  private dayText!: Phaser.GameObjects.Text;
  private moneyText!: Phaser.GameObjects.Text;
  private licenceText!: Phaser.GameObjects.Text;
  private depthText!: Phaser.GameObjects.Text;
  private energyBar!: Phaser.GameObjects.Rectangle;
  private layerText!: Phaser.GameObjects.Text;
  private shaftMarker!: Phaser.GameObjects.Image;

  // Shaft viz geometry
  private shaftTop = 170;
  private shaftBottom = 560;
  private shaftWindowFt = 60;

  constructor() {
    super("Chapter2");
  }

  create(): void {
    if (!GameState.ch2Started) GameState.startChapter2();
    this.busy = false;
    this.goldToday = 0;
    this.struckLead = GameState.shaftDepth >= this.shaftWindowFt;

    registerCh2Sprites(this);

    this.buildBackground();
    this.buildDigger();
    this.buildShaftPanel();
    this.buildHud();
    this.buildActions();

    this.startDay(true);
  }

  // --- Scenery -------------------------------------------------------------

  private buildBackground(): void {
    // The mining-shaft engraving fills the screen behind the HUD and shaft
    // panel. Anchor it just below the top HUD bar so the engraving's own
    // "Mining Shaft" title is never hidden behind it.
    const HUD_H = 56;
    const bg = this.add.image(GAME_WIDTH / 2, HUD_H, "mine_shaft").setOrigin(0.5, 0).setDepth(-10);
    const s = Math.max(GAME_WIDTH / bg.width, GAME_HEIGHT / bg.height);
    bg.setScale(s);
  }

  private buildDigger(): void {
    // The player's hero stands in the foreground of the claim.
    const dScale = 230 / 1548;
    this.digger = this.add.image(320, 650, "digger").setOrigin(0.5, 1).setScale(dScale);
    this.digger.setDepth(50);
  }

  private buildShaftPanel(): void {
    parchmentPanel(this, 1000, 365, 460, 520);
    heading(this, 1000, 130, "The Shaft", 26, COLORS.ink);

    const x = 1000;
    const halfW = 70;
    const bands: { to: number; color: number; label: string }[] = [
      { to: 12, color: 0x6f5436, label: "Topsoil" },
      { to: 26, color: 0xa9784a, label: "Clay" },
      { to: 42, color: 0x8c8170, label: "Gravel" },
      { to: this.shaftWindowFt, color: 0xd9d2c4, label: "Wash dirt" },
    ];

    const g = this.add.graphics();
    let prevFt = 0;
    for (const b of bands) {
      const y0 = this.ftToY(prevFt);
      const y1 = this.ftToY(b.to);
      g.fillStyle(b.color, 1);
      g.fillRect(x - halfW, y0, halfW * 2, y1 - y0);
      this.add
        .text(x + halfW + 10, (y0 + y1) / 2, b.label, {
          fontFamily: FONT,
          fontSize: "16px",
          color: COLORS.ink,
        })
        .setOrigin(0, 0.5);
      prevFt = b.to;
    }
    g.lineStyle(3, HEX.ink, 0.6);
    g.strokeRect(x - halfW, this.shaftTop, halfW * 2, this.shaftBottom - this.shaftTop);

    this.shaftMarker = this.add.image(x, this.ftToY(0), "digger").setOrigin(0.5, 0.5).setScale(34 / 1548);

    this.depthText = this.add
      .text(1000, 583, "Depth: 0 ft", { fontFamily: FONT, fontSize: "22px", color: COLORS.ink, fontStyle: "bold" })
      .setOrigin(0.5);
    this.layerText = this.add
      .text(1000, 610, "Layer: Topsoil", { fontFamily: FONT, fontSize: "18px", color: COLORS.inkSoft })
      .setOrigin(0.5);

    this.refreshShaft();
  }

  private ftToY(ft: number): number {
    const frac = Math.min(1, ft / this.shaftWindowFt);
    return this.shaftTop + frac * (this.shaftBottom - this.shaftTop);
  }

  private refreshShaft(): void {
    const d = GameState.shaftDepth;
    this.shaftMarker.y = this.ftToY(d);
    this.depthText.setText(`Depth: ${d} ft`);
    this.layerText.setText(`Layer: ${layerAt(d).name}`);
  }

  // --- HUD -----------------------------------------------------------------

  private buildHud(): void {
    const g = this.add.graphics();
    g.fillStyle(0x2a1c10, 0.85);
    g.fillRect(0, 0, GAME_WIDTH, 56);
    g.setDepth(200);

    const style = { fontFamily: FONT, fontSize: "22px", color: COLORS.white };
    this.dayText = this.add.text(24, 16, "", style).setDepth(201);
    this.moneyText = this.add.text(250, 16, "", style).setDepth(201);
    this.licenceText = this.add.text(560, 16, "", style).setDepth(201);

    this.add.text(940, 16, "Energy", style).setDepth(201);
    this.add.rectangle(1040, 28, 204, 22, 0x000000, 0.5).setOrigin(0, 0.5).setDepth(201);
    this.energyBar = this.add.rectangle(1042, 28, 200, 18, HEX.good).setOrigin(0, 0.5).setDepth(202);

    this.refreshHud();
  }

  private refreshHud(): void {
    this.dayText.setText(`Day ${GameState.day} of ${END_DAY}`);
    this.moneyText.setText(`Money: ${GameState.money} shillings`);
    const days = Math.max(0, GameState.licenceDays);
    const valid = days > 0;
    this.licenceText.setText(`Licence: ${valid ? days + " days left" : "EXPIRED"}`);
    this.licenceText.setColor(valid ? COLORS.white : COLORS.goldBright);
    const frac = Phaser.Math.Clamp(GameState.energy / GameState.maxEnergy, 0, 1);
    this.energyBar.width = 200 * frac;
    this.energyBar.setFillStyle(frac > 0.3 ? HEX.good : HEX.bad);
  }

  // --- Actions -------------------------------------------------------------

  private buildActions(): void {
    const y = GAME_HEIGHT - 50;
    makeButton(this, 200, y, "Dig", () => this.dig(), { width: 240 });
    makeButton(this, 470, y, "Pay Licence (30s)", () => this.payLicence(), { width: 270, bg: 0x95713f });
    makeButton(this, 740, y, "End Day / Rest", () => this.endDay(), { width: 240, bg: 0x6f4a22 });
    makeButton(this, 980, y, "Did you know?", () => this.showFact(), { width: 230, bg: 0x4a5f28 });
  }

  private dig(): void {
    if (this.busy || this.modal) return;
    if (GameState.energy < DIG_ENERGY) {
      this.toast(this.digger.x, this.digger.y - 80, "Too tired — rest!", COLORS.bad);
      return;
    }

    const atBottom = GameState.shaftDepth >= this.shaftWindowFt;

    this.busy = true;
    GameState.energy -= DIG_ENERGY;
    // Deepen the shaft until we reach the lead; after that, keep washing the
    // rich pay dirt at the bottom (the gutter) without digging past the chart.
    if (!atBottom) {
      GameState.shaftDepth = Math.min(this.shaftWindowFt, GameState.shaftDepth + DEPTH_PER_DIG);
    }

    this.tweens.add({ targets: this.digger, y: this.digger.y + 6, duration: 80, yoyo: true });
    this.spawnDust(this.digger.x - 30, this.digger.y - 10);
    this.cameras.main.shake(90, 0.003);

    const layer = layerAt(GameState.shaftDepth);
    if (Math.random() < layer.findChance) {
      const value = Phaser.Math.Between(layer.min, layer.max);
      GameState.money += value;
      this.goldToday += value;
      this.popNugget(value);
    }

    // Celebrate the first time the shaft reaches the lead.
    if (!this.struckLead && GameState.shaftDepth >= this.shaftWindowFt) {
      this.struckLead = true;
      this.toast(this.digger.x, this.digger.y - 80, "You've struck the lead! Wash the pay dirt for gold.", COLORS.goldBright);
    }

    GameState.persist();
    this.refreshHud();
    this.refreshShaft();

    this.time.delayedCall(170, () => {
      this.busy = false;
      if (GameState.energy < DIG_ENERGY) {
        this.toast(this.digger.x, this.digger.y - 80, "Out of energy", COLORS.inkSoft);
      }
    });
  }

  private payLicence(): void {
    if (this.busy || this.modal) return;
    if (GameState.licenceDays > 20) {
      this.toast(470, GAME_HEIGHT - 110, "Licence still valid", COLORS.inkSoft);
      return;
    }
    if (GameState.money < LICENCE_COST) {
      this.toast(470, GAME_HEIGHT - 110, "Not enough money!", COLORS.bad);
      return;
    }
    GameState.money -= LICENCE_COST;
    GameState.licenceDays = 30;
    GameState.persist();
    this.refreshHud();
    this.toast(470, GAME_HEIGHT - 110, "Licence renewed", COLORS.good);
  }

  private endDay(): void {
    if (this.busy || this.modal) return;
    this.showModal({
      title: `End of Day ${GameState.day}`,
      lines: [
        `You dug to ${GameState.shaftDepth} feet.`,
        `Gold won today: ${this.goldToday} shillings.`,
        `Money: ${GameState.money} shillings.`,
        GameState.licenceDays > 0
          ? `Your licence has ${Math.max(0, GameState.licenceDays - LICENCE_DECAY)} days left tomorrow.`
          : "Your licence has lapsed — renew it before a hunt!",
      ],
      button: "Sleep & start next day",
      onClick: () => this.advanceDay(),
    });
  }

  private advanceDay(): void {
    GameState.licenceDays -= LICENCE_DECAY;
    GameState.day += 1;
    GameState.energy = GameState.maxEnergy;
    this.goldToday = 0;
    GameState.persist();

    if (GameState.day > END_DAY) {
      this.climax();
      return;
    }
    this.refreshHud();
    this.startDay(false);
  }

  // --- Day & events --------------------------------------------------------

  private startDay(first: boolean): void {
    const huntDay = GameState.day === 2 || GameState.day === 4;
    const intro = first
      ? "You stake a claim and sink a shaft, hoping to strike a deep lead of gold."
      : `Day ${GameState.day} dawns on the diggings.`;

    this.showModal({
      title: first ? "Chapter 2 — The Deep Lead" : `Day ${GameState.day}`,
      lines: [intro, "Dig deep, find gold, and keep your Miner's Licence paid."],
      button: "To work",
      onClick: () => {
        if (huntDay) this.licenceHunt();
      },
    });
  }

  private licenceHunt(): void {
    const head = { x: this.digger.x - 120, y: this.digger.y };
    this.official = this.add
      .image(head.x - 80, head.y, "px_official")
      .setOrigin(0.5, 1)
      .setDepth(this.digger.depth + 1);
    this.tweens.add({ targets: this.official, x: head.x, duration: 700, ease: "Sine.easeOut" });

    const valid = GameState.licenceDays > 0;
    this.time.delayedCall(750, () => {
      if (valid) {
        this.showModal({
          title: "Licence Hunt!",
          lines: [
            "A Gold Commissioner and a trooper stride onto your claim.",
            "\u201cShow your licence!\u201d",
            "You hold up your licence. It is valid — they move on, and you have lost some digging time.",
          ],
          button: "Back to work",
          onClick: () => this.endHunt(),
        });
      } else {
        const canPayFine = GameState.money >= FINE;
        const lines = [
          "A Gold Commissioner and a trooper stride onto your claim.",
          "\u201cShow your licence!\u201d You have none — it has lapsed.",
          canPayFine
            ? `You are fined ${FINE} shillings on the spot.`
            : "You cannot pay the fine, so you spend the day in the lockup. Today's digging is lost.",
        ];
        if (canPayFine) {
          GameState.money -= FINE;
        } else {
          GameState.money = 0;
          GameState.energy = 0;
        }
        GameState.persist();
        this.showModal({
          title: "Caught Without a Licence",
          lines,
          button: "Continue",
          onClick: () => this.endHunt(),
        });
      }
    });
  }

  private endHunt(): void {
    if (this.official) {
      const off = this.official;
      this.tweens.add({
        targets: off,
        x: off.x - 160,
        alpha: 0,
        duration: 600,
        onComplete: () => off.destroy(),
      });
      this.official = undefined;
    }
    this.refreshHud();
  }

  private climax(): void {
    this.showModal({
      title: "An Unfair Day",
      lines: [
        "A trooper drags away your neighbour James — though he paid his licence only yesterday.",
        "Diggers across the field down their tools in anger. They are tired of paying fees with no vote and no fair say.",
        "Word spreads of a great meeting on Bakery Hill...",
      ],
      button: "Continue",
      onClick: () => {
        this.showModal({
          title: "End of Chapter 2",
          lines: [
            `You carry ${GameState.money} shillings and a deep anger at an unfair system.`,
            "The diggers are gathering on Bakery Hill. It is time to stand together.",
          ],
          button: "Begin Chapter 3",
          onClick: () => {
            GameState.startChapter3();
            this.scene.start("Chapter3");
          },
        });
      },
    });
  }

  private showFact(): void {
    if (this.busy || this.modal) return;
    const f = randomMiningFact();
    this.showModal({ title: f.title, lines: [f.text, FACT_SOURCE], button: "Close", onClick: () => {} });
  }

  // --- Effects -------------------------------------------------------------

  private spawnDust(x: number, y: number): void {
    for (let i = 0; i < 5; i++) {
      const d = this.add.rectangle(x, y, 6, 6, 0x6f5436).setDepth(500);
      this.tweens.add({
        targets: d,
        x: x + Phaser.Math.Between(-40, 40),
        y: y - Phaser.Math.Between(10, 50),
        alpha: 0,
        duration: 400,
        onComplete: () => d.destroy(),
      });
    }
  }

  private popNugget(value: number): void {
    const x = this.digger.x;
    const y = this.digger.y - 60;
    const nugget = this.add.image(x, y, "px_nugget").setDepth(600);
    const label = this.add
      .text(x + 24, y, `+${value}s`, { fontFamily: FONT, fontSize: "22px", color: COLORS.goldBright, fontStyle: "bold" })
      .setOrigin(0, 0.5)
      .setDepth(600);
    this.tweens.add({
      targets: [nugget, label],
      y: y - 50,
      alpha: 0,
      duration: 900,
      ease: "Sine.easeOut",
      onComplete: () => {
        nugget.destroy();
        label.destroy();
      },
    });
  }

  private toast(x: number, y: number, msg: string, color: string): void {
    const t = this.add
      .text(x, y, msg, { fontFamily: FONT, fontSize: "20px", color, fontStyle: "bold" })
      .setOrigin(0.5)
      .setDepth(600);
    this.tweens.add({ targets: t, y: y - 40, alpha: 0, duration: 800, onComplete: () => t.destroy() });
  }

  // --- Modal ---------------------------------------------------------------

  private showModal(opts: { title: string; lines: string[]; button: string; onClick: () => void }): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const layer = this.add.container(0, 0).setDepth(1000);

    const dim = this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.55);
    dim.setInteractive(); // swallow clicks behind the modal
    const panel = parchmentPanel(this, cx, cy, 760, 380);
    const title = heading(this, cx, cy - 130, opts.title, 32, COLORS.bad);
    const body = bodyText(this, cx, cy - 95, opts.lines.join("\n"), 660, 23).setOrigin(0.5, 0);

    const btn = makeButton(this, cx, cy + 140, opts.button, () => {
      layer.destroy();
      this.modal = undefined;
      opts.onClick();
    }, { width: 360, icon: ICON.forward, iconRight: true });

    layer.add([dim, panel, title, body, btn]);
    this.modal = layer;
  }
}
