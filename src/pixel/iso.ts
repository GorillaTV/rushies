// Isometric helpers: project tile coordinates to screen and back, depth sorting,
// and a generator for flat diamond ground tiles.

import Phaser from "phaser";

export const TILE_W = 64;
export const TILE_H = 32;

export interface Point {
  x: number;
  y: number;
}

/** Tile (tx,ty) → screen position of the tile's centre, given a screen origin. */
export function tileToScreen(tx: number, ty: number, originX = 0, originY = 0): Point {
  return {
    x: originX + (tx - ty) * (TILE_W / 2),
    y: originY + (tx + ty) * (TILE_H / 2),
  };
}

/** Screen position → the tile it falls on (floored to integers). */
export function screenToTile(sx: number, sy: number, originX = 0, originY = 0): { tx: number; ty: number } {
  const dx = sx - originX;
  const dy = sy - originY;
  const tx = (dy / (TILE_H / 2) + dx / (TILE_W / 2)) / 2;
  const ty = (dy / (TILE_H / 2) - dx / (TILE_W / 2)) / 2;
  return { tx: Math.floor(tx), ty: Math.floor(ty) };
}

/** Painter's-algorithm depth key for a tile. */
export function isoDepth(tx: number, ty: number): number {
  return tx + ty;
}

/**
 * Generate a flat isometric diamond tile texture with a top face and a small
 * darker bottom edge so a grid of them reads as ground.
 */
export function makeDiamondTile(
  scene: Phaser.Scene,
  key: string,
  faceColor: number,
  edgeColor: number,
): void {
  if (scene.textures.exists(key)) return;

  const w = TILE_W;
  const h = TILE_H + 6; // a little extra for the thin side edge
  const g = scene.make.graphics({ x: 0, y: 0 }, false);

  const top = { x: w / 2, y: 0 };
  const right = { x: w, y: TILE_H / 2 };
  const bottom = { x: w / 2, y: TILE_H };
  const left = { x: 0, y: TILE_H / 2 };

  // Side edge (gives a hint of thickness).
  g.fillStyle(edgeColor, 1);
  g.fillPoints(
    [left, bottom, { x: bottom.x, y: bottom.y + 6 }, { x: left.x, y: left.y + 6 }],
    true,
  );
  g.fillPoints(
    [bottom, right, { x: right.x, y: right.y + 6 }, { x: bottom.x, y: bottom.y + 6 }],
    true,
  );

  // Top face.
  g.fillStyle(faceColor, 1);
  g.fillPoints([top, right, bottom, left], true);

  g.generateTexture(key, w, h);
  g.destroy();
}
