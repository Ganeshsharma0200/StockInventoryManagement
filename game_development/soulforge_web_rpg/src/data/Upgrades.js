import { GameConfig } from '../config/GameConfig.js';

export function createCoreUpgrades() {
  return [
    {
      id: 'weaponDamage',
      name: 'Weapon Damage',
      description: 'All weapons deal more damage.',
      maxLevel: 8,
      currentLevel: 0,
      applyEffect(player) {
        player.weaponDamageMultiplier += GameConfig.upgrades.weaponDamage;
      },
    },
    {
      id: 'fasterCasting',
      name: 'Faster Casting',
      description: 'Automatic weapons attack more often.',
      maxLevel: 8,
      currentLevel: 0,
      applyEffect(player) {
        player.weaponCooldownMultiplier *= 1 - GameConfig.upgrades.cooldownReduction;
      },
    },
    {
      id: 'swiftProjectiles',
      name: 'Swift Projectiles',
      description: 'Projectile weapons fly faster.',
      maxLevel: 6,
      currentLevel: 0,
      applyEffect(player) {
        player.projectileSpeedMultiplier += GameConfig.upgrades.projectileSpeed;
      },
    },
    {
      id: 'soulstride',
      name: 'Soulstride',
      description: 'Move faster through the ruins.',
      maxLevel: 6,
      currentLevel: 0,
      applyEffect(player) {
        player.moveSpeed += GameConfig.upgrades.moveSpeed;
      },
    },
    {
      id: 'ironSoul',
      name: 'Iron Soul',
      description: 'Increase max HP and heal a little.',
      maxLevel: 6,
      currentLevel: 0,
      applyEffect(player) {
        player.addMaxHealth(GameConfig.upgrades.maxHealth);
      },
    },
    {
      id: 'rejuvenation',
      name: 'Rejuvenation',
      description: 'Restore HP instantly.',
      maxLevel: 99,
      currentLevel: 0,
      applyEffect(player) {
        player.heal(GameConfig.upgrades.rejuvenation);
      },
    },
    {
      id: 'magnetAura',
      name: 'Magnet Aura',
      description: 'Pull Soul Fragments from farther away.',
      maxLevel: 6,
      currentLevel: 0,
      applyEffect(player) {
        player.pickupRadius += GameConfig.upgrades.pickupRadius * 0.35;
        player.magnetRadius += GameConfig.upgrades.pickupRadius;
      },
    },
  ];
}
