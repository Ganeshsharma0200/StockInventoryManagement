import { GameConfig } from '../config/GameConfig.js';
import { randomRange } from '../core/MathUtils.js';

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.graphics = 'medium';
  }

  setGraphicsQuality(graphics) {
    this.graphics = graphics || 'medium';
  }

  getQualitySettings() {
    if (this.graphics === 'low') return { countMultiplier: 0.45, limit: 180 };
    if (this.graphics === 'high') return { countMultiplier: 1.35, limit: GameConfig.visuals.particleLimit };
    return { countMultiplier: 1, limit: 340 };
  }

  burst(x, y, options = {}) {
    const quality = this.getQualitySettings();
    const count = Math.min(Math.ceil((options.count ?? 10) * quality.countMultiplier), 48);
    for (let i = 0; i < count; i += 1) {
      if (this.particles.length >= quality.limit) {
        this.particles.shift();
      }
      const angle = randomRange(0, Math.PI * 2);
      const speed = randomRange(options.minSpeed ?? 60, options.maxSpeed ?? 260);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: randomRange(options.minSize ?? 3, options.maxSize ?? 9),
        color: options.color ?? '#ffb45c',
        life: randomRange(options.minLife ?? 0.28, options.maxLife ?? 0.78),
        maxLife: options.maxLife ?? 0.78,
      });
    }
  }

  update(deltaTime) {
    for (const particle of this.particles) {
      particle.x += particle.vx * deltaTime;
      particle.y += particle.vy * deltaTime;
      particle.vx *= 0.94;
      particle.vy *= 0.94;
      particle.life -= deltaTime;
    }
    this.particles = this.particles.filter((particle) => particle.life > 0);
  }

  render(ctx, camera) {
    ctx.save();
    for (const particle of this.particles) {
      const screen = camera.worldToScreen(particle.x, particle.y);
      ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
