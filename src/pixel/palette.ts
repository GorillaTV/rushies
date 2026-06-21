// Shared limited "goldfields" palette for code-generated pixel art.
// Each single character maps to a colour used by pixel-sprite strings.
// ' ' and '.' are transparent.

export const TRANSPARENT = -1;

export const SPRITE_PALETTE: Record<string, number> = {
  " ": TRANSPARENT,
  ".": TRANSPARENT,

  // Outlines / darks
  K: 0x20160d,
  k: 0x3a2817,

  // Skin
  S: 0xe7b48a,
  s: 0xc78d68,

  // Blue shirt
  B: 0x3f6aa5,
  b: 0x2c4d7a,

  // Red shirt / coat
  R: 0xb0432f,
  r: 0x7e2c20,

  // Trousers brown
  T: 0x6b4a2a,
  t: 0x4a3018,

  // Hat / leather
  H: 0x8a5a2b,
  h: 0x5f3c1b,

  // Boots / black
  O: 0x2a1c10,

  // Gold
  G: 0xf2c537,
  g: 0xc9962a,
  W: 0xfff3b0,

  // Bone / paper / white
  "1": 0xf3e8cf,

  // Metal
  M: 0x9aa3ab,
  m: 0x6b7178,

  // Greens
  E: 0x4f8f3f,
  e: 0x356128,

  // Water
  A: 0x4f8aa0,
  a: 0x37687a,

  // Dirt layers (topsoil / clay / gravel / quartz wash)
  D: 0x6f5436,
  d: 0x503c25,
  C: 0xa9784a,
  c: 0x855b34,
  V: 0x8c8170,
  v: 0x6a6052,
  Q: 0xd9d2c4,
  q: 0xb0a894,

  // Timber
  L: 0x9a6b35,
  l: 0x6f4a22,

  // Flag / trooper navy
  F: 0x2b4f8e,
  N: 0x223a5e,
  n: 0x152743,
};
