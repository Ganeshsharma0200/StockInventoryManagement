import { Projectile } from '../entities/Projectile.js';
import { distanceSquared, normalize, randomRange } from '../core/MathUtils.js';

const MAX_LEVEL = 8;

export const WeaponDefinitions = {
  emberShard: {
    id: 'emberShard',
    name: 'Ember Shard',
    description: 'Fires a reliable shard of living forgefire.',
    maxLevel: MAX_LEVEL,
    base: { damage: 10, cooldown: 0.6, speed: 980, radius: 16, pierce: 0, lifetime: 2.8 },
    upgrades: [
      { damage: 2 },
      { cooldown: -0.05, speed: 70 },
      { damage: 3 },
      { pierce: 1 },
      { cooldown: -0.06 },
      { damage: 4, speed: 90 },
      { pierce: 1 },
    ],
  },
  runeOrbit: {
    id: 'runeOrbit',
    name: 'Soul Runes',
    description: 'Circles protective soul runes around the Soulsmith.',
    maxLevel: MAX_LEVEL,
    base: { damage: 7, cooldown: 0.22, orbitSpeed: 2.2, orbitCount: 1, orbitRadius: 116, radius: 24 },
    upgrades: [
      { damage: 2 },
      { orbitCount: 1 },
      { orbitRadius: 22 },
      { orbitSpeed: 0.45 },
      { damage: 3 },
      { orbitCount: 1 },
      { damage: 4, orbitRadius: 24 },
    ],
  },
  forgePulse: {
    id: 'forgePulse',
    name: 'Forge Pulse',
    description: 'Emits a circular shockwave from the Last Ember.',
    maxLevel: MAX_LEVEL,
    base: { damage: 12, cooldown: 2.1, radius: 150, lifetime: 0.18 },
    upgrades: [
      { damage: 4 },
      { radius: 30 },
      { cooldown: -0.18 },
      { damage: 5 },
      { radius: 38 },
      { cooldown: -0.22 },
      { damage: 8, radius: 42 },
    ],
  },
  voidSpear: {
    id: 'voidSpear',
    name: 'Void Lance',
    description: 'Launches a piercing lance through enemy lines.',
    maxLevel: MAX_LEVEL,
    base: { damage: 14, cooldown: 1.35, speed: 1120, radius: 18, pierce: 2, lifetime: 2.5 },
    upgrades: [
      { damage: 4 },
      { pierce: 1 },
      { cooldown: -0.12 },
      { speed: 110 },
      { damage: 5 },
      { pierce: 1 },
      { cooldown: -0.18, damage: 6 },
    ],
  },
  celestialSparks: {
    id: 'celestialSparks',
    name: 'Starfire Rain',
    description: 'Calls falling starfire onto random enemies.',
    maxLevel: MAX_LEVEL,
    base: { damage: 9, cooldown: 1.6, strikeCount: 2, radius: 38, lifetime: 0.16 },
    upgrades: [
      { damage: 3 },
      { strikeCount: 1 },
      { cooldown: -0.14 },
      { damage: 4 },
      { strikeCount: 1 },
      { cooldown: -0.18 },
      { damage: 6, strikeCount: 1 },
    ],
  },
  infernoBarrage: {
    id: 'infernoBarrage',
    name: 'Inferno Barrage',
    description: 'A storm of rapid piercing forgefire.',
    maxLevel: 8,
    evolved: true,
    base: { damage: 25, cooldown: 0.24, speed: 1180, radius: 24, pierce: 4, lifetime: 3 },
    upgrades: [],
  },
  celestialRings: {
    id: 'celestialRings',
    name: 'Eternal Rune Circle',
    description: 'Brilliant soul runes orbit with crushing force.',
    maxLevel: 8,
    evolved: true,
    base: { damage: 24, cooldown: 0.16, orbitSpeed: 4.1, orbitCount: 5, orbitRadius: 190, radius: 32 },
    upgrades: [],
  },
  divineForgewave: {
    id: 'divineForgewave',
    name: 'Titan Forge Pulse',
    description: 'A massive forge wave that restores life on impact.',
    maxLevel: 8,
    evolved: true,
    base: { damage: 42, cooldown: 1.35, radius: 285, lifetime: 0.22, healOnHit: 1 },
    upgrades: [],
  },
  abyssLances: {
    id: 'abyssLances',
    name: 'Abyss Spear',
    description: 'Multiple abyssal spears rip through enemy lines.',
    maxLevel: 8,
    evolved: true,
    base: { damage: 34, cooldown: 0.95, speed: 1360, radius: 20, pierce: 7, lifetime: 2.8, count: 3 },
    upgrades: [],
  },
  starfallConvergence: {
    id: 'starfallConvergence',
    name: 'Heavenfall Storm',
    description: 'Heavy starfire impacts converge on the horde.',
    maxLevel: 8,
    evolved: true,
    base: { damage: 32, cooldown: 1.05, strikeCount: 7, radius: 58, lifetime: 0.2 },
    upgrades: [],
  },
};

export class WeaponInstance {
  constructor(id) {
    this.definition = WeaponDefinitions[id];
    this.id = id;
    this.name = this.definition.name;
    this.description = this.definition.description;
    this.level = 1;
    this.maxLevel = this.definition.maxLevel;
    this.evolved = Boolean(this.definition.evolved);
    this.stats = { ...this.definition.base };
    this.cooldown = 0;
    this.orbitAngle = Math.random() * Math.PI * 2;
    this.orbitHitCooldowns = new Map();
  }

