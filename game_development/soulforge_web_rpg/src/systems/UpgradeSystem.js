import { createCoreUpgrades } from '../data/Upgrades.js';
import { WeaponDefinitions } from '../data/Weapons.js';
import { PassiveDefinitions } from '../data/Passives.js';

export class UpgradeSystem {
  constructor(weaponSystem, passiveSystem) {
    this.weaponSystem = weaponSystem;
    this.passiveSystem = passiveSystem;
    this.coreUpgrades = createCoreUpgrades();
  }

  getChoices(count = 3) {
    const candidates = [];

    for (const weapon of Object.values(WeaponDefinitions).filter((definition) => !definition.evolved)) {
      const owned = this.weaponSystem.getWeapon(weapon.id);
      if (!owned) {
        candidates.push({
          type: 'newWeapon',
          id: `new-${weapon.id}`,
          name: weapon.name,
          description: `Add weapon: ${weapon.description}`,
          currentLevel: 0,
          maxLevel: weapon.maxLevel,
          apply: () => this.weaponSystem.addWeapon(weapon.id),
        });
      } else if (owned.level < owned.maxLevel) {
        candidates.push({
          type: 'weaponUpgrade',
          id: `upgrade-${weapon.id}`,
          name: `${weapon.name} Lv.${owned.level + 1}`,
          description: `Improve ${weapon.name}.`,
          currentLevel: owned.level,
          maxLevel: owned.maxLevel,
          apply: () => owned.upgrade(),
        });
      }
    }

    for (const passive of Object.values(PassiveDefinitions)) {
      const owned = this.passiveSystem.getPassive(passive.id);
      if (!owned) {
        candidates.push({
          type: 'newPassive',
          id: `new-passive-${passive.id}`,
          name: passive.name,
          description: `Add passive: ${passive.description}`,
          currentLevel: 0,
          maxLevel: passive.maxLevel,
          apply: () => this.passiveSystem.addPassive(passive.id),
        });
      } else if (owned.level < owned.maxLevel) {
        candidates.push({
          type: 'passiveUpgrade',
          id: `upgrade-passive-${passive.id}`,
          name: `${passive.name} Lv.${owned.level + 1}`,
          description: passive.description,
          currentLevel: owned.level,
          maxLevel: owned.maxLevel,
          apply: () => owned.upgrade(),
        });
      }
    }

    if (candidates.length === 0) {
      candidates.push(
        {
          type: 'fallback',
          id: 'minorHeal',
          name: 'Minor Heal',
          description: 'Restore a small amount of HP.',
          currentLevel: 0,
          maxLevel: 1,
          apply: (player) => player.heal(30),
        },
        {
          type: 'fallback',
          id: 'soulBonus',
          name: 'Soul Bonus',
          description: 'Gain bonus XP.',
          currentLevel: 0,
          maxLevel: 1,
          apply: (player) => player.addXp(12),
        },
      );
    }

    const choices = [];
    while (choices.length < count && candidates.length > 0) {
      const index = Math.floor(Math.random() * candidates.length);
      choices.push(candidates.splice(index, 1)[0]);
    }

    return choices;
  }
}
