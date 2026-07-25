import { Enemy } from './Enemy.js';

export class Boss extends Enemy {
  constructor({ x, y, config, tier }) {
    super({
      x,
      y,
      config: {
        ...config,
        weight: 0,
        contactRate: 1,
        xpDrop: { ancient: 1 },
      },
    });
    this.isBoss = true;
    this.tier = tier;
    this.type = config.id;
  }
}
