export type AwakeningMaterial = 'same' | 'other';

export interface AwakeningStep {
  level: string;
  material: AwakeningMaterial;
  needed: number;
}

export const AWAKENING_STEPS: readonly AwakeningStep[] = [
  { level: 'Excellent', material: 'same', needed: 2 },
  { level: 'Excellent+', material: 'other', needed: 2 },
  { level: 'Epic', material: 'same', needed: 2 },
  { level: 'Epic+', material: 'other', needed: 2 },
  { level: 'Legendary', material: 'same', needed: 2 },
  { level: 'Legendary+', material: 'other', needed: 2 },
  { level: 'Mythic', material: 'same', needed: 2 },
  { level: 'Mythic+', material: 'same', needed: 2 },
  { level: 'Transcend', material: 'same', needed: 2 },
  { level: 'Transcend+', material: 'same', needed: 2 },
  { level: 'Transcend++', material: 'same', needed: 2 },
  { level: 'Immortal', material: 'same', needed: 2 },
  { level: 'Awakening Skill', material: 'same', needed: 2 },
];

export const AWAKENING_LEVELS: readonly string[] = [
  'Rare',
  ...AWAKENING_STEPS.map((step) => step.level),
];

export type EquipmentType = 'evil' | 'divine';

export interface EquipmentCost {
  label: string;
  material: string;
  weapons: readonly string[];
  bands: readonly { upTo: number; cost: number }[];
}

export const EQUIPMENT_MAX_LEVEL = 30;

export const EQUIPMENT_COSTS: Record<EquipmentType, EquipmentCost> = {
  evil: {
    label: 'Evil',
    material: 'Source of Evil',
    weapons: [
      'Abyssal Boots',
      'Armor of Destruction',
      'Baleful Axe',
      'Bell of Chaos',
      'Bow of Doom',
      "Devil's Eye",
      'Devouring Wand',
      'Evil Dreadsword',
      'Heart of Calamity',
      "Hunter's Scythe",
      'Immortal Shield',
      'Misanthropy',
      'Nether Gloves',
      'Pit Spear',
      'Turbid Orb',
      "Tyrant's Hammer",
    ],
    bands: [
      { upTo: 10, cost: 100 },
      { upTo: 12, cost: 200 },
      { upTo: 14, cost: 300 },
      { upTo: 16, cost: 400 },
      { upTo: 18, cost: 500 },
      { upTo: 20, cost: 600 },
      { upTo: 29, cost: 1000 },
      { upTo: 30, cost: 2000 },
    ],
  },
  divine: {
    label: 'Divine',
    material: 'Light of Divine',
    weapons: [
      'Angel Wings',
      'Fatal Judgement',
      'Glorious Crown',
      'Holy Prayer',
      'Luminous Beacon',
      'Miracle Dawn',
      "Oracle's Ring",
      "Prophet's Blessing",
      'Radiance Tribute',
      'Sacred Radiance Codex',
      'Templar Glory',
    ],
    bands: [
      { upTo: 4, cost: 10 },
      { upTo: 7, cost: 20 },
      { upTo: 13, cost: 25 },
      { upTo: 19, cost: 30 },
      { upTo: 25, cost: 35 },
      { upTo: 28, cost: 40 },
      { upTo: 30, cost: 50 },
    ],
  },
};
