import { GameConfig } from '../config/GameConfig.js';
import { BaseEntity } from './BaseEntity.js';

export class FloatingText extends BaseEntity {
  constructor({ x, y, text, color = '#ffffff' }) {
    super({ x, y, radius: 0 });
    this.text = text;
    this.color = color;
    this.duration = GameConfig.combat.floatingTextDuration;
    this.remaining = this.duration;
    this.vy = -72;
  }

  update(deltaTime) {
    super.update(deltaTime);
    this.remaining -= deltaTime;

    if (this.remaining <= 0) {
      this.destroy();
    }
  }

  get alpha() {
    return Math.max(0, this.remaining / this.duration);
  }
}
