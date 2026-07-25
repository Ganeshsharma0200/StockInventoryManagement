import { GameConfig } from '../config/GameConfig.js';
import { Boss } from '../entities/Boss.js';

export class BossManager {
  constructor(enemies) {
    this.enemies = enemies;
    this.nextSpawnTime = GameConfig.bosses.spawnInterval;
    this.spawnedCount = 0;
  }

  update(survivalTime, camera) {
    if (this.getActiveBoss() || survivalTime < this.nextSpawnTime) {
      return;
    }

    const bossConfig = GameConfig.bosses.types[Math.min(this.spawnedCount, GameConfig.bosses.types.length - 1)];
    const bounds = camera.getBounds(GameConfig.enemies.spawnPadding + 120);
    const boss = new Boss({
      x: bounds.right,
      y: (bounds.top + bounds.bottom) / 2,
      config: bossConfig,
      tier: this.spawnedCount + 1,
    });
    this.enemies.push(boss);
    this.spawnedCount += 1;
    this.nextSpawnTime += GameConfig.bosses.spawnInterval;
  }

  getActiveBoss() {
    return this.enemies.find((enemy) => enemy.active && enemy.isBoss);
  }

  reset(enemies) {
    this.enemies = enemies;
    this.nextSpawnTime = GameConfig.bosses.spawnInterval;
    this.spawnedCount = 0;
  }
}
