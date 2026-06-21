// Panning spots on the Map of Ballarat.
// Positions are fractions (0..1) of the map image, converted to screen
// coordinates in MapScene based on where the map is drawn.

export interface Spot {
  id: string;
  name: string;
  /** Fractional position on the map image (0..1). */
  fx: number;
  fy: number;
  /** 0..1 — how much gold this spot tends to hold. Drives speck count & value. */
  richness: number;
  /** Flavour hint shown to the player instead of exact numbers. */
  hint: string;
}

export const HOME_CAMP = {
  id: "camp",
  name: "Home Camp",
  fx: 0.37,
  fy: 0.67,
  hint: "Rest, buy gear, and gather your thoughts.",
};

/** Chapter 2 destination: the deep-lead mining claim and its shaft. */
export const MINE_SHAFT = {
  id: "mine",
  name: "Mining Shaft",
  fx: 0.62,
  fy: 0.3,
  hint: "The creek gold is gone. Sink a deep shaft here and chase the buried lead \u2014 if you can keep your licence paid.",
};

export const SPOTS: Spot[] = [
  {
    id: "misty-falls",
    name: "Misty Falls",
    fx: 0.27,
    fy: 0.2,
    richness: 0.85,
    hint: "Old hands whisper the gravel below the falls runs thick with gold.",
  },
  {
    id: "quartz-gully",
    name: "Quartz Gully",
    fx: 0.58,
    fy: 0.54,
    richness: 0.7,
    hint: "Bright quartz pebbles glint in the shallows. A promising sign.",
  },
  {
    id: "eaglehawk-reach",
    name: "Eaglehawk Reach",
    fx: 0.8,
    fy: 0.4,
    richness: 0.5,
    hint: "A steady stretch of river. Plenty have panned here before you.",
  },
  {
    id: "stony-rises",
    name: "Stony Rises Creek",
    fx: 0.08,
    fy: 0.62,
    richness: 0.4,
    hint: "Cold, rocky and hard to reach. The gold may be shy.",
  },
  {
    id: "bullock-bend",
    name: "Bullock Bend",
    fx: 0.48,
    fy: 0.83,
    richness: 0.3,
    hint: "Muddy and well-trodden. Slim pickings, but close to camp.",
  },
];

export function getSpot(id: string): Spot | undefined {
  return SPOTS.find((s) => s.id === id);
}

/**
 * Optional bespoke artwork for a panning spot. When present, the Pan scene shows
 * a full riverbank engraving with the digger standing on the bank, swirling over
 * the river region. Spots without art fall back to the classic round pan.
 */
export interface PanArt {
  /** Loaded texture key for the background engraving. */
  bg: string;
  /** Elliptical river region (screen coords) the player swirls within. */
  river: { cx: number; cy: number; rx: number; ry: number };
  /** Where the player's digger stands on the bank. */
  digger: { x: number; y: number; scale: number };
}

export const SPOT_ART: Record<string, PanArt> = {
  "misty-falls": {
    bg: "creek_misty_falls",
    river: { cx: 700, cy: 560, rx: 185, ry: 80 },
    digger: { x: 380, y: 600, scale: 2.2 },
  },
  "eaglehawk-reach": {
    bg: "creek_eaglehawk",
    river: { cx: 700, cy: 590, rx: 175, ry: 78 },
    digger: { x: 360, y: 612, scale: 2.2 },
  },
  "quartz-gully": {
    bg: "creek_quartz",
    river: { cx: 680, cy: 585, rx: 165, ry: 76 },
    digger: { x: 390, y: 614, scale: 2.2 },
  },
  "stony-rises": {
    bg: "creek_stony",
    river: { cx: 660, cy: 600, rx: 150, ry: 70 },
    digger: { x: 360, y: 620, scale: 2.2 },
  },
  "bullock-bend": {
    bg: "creek_bullock",
    river: { cx: 600, cy: 608, rx: 160, ry: 72 },
    digger: { x: 360, y: 624, scale: 2.2 },
  },
};

export function getSpotArt(id: string): PanArt | undefined {
  return SPOT_ART[id];
}
