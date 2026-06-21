// Hand-authored pixel sprites for Chapter 2, registered as textures on demand.

import Phaser from "phaser";
import { makePixelTexture } from "./pixelSprite";

const DIGGER_IDLE = [
  "   HHHHHH   ",
  " HHHHHHHHHH ",
  "   sSSSSs   ",
  "   SSSSSS   ",
  "   SkSSkS   ",
  "   sSSSSs   ",
  "    kkkk    ",
  "  BBBBBBBB  ",
  " BBBBBBBBBB ",
  "SsBBBBBBBBsS",
  "  BBBBBBBB  ",
  "  TTTTTTTT  ",
  "  TTT  TTT  ",
  "  TTT  TTT  ",
  "  ttt  ttt  ",
  "  OOO  OOO  ",
  " OOOO  OOOO ",
  "            ",
];

const DIGGER_DIG = [
  "   HHHHHH   ",
  " HHHHHHHHHH ",
  "   sSSSSs   ",
  "   SSSSSS   ",
  "   SkSSkS   ",
  "   sSSSSs   ",
  "    kkkk    ",
  "  BBBBBBBB  ",
  " BBBBBBBBBB ",
  "  BBBBBBBB  ",
  " SsBBBBBBsS ",
  "  TTTTTTTT  ",
  "  TTT  TTT  ",
  "  TTT  TTT  ",
  "  ttt  ttt  ",
  "  OOO  OOO  ",
  " OOOO  OOOO ",
  "            ",
];

// Gold Commissioner / official: black top hat, red coat, white cravat.
const OFFICIAL = [
  "    OOOO    ",
  "    OOOO    ",
  "   OOOOOO   ",
  "   sSSSSs   ",
  "   SkSSkS   ",
  "   sSSSSs   ",
  "    1111    ",
  "  RRRRRRRR  ",
  " RRRRRRRRRR ",
  "SsRRRRRRRRsS",
  "  RRRRRRRR  ",
  "  RR1111RR  ",
  "  tttttttt  ",
  "  ttt  ttt  ",
  "  ttt  ttt  ",
  "  OOO  OOO  ",
  " OOOO  OOOO ",
  "            ",
];

const NUGGET = [
  "  GGGG  ",
  " GWGGGG ",
  "GGGGGGGg",
  "GGGGGGgg",
  " gGGGgg ",
  "  gggg  ",
];

/** Register all Chapter 2 character/object pixel textures (idempotent). */
export function registerCh2Sprites(scene: Phaser.Scene): void {
  makePixelTexture(scene, "px_digger_idle", DIGGER_IDLE, { px: 4 });
  makePixelTexture(scene, "px_digger_dig", DIGGER_DIG, { px: 4 });
  makePixelTexture(scene, "px_official", OFFICIAL, { px: 4 });
  makePixelTexture(scene, "px_nugget", NUGGET, { px: 4 });
}

// The Eureka Flag: navy field, white cross joining the stars of the Southern Cross.
const EUREKA_FLAG = [
  "FFFFFFFWFFFFFFF",
  "FFFFFFF1FFFFFFF",
  "FFFFFFF1FFFFFFF",
  "FFFFFFF1FFFFFFF",
  "FWFFFFF1FFFFFWF",
  "F1111111111111F",
  "FFFFFFF1FFFFFFF",
  "FFFFFFF1FFFFFFF",
  "FFFFFFF1FFFFFFF",
  "FFFFFFFWFFFFFFF",
];

// A soldier / trooper: navy shako cap and coat (the diggers' opponents at dawn).
const TROOPER = [
  "    nn    ",
  "   nnnn   ",
  "   sSSs   ",
  "   SkkS   ",
  "    11    ",
  "  NNNNNN  ",
  " NNNNNNNN ",
  "MsNNNNNNsM",
  "  NNNNNN  ",
  "  tt  tt  ",
  "  tt  tt  ",
  "  OO  OO  ",
];

/** Register Chapter 3 pixel textures (idempotent). */
export function registerCh3Sprites(scene: Phaser.Scene): void {
  makePixelTexture(scene, "px_digger_idle", DIGGER_IDLE, { px: 4 });
  makePixelTexture(scene, "px_flag", EUREKA_FLAG, { px: 5 });
  makePixelTexture(scene, "px_trooper", TROOPER, { px: 4 });
}
