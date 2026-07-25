import { BaseEntity } from './BaseEntity.js';
import { normalize } from '../core/MathUtils.js';

export class Enemy extends BaseEntity {
  constructor({ x, y, config }) {
    super({ x, y, radius: config.radius });
    this.type = config.id;
    this.name = config.name;
    this.speed = config.speed;
    this.maxHealth = config.health;
    this.currentHealth = config.health;
    this.damage = config.damage;
    this.contactRate = config.contactRate;
    this.knockbackResistance = config.knockbackResistance;
    this.xpDrop = config.xpDrop;
    this.spriteScale = config.spriteScale;
    this.flashTimer = 0;
  }

  update(deltaTime, player) {
    const direction = normalize(player.x - this.x, player.y - this.y);
    this.vx = this.vx * 0.86 + direction.x * this.speed * 0.14;
    this.vy = this.vy * 0.86 + direction.y * this.speed * 0.14;

    super.update(deltaTime);
    this.flashTimer = Math.max(0, this.flashTimer - deltaTime);
  }

  takeDamage(amount) {
    this.currentHealth -= amount;
    this.flashTimer = 0.1;
    if (this.currentHealth <= 0) {
      this.destroy();
    }
  }

  applyKnockback(x, y, force) {
    const resistedForce = force * (1 - this.knockbackResistance);
    this.vx += x * resistedForce;
    this.vy += y * resistedForce;
  }
}
