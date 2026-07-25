import { createPassive, PassiveDefinitions } from '../data/Passives.js';

export class PassiveSystem {
  constructor() {
    this.passives = [];
  }

  addPassive(id) {
    if (this.getPassive(id) || this.passives.length >= 6) {
      return false;
    }

    this.passives.push(createPassive(id));
    return true;
  }

  getPassive(id) {
    return this.passives.find((passive) => passive.id === id);
  }

  owns(id) {
    return Boolean(this.getPassive(id));
  }

  reset() {
    this.passives = [];
  }

  getStatModifiers() {
    const totals = {
      cooldownReduction: 0,
      damageBonus: 0,
      moveSpeedBonus: 0,
      magnetBonus: 0,
      pickupBonus: 0,
      maxHealthBonus: 0,
      luckBonus: 0,
    };

    for (const passive of this.passives) {
      const modifiers = PassiveDefinitions[passive.id].modifiers;
      for (const [key, value] of Object.entries(modifiers)) {
        totals[key] += value * passive.level;
      }
    }

    return totals;
  }
}
