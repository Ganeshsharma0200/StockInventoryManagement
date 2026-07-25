export class AnalyticsManager {
  constructor() {
    this.events = [];
  }

  track(name, payload = {}) {
    this.events.push({ name, payload, at: Date.now() });
    if (this.events.length > 100) this.events.shift();
  }
}
