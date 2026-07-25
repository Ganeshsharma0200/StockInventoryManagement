export const PassiveDefinitions = {
  spellbook: {
    id: 'spellbook',
    name: 'Spellbook',
    description: 'Reduces weapon cooldowns.',
    maxLevel: 5,
    modifiers: { cooldownReduction: 0.07 },
  },
  powerStone: {
    id: 'powerStone',
    name: 'Power Stone',
    description: 'Increases all weapon damage.',
    maxLevel: 5,
    modifiers: { damageBonus: 0.12 },
  },
  windBoots: {
    id: 'windBoots',
    name: 'Wind Boots',
    description: 'Increases movement speed.',
    maxLevel: 5,
    modifiers: { moveSpeedBonus: 0.08 },
  },
  magnetCharm: {
    id: 'magnetCharm',
    name: 'Magnet Charm',
    description: 'Increases Soul Fragment magnet range.',
    maxLevel: 5,
    modifiers: { magnetBonus: 0.16, pickupBonus: 0.08 },
  },
  ironHeart: {
    id: 'ironHeart',
    name: 'Iron Heart',
    description: 'Increases max HP.',
    maxLevel: 5,
    modifiers: { maxHealthBonus: 20 },
  },
  cloverCoin: {
    id: 'cloverCoin',
    name: 'Lucky Coin',
    description: 'Improves future chest reward luck.',
    maxLevel: 5,
    modifiers: { luckBonus: 0.1 },
  },
};

export class PassiveInstance {
  constructor(id) {
    this.definition = PassiveDefinitions[id];
    this.id = id;
    this.name = this.definition.name;
    this.description = this.definition.description;
    this.level = 1;
    this.maxLevel = this.definition.maxLevel;
  }

  upgrade() {
    if (this.level >= this.maxLevel) {
      return false;
    }

    this.level += 1;
    return true;
  }
}

export function createPassive(id) {
  return new PassiveInstance(id);
}
