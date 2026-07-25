export class BaseEntity {
  constructor({ x = 0, y = 0, radius = 16 } = {}) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = radius;
    this.active = true;
  }

  update(deltaTime) {
    this.x += this.vx * deltaTime;
    this.y += this.vy * deltaTime;
  }

  render() {}

  destroy() {
    this.active = false;
  }

  get isAlive() {
    return this.active;
  }

  set isAlive(value) {
    this.active = value;
  }
}
