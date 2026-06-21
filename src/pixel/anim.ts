// Frame-animation helper. Builds a Phaser animation from a list of individual
// texture keys (one per frame) so we can hand-author "old-style" low-frame loops.

import Phaser from "phaser";

export function makeAnim(
  scene: Phaser.Scene,
  animKey: string,
  frameKeys: string[],
  frameRate = 6,
  repeat = -1,
): void {
  if (scene.anims.exists(animKey)) return;
  scene.anims.create({
    key: animKey,
    frames: frameKeys.map((key) => ({ key })),
    frameRate,
    repeat,
  });
}
