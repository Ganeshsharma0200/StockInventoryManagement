import { GameConfig } from '../config/GameConfig.js';
import { BaseEntity } from './BaseEntity.js';
import { distanceSquared, normalize } from '../core/MathUtils.js';

export class SoulFragment extends BaseEntity {
  constructor({ x, y, tier }) {
    const config = GameConfig.xp.fragments[tier];
    super({ x, y, radius: config.radius });
    this.tier = tier;
    this.value = config.value;
    this.sprite = config.sprite;
    this.scale = config.scale;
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
