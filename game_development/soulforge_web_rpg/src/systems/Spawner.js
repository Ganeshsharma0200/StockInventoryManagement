import { GameConfig } from '../config/GameConfig.js';
import { chooseWeighted, randomRange } from '../core/MathUtils.js';
import { Enemy } from '../entities/Enemy.js';

export class Spawner {
  constructor(enemies) {
    this.enemies = enemies;
    this.timer = 0;
  }

  update(deltaTime, camera) {
    this.timer -= deltaTime;

    if (this.timer > 0 || this.enemies.length >= GameConfig.enemies.maxActive) {
      return;
    }

    this.spawnEnemy(camera);
    this.timer = GameConfig.enemies.spawnInterval;
  }

  spawnEnemy(camera) {
    const bounds = camera.getBounds(GameConfig.enemies.spawnPadding);
    const side = Math.floor(Math.random() * 4);
    let x = 0;
    let y = 0;

    if (side === 0) {
      x = randomRange(bounds.left, bounds.right);
      y = bounds.top;
    } else if (side === 1) {
      x = bounds.right;
      y = randomRange(bounds.top, bounds.bottom);
    } else if (side === 2) {
      x = randomRange(bounds.left, bounds.right);
      y = bounds.bottom;
    } else {
      x = bounds.left;
      y = randomRange(bounds.top, bounds.bottom);
    }

    this.enemies.push(new Enemy({ x, y, config: this.chooseEnemyType() }));
  }

  chooseEnemyType() {
    const types = Object.values(GameConfig.enemies.types);
    return chooseWeighted(types, (type) => type.weight);
  }
}
