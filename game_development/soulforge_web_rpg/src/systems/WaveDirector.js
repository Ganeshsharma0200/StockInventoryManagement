import { GameConfig } from '../config/GameConfig.js';
import { chooseWeighted, randomRange } from '../core/MathUtils.js';
import { Enemy } from '../entities/Enemy.js';

export class WaveDirector {
  constructor(enemies) {
    this.enemies = enemies;
    this.timer = 0;
    this.currentStage = GameConfig.waves.stages[0];
    this.lastStageNumber = 0;
    this.announcement = '';
    this.announcementTimer = 0;
  }

  update(deltaTime, camera, survivalTime, heatRatio) {
    this.currentStage = this.getStage(survivalTime);
    if (this.currentStage.stage !== this.lastStageNumber) {
      this.lastStageNumber = this.currentStage.stage;
      this.announcement = this.currentStage.title;
      this.announcementTimer = GameConfig.waves.announcementsDuration;
    }

    this.announcementTimer = Math.max(0, this.announcementTimer - deltaTime);
    this.timer -= deltaTime;

    const dynamicCap = this.getEnemyCap(heatRatio);
    if (this.enemies.length >= dynamicCap || this.timer > 0) {
      return;
    }

    this.spawnEnemy(camera, survivalTime, heatRatio);
    const heatSpawnMultiplier = 1 + heatRatio * GameConfig.heat.spawnRateBonus;
    this.timer = this.currentStage.interval / heatSpawnMultiplier;
  }

  getStage(survivalTime) {
    let stage = GameConfig.waves.stages[0];
    for (const candidate of GameConfig.waves.stages) {
      if (survivalTime >= candidate.start) {
        stage = candidate;
      }
    }
    return stage;
  }

  getEnemyCap(heatRatio) {
    return Math.floor(this.currentStage.cap * (1 + heatRatio * 0.25));
  }

  spawnEnemy(camera, survivalTime, heatRatio) {
    const bounds = camera.getBounds(GameConfig.enemies.spawnPadding);
    const side = Math.floor(Math.random() * 4);
    const typeId = chooseWeighted(
      Object.entries(this.currentStage.weights).map(([id, weight]) => ({ id, weight })),
      (entry) => entry.weight,
    ).id;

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

    const minutes = survivalTime / 60;
    const scaling = GameConfig.waves.scaling;
    const eliteChance = scaling.eliteBaseChance + minutes * scaling.eliteChancePerMinute + heatRatio * 0.04;
    const isElite = Math.random() < eliteChance;
    const base = GameConfig.enemies.types[typeId];
    const statBonus = 1 + minutes * scaling.hpPerMinute + heatRatio * GameConfig.heat.enemyStatBonus;
    const speedBonus = 1 + minutes * scaling.speedPerMinute + heatRatio * GameConfig.heat.enemyStatBonus * 0.45;
    const config = {
      ...base,
      health: Math.round(base.health * statBonus * (isElite ? scaling.eliteHealthMultiplier : 1)),
      speed: base.speed * speedBonus,
      damage: Math.round(base.damage * (isElite ? scaling.eliteDamageMultiplier : 1)),
      radius: base.radius * (isElite ? 1.18 : 1),
      spriteScale: base.spriteScale * (isElite ? scaling.eliteScaleMultiplier : 1),
    };

    const enemy = new Enemy({ x, y, config });
    enemy.isElite = isElite;
    this.enemies.push(enemy);
  }
}
