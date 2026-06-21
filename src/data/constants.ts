// Shared constants and theme for Gold Rush: A Digger's Tale

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const TOTAL_TURNS = 3;

// Parchment / goldfields palette (warm, readable, colour-blind friendly cues use shape + glow)
export const COLORS = {
  ink: "#2a1c10",
  inkSoft: "#4a3a22",
  parchment: "#e8d7b0",
  parchmentDark: "#c9b285",
  panel: "#f1e3c2",
  panelBorder: "#7a5a32",
  gold: "#e0b32a",
  goldBright: "#ffd84d",
  water: "#5a7d86",
  dirt: "#6f5436",
  dirtDark: "#503c25",
  good: "#3f7d3f",
  bad: "#a63a2a",
  white: "#fff7e6",
} as const;

// Numeric versions for Phaser tints / graphics fills
export const HEX = {
  ink: 0x2a1c10,
  parchment: 0xe8d7b0,
  parchmentDark: 0xc9b285,
  panel: 0xf1e3c2,
  panelBorder: 0x7a5a32,
  gold: 0xe0b32a,
  goldBright: 0xffd84d,
  water: 0x5a7d86,
  dirt: 0x6f5436,
  dirtDark: 0x503c25,
  good: 0x3f7d3f,
  bad: 0xa63a2a,
  white: 0xfff7e6,
  shadow: 0x000000,
  // Neutral "stone" grey for cancel / back / secondary buttons.
  stone: 0x6f6a60,
  stoneHover: 0x857f73,
} as const;

export const FONT = '"IM Fell English SC", "Georgia", "Times New Roman", serif';

// Plain-text (non-emoji) glyphs for button iconography. These render in the
// serif fallback fonts on every platform, so they never show as "tofu" boxes.
export const ICON = {
  forward: "\u2192", // → primary / proceed / confirm
  back: "\u2190", // ← cancel / back
} as const;
