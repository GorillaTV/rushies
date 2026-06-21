// Build crisp pixel-art textures from a grid of single-character palette indices.
// Each character becomes a `px`-by-`px` block so art stays chunky and "old-style".

import Phaser from "phaser";
import { SPRITE_PALETTE } from "./palette";

export interface PixelOptions {
  /** Size in screen pixels of each art pixel. Default 4. */
  px?: number;
  /** Character → colour map. Defaults to the shared sprite palette. */
  palette?: Record<string, number>;
}

/**
 * Create a texture named `key` from `rows` of palette characters.
 * No-op if the texture already exists, so it is safe to call repeatedly.
 */
export function makePixelTexture(
  scene: Phaser.Scene,
  key: string,
  rows: string[],
  opts: PixelOptions = {},
): void {
  if (scene.textures.exists(key)) return;

  const px = opts.px ?? 4;
  const palette = opts.palette ?? SPRITE_PALETTE;
  const h = rows.length;
  const w = rows.reduce((m, r) => Math.max(m, r.length), 0);

  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const color = palette[row[x]];
      if (color === undefined || color < 0) continue;
      g.fillStyle(color, 1);
      g.fillRect(x * px, y * px, px, px);
    }
  }
  g.generateTexture(key, Math.max(1, w * px), Math.max(1, h * px));
  g.destroy();
}
