const EVENTS = [
  { id: 'meteorShower', name: 'Meteor Shower', duration: 35, description: 'Falling fire damages the horde.' },
  { id: 'soulStorm', name: 'Soul Storm', duration: 45, description: 'Soul Fragment gain is doubled.' },
  { id: 'corruptionSurge', name: 'Forge Heat Surge', duration: 40, description: 'Enemy pressure rises.' },
  { id: 'ancientBlessing', name: 'Ancient Blessing', duration: 1, description: 'A reward is granted instantly.' },
];

export class WorldEventSystem {
  constructor() {
    this.timer = 75;
    this.active = null;
  }

  update(deltaTime) {
    if (this.active) {
      this.active.remaining -= deltaTime;
      if (this.active.remaining <= 0) this.active = null;
      return null;
    }
    this.timer -= deltaTime;
    if (this.timer > 0) return null;
    const event = EVENTS[Math.floor(Math.random() * EVENTS.length)];
    this.active = { ...event, remaining: event.duration };
    this.timer = 95 + Math.random() * 75;
    return this.active;
  }
}
