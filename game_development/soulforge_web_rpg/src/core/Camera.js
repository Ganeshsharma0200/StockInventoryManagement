import { GameConfig } from '../config/GameConfig.js';
import { lerp } from './MathUtils.js';

export class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.width = GameConfig.resolution.width;
    this.height = GameConfig.resolution.height;
    this.zoom = 1;
    this.shakeDuration = 0;
    this.shakeIntensity = 0;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  follow(entity) {
    this.targetX = entity.x;
    this.targetY = entity.y;
  }

  update(deltaTime) {
    const amount = 1 - Math.exp(-GameConfig.camera.smoothing * deltaTime);
    this.x = lerp(this.x, this.targetX, amount);
    this.y = lerp(this.y, this.targetY, amount);

    if (this.shakeDuration > 0) {
      this.shakeDuration = Math.max(0, this.shakeDuration - deltaTime);
      const falloff = this.shakeDuration / Math.max(this.shakeDuration + deltaTime, 0.001);
      this.shakeX = (Math.random() * 2 - 1) * this.shakeIntensity * falloff;
      this.shakeY = (Math.random() * 2 - 1) * this.shakeIntensity * falloff;
    } else {
      this.shakeX = 0;
      this.shakeY = 0;
    }
  }

  worldToScreen(x, y) {
    return {
      x: (x - this.x) * this.zoom + this.width / 2 + this.shakeX,
      y: (y - this.y) * this.zoom + this.height / 2 + this.shakeY,
    };
  }

  getBounds(padding = 0) {
    const halfWidth = this.width / (2 * this.zoom);
    const halfHeight = this.height / (2 * this.zoom);

    return {
      left: this.x - halfWidth - padding,
      right: this.x + halfWidth + padding,
      top: this.y - halfHeight - padding,
      bottom: this.y + halfHeight + padding,
    };
  }

  shake(intensity, duration) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeDuration = Math.max(this.shakeDuration, duration);
  }
}
