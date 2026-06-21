// Home Camp shop: pan upgrades and a rest/food bonus.
// Gold found at the creek is the currency.

export interface PanTier {
  tier: number;
  name: string;
  cost: number;
  /** Eraser brush radius — bigger washes dirt faster. */
  brushRadius: number;
  /** Water supply — how much swirling you can do before it runs low. */
  water: number;
  description: string;
}

export const PAN_TIERS: PanTier[] = [
  {
    tier: 0,
    name: "Battered Tin Dish",
    cost: 0,
    brushRadius: 34,
    water: 150,
    description: "A dented tin dish. It does the job, barely.",
  },
  {
    tier: 1,
    name: "Proper Miner's Pan",
    cost: 8,
    brushRadius: 44,
    water: 200,
    description: "A wide iron pan. Washes dirt faster and holds more water.",
  },
  {
    tier: 2,
    name: "Wash Cradle",
    cost: 20,
    brushRadius: 56,
    water: 260,
    description: "A rocking cradle that sifts far more gravel each turn.",
  },
];

export interface FoodItem {
  id: string;
  name: string;
  cost: number;
  description: string;
  /** Extra water/steadiness applied to the NEXT pan only. */
  bonusWater: number;
}

export const FOOD: FoodItem = {
  id: "damper-tea",
  name: "Damper & Billy Tea",
  cost: 3,
  description: "A warm meal steadies your hands for your next pan.",
  bonusWater: 50,
};

export function getPanTier(tier: number): PanTier {
  return PAN_TIERS[Math.min(tier, PAN_TIERS.length - 1)];
}
