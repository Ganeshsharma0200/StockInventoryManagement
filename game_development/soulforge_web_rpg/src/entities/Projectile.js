import { BaseEntity } from './BaseEntity.js';

export class Projectile extends BaseEntity {
  constructor({
    x,
    y,
    vx = 0,
    vy = 0,
    radius,
    damage,
    lifetime,
    type = 'emberShard',
    pierce = 0,
    source = 'weapon',
  }) {
    super({ x, y, radius });
    this.vx = vx;
    this.vy = vy;
    this.damage = damage;
    this.lifetime = lifetime;
    this.type = type;
    this.pierce = pierce;
    this.source = source;
    this.hitEnemies = new Set();
  }

  update(deltaTime) {
    super.update(deltaTime);
    this.lifetime -= deltaTime;

    if (this.lifetime <= 0) {
      this.destroy();
    }
  }

  canHit(enemy) {
    return !this.hitEnemies.has(enemy);
  }

  recordHit(enemy) {
    this.hitEnemies.add(enemy);
    if (this.pierce <= 0) {
      this.destroy();
      return;
    }

    this.pierce -= 1;
  }
}
