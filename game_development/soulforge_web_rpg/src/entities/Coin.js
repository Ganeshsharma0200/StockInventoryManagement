import { GameConfig } from '../config/GameConfig.js';
import { BaseEntity } from './BaseEntity.js';
import { distanceSquared, normalize } from '../core/MathUtils.js';

export class Coin extends BaseEntity {
  constructor({ x, y, value = GameConfig.coins.value }) {
    super({ x, y, radius: GameConfig.coins.radius });
    this.value = value;
    this.sprite = 'coin';
    this.scale = GameConfig.coins.scale;
  }

  update(deltaTime, player) {
    const pickupRadiusSquared = player.pickupRadius * player.pickupRadius;
    const magnetRadiusSquared = player.magnetRadius * player.magnetRadius;
    const distanceToPlayer = distanceSquared(this.x, this.y, player.x, player.y);

    if (distanceToPlayer <= pickupRadiusSquared) {
      this.destroy();
      return this.value;
    }

    if (distanceToPlayer <= magnetRadiusSquared) {
      const direction = normalize(player.x - this.x, player.y - this.y);
      this.vx += direction.x * GameConfig.player.magnetStrength * deltaTime;
      this.vy += direction.y * GameConfig.player.magnetStrength * deltaTime;
    }

    this.vx *= 0.96;
    this.vy *= 0.96;
    super.update(deltaTime);
    return 0;
  }
}