  update(deltaTime, context) {
    this.cooldown -= deltaTime;

    if (this.id === 'runeOrbit' || this.id === 'celestialRings') {
      this.updateRuneOrbit(deltaTime, context);
      return;
    }

    if (this.cooldown > 0) {
      return;
    }

    const attacked = this.attack(context);
    if (attacked) {
      this.cooldown = Math.max(0.08, this.stats.cooldown * context.player.weaponCooldownMultiplier);
    }
  }

  attack(context) {
    if (this.id === 'emberShard' || this.id === 'infernoBarrage') {
      return this.fireAtNearest(context, this.id);
    }

    if (this.id === 'voidSpear') {
      return this.fireAtNearest(context, 'voidSpear');
    }

    if (this.id === 'abyssLances') {
      const target = this.findNearestEnemy(context.player, context.enemies);
      if (!target) return false;
      for (let i = 0; i < this.stats.count; i += 1) {
        const offset = (i - (this.stats.count - 1) / 2) * 0.18;
        this.fireAtNearest(context, 'abyssLances', offset);
      }
      return true;
    }

    if (this.id === 'forgePulse' || this.id === 'divineForgewave') {
      context.projectiles.push(new Projectile({
        x: context.player.x,
        y: context.player.y,
        radius: this.stats.radius,
        damage: this.getDamage(context),
        lifetime: this.stats.lifetime,
        type: this.id,
        pierce: 999,
      }));
      return true;
    }

    if (this.id === 'celestialSparks' || this.id === 'starfallConvergence') {
      const enemies = context.enemies.filter((enemy) => enemy.active);
      if (enemies.length === 0) {
        return false;
      }

      for (let i = 0; i < this.stats.strikeCount; i += 1) {
        const target = enemies[Math.floor(Math.random() * enemies.length)];
        context.projectiles.push(new Projectile({
          x: target.x + randomRange(-18, 18),
          y: target.y + randomRange(-18, 18),
          radius: this.stats.radius,
          damage: this.getDamage(context),
          lifetime: this.stats.lifetime,
          type: this.id,
          pierce: 999,
        }));
      }
      return true;
    }

    return false;
  }

  fireAtNearest(context, type, angleOffset = 0) {
    const target = this.findNearestEnemy(context.player, context.enemies);
    if (!target) {
      return false;
    }

    const direction = normalize(target.x - context.player.x, target.y - context.player.y);
    const cos = Math.cos(angleOffset);
    const sin = Math.sin(angleOffset);
    const shotX = direction.x * cos - direction.y * sin;
    const shotY = direction.x * sin + direction.y * cos;
    const speed = this.stats.speed * context.player.projectileSpeedMultiplier;

    context.projectiles.push(new Projectile({
      x: context.player.x,
      y: context.player.y,
      vx: shotX * speed,
      vy: shotY * speed,
      radius: this.stats.radius,
      damage: this.getDamage(context),
      lifetime: this.stats.lifetime,
      type,
      pierce: this.stats.pierce,
    }));
    context.audio?.play('shoot');

    return true;
  }

  updateRuneOrbit(deltaTime, context) {
    this.orbitAngle += this.stats.orbitSpeed * deltaTime;

    for (const [enemy, timer] of this.orbitHitCooldowns) {
      const remaining = timer - deltaTime;
      if (remaining <= 0 || !enemy.active) {
        this.orbitHitCooldowns.delete(enemy);
      } else {
        this.orbitHitCooldowns.set(enemy, remaining);
      }
    }

    const count = this.stats.orbitCount;
    for (let i = 0; i < count; i += 1) {
      const angle = this.orbitAngle + (Math.PI * 2 * i) / count;
      const rune = {
        x: context.player.x + Math.cos(angle) * this.stats.orbitRadius,
        y: context.player.y + Math.sin(angle) * this.stats.orbitRadius,
        radius: this.stats.radius,
      };

      for (const enemy of context.enemies) {
        if (!enemy.active || this.orbitHitCooldowns.has(enemy)) {
          continue;
        }

        const hitDistance = rune.radius + enemy.radius;
        if (distanceSquared(rune.x, rune.y, enemy.x, enemy.y) <= hitDistance * hitDistance) {
          context.hitEnemy(enemy, this.getDamage(context), rune.x, rune.y);
          this.orbitHitCooldowns.set(enemy, this.stats.cooldown);
        }
      }
    }
  }

  getOrbitPositions(player) {
    if (this.id !== 'runeOrbit' && this.id !== 'celestialRings') {
      return [];
    }

    const positions = [];
    for (let i = 0; i < this.stats.orbitCount; i += 1) {
      const angle = this.orbitAngle + (Math.PI * 2 * i) / this.stats.orbitCount;
      positions.push({
        x: player.x + Math.cos(angle) * this.stats.orbitRadius,
        y: player.y + Math.sin(angle) * this.stats.orbitRadius,
        radius: this.stats.radius,
      });
    }
    return positions;
  }

  findNearestEnemy(player, enemies) {
    let nearest = null;
    let nearestDistance = Infinity;

    for (const enemy of enemies) {
      if (!enemy.active) {
        continue;
      }
      const distance = distanceSquared(player.x, player.y, enemy.x, enemy.y);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = enemy;
      }
    }

    return nearest;
  }

  getDamage(context) {
    return Math.round(this.stats.damage * context.player.weaponDamageMultiplier);
  }

  upgrade() {
    if (this.level >= this.maxLevel || this.evolved) {
      return false;
    }

    const upgrade = this.definition.upgrades[this.level - 1] || {};
    for (const [key, value] of Object.entries(upgrade)) {
      this.stats[key] = (this.stats[key] ?? 0) + value;
    }
    this.level += 1;
    return true;
  }

  evolveTo(id) {
    const evolved = new WeaponInstance(id);
    evolved.level = evolved.maxLevel;
    return evolved;
  }
}

export function createWeapon(id) {
  return new WeaponInstance(id);
}
