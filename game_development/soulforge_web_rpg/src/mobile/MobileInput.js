export class MobileInput {
  constructor(canvas, input, saveSystem) {
    this.canvas = canvas;
    this.input = input;
    this.saveSystem = saveSystem;
    this.active = navigator.maxTouchPoints > 0 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    this.pointerId = null;
    this.origin = null;
    this.vector = { x: 0, y: 0 };
    if (this.active) this.bind();
  }

  bind() {
    this.canvas.addEventListener('pointerdown', (event) => this.onDown(event));
    this.canvas.addEventListener('pointermove', (event) => this.onMove(event));
    this.canvas.addEventListener('pointerup', (event) => this.onUp(event));
    this.canvas.addEventListener('pointercancel', (event) => this.onUp(event));
  }

  onDown(event) {
    if (this.pointerId !== null || event.clientX > window.innerWidth * 0.55) return;
    this.pointerId = event.pointerId;
    this.origin = { x: event.clientX, y: event.clientY };
  }

  onMove(event) {
    if (event.pointerId !== this.pointerId || !this.origin) return;
    const settings = this.saveSystem.data.settings;
    const radius = settings.joystickSize || 92;
    const dx = event.clientX - this.origin.x;
    const dy = event.clientY - this.origin.y;
    const length = Math.hypot(dx, dy);
    const deadZone = 10;
    if (length < deadZone) {
      this.vector = { x: 0, y: 0 };
    } else {
      const strength = Math.min(1, length / radius);
      this.vector = { x: (dx / length) * strength, y: (dy / length) * strength };
    }
    this.input.setVirtualMovement(this.vector);
  }

  onUp(event) {
    if (event.pointerId !== this.pointerId) return;
    this.pointerId = null;
    this.origin = null;
    this.vector = { x: 0, y: 0 };
    this.input.setVirtualMovement(this.vector);
  }
}
