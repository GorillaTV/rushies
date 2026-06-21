// Reusable UI helpers: parchment panels, big touch-friendly buttons, headings.

import Phaser from "phaser";
import { COLORS, FONT, HEX } from "../data/constants";

export interface ButtonOptions {
  width?: number;
  height?: number;
  fontSize?: number;
  bg?: number;
  bgHover?: number;
  textColor?: string;
  disabled?: boolean;
  /** Grey "cancel/back" styling. Overridden by an explicit `bg`. */
  cancel?: boolean;
  /** Optional leading glyph (or trailing if `iconRight`). Use ICON.* glyphs. */
  icon?: string;
  /** Place the icon after the label instead of before it. */
  iconRight?: boolean;
}

/** A large, touch-friendly button as a Container. */
export function makeButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  onClick: () => void,
  opts: ButtonOptions = {},
): Phaser.GameObjects.Container {
  const width = opts.width ?? 280;
  const height = opts.height ?? 72;
  const cancel = opts.cancel ?? false;
  const bg = opts.bg ?? (cancel ? HEX.stone : HEX.panelBorder);
  const bgHover = opts.bgHover ?? (cancel ? HEX.stoneHover : 0x95713f);
  const fontSize = opts.fontSize ?? 26;

  const display = opts.icon
    ? opts.iconRight
      ? `${label}   ${opts.icon}`
      : `${opts.icon}   ${label}`
    : label;

  const container = scene.add.container(x, y);

  const shadow = scene.add.rectangle(3, 5, width, height, 0x000000, 0.25).setOrigin(0.5);
  const rect = scene.add
    .rectangle(0, 0, width, height, bg)
    .setStrokeStyle(3, HEX.ink, 0.6)
    .setOrigin(0.5);
  const text = scene.add
    .text(0, 0, display, {
      fontFamily: FONT,
      fontSize: `${fontSize}px`,
      color: COLORS.white,
      align: "center",
    })
    .setOrigin(0.5);

  container.add([shadow, rect, text]);
  container.setSize(width, height);

  const disabled = opts.disabled ?? false;
  if (disabled) {
    container.setAlpha(0.45);
  } else {
    // A single invisible zone on top is the whole button's hit target. This is more
    // reliable than making the container interactive, because the Text child can
    // otherwise sit "on top" and cause inconsistent hit-testing over the label.
    const hit = scene.add
      .zone(0, 0, width, height)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    container.add(hit);

    hit.on("pointerover", () => rect.setFillStyle(bgHover));
    hit.on("pointerout", () => {
      rect.setFillStyle(bg);
      container.setScale(1);
    });
    hit.on("pointerdown", () => container.setScale(0.96));
    hit.on("pointerup", () => {
      container.setScale(1);
      onClick();
    });
  }

  return container;
}

/** A parchment-coloured rounded panel with a dark border. */
export function parchmentPanel(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: number = HEX.panel,
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.25);
  g.fillRoundedRect(x - width / 2 + 4, y - height / 2 + 6, width, height, 16);
  g.fillStyle(fill, 0.97);
  g.fillRoundedRect(x - width / 2, y - height / 2, width, height, 16);
  g.lineStyle(4, HEX.panelBorder, 1);
  g.strokeRoundedRect(x - width / 2, y - height / 2, width, height, 16);
  return g;
}

/** Heading text in the game's serif style. */
export function heading(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  size = 40,
  color: string = COLORS.ink,
): Phaser.GameObjects.Text {
  return scene.add
    .text(x, y, text, {
      fontFamily: FONT,
      fontSize: `${size}px`,
      color,
      align: "center",
      fontStyle: "bold",
    })
    .setOrigin(0.5);
}

/** Body / paragraph text with word wrap. */
export function bodyText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  wrapWidth: number,
  size = 22,
  color: string = COLORS.ink,
): Phaser.GameObjects.Text {
  return scene.add
    .text(x, y, text, {
      fontFamily: FONT,
      fontSize: `${size}px`,
      color,
      align: "center",
      wordWrap: { width: wrapWidth },
      lineSpacing: 6,
    })
    .setOrigin(0.5);
}
