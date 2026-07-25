import { GameConfig } from '../config/GameConfig.js';
import { BaseEntity } from './BaseEntity.js';

export class RelicChest extends BaseEntity {
  constructor({ x, y }) {
    super({ x, y, radius: GameConfig.chests.pickupRadius });
    this.sprite = 'relicChest';
    this.scale = 0.48;
    this.age = 0;
  }

  update(deltaTime) {
    this.age += deltaTime;
  }
}
