export class Input {
  constructor() {
    this.heldKeys = new Set();
    this.pressedKeys = new Set();
    this.pointerClicks = [];
    this.virtualMovement = { x: 0, y: 0 };
    this.keyMap = new Map([
      ['KeyW', 'up'],
      ['ArrowUp', 'up'],
      ['KeyA', 'left'],
      ['ArrowLeft', 'left'],
      ['KeyS', 'down'],
      ['ArrowDown', 'down'],
      ['KeyD', 'right'],
      ['ArrowRight', 'right'],
      ['Digit1', 'choice1'],
      ['Digit2', 'choice2'],
      ['Digit3', 'choice3'],
      ['KeyR', 'restart'],
      ['Space', 'confirm'],
      ['Enter', 'confirm'],
      ['Escape', 'back'],
      ['KeyM', 'mute'],
      ['F3', 'debug'],
    ]);

    window.addEventListener('keydown', (event) => this.handleKeyDown(event));
    window.addEventListener('keyup', (event) => this.handleKeyUp(event));
    window.addEventListener('blur', () => this.heldKeys.clear());
  }

  bindCanvas(canvas) {
    this.canvas = canvas;
    canvas.addEventListener('pointerdown', (event) => this.handlePointerDown(event));
  }

  handleKeyDown(event) {
    if (!this.keyMap.has(event.code)) {
      return;
    }

    event.preventDefault();
    if (!this.heldKeys.has(event.code)) {
      this.pressedKeys.add(event.code);
    }
    this.heldKeys.add(event.code);
  }

  handleKeyUp(event) {
    if (!this.keyMap.has(event.code)) {
      return;
    }

    event.preventDefault();
    this.heldKeys.delete(event.code);
  }

  isActionHeld(action) {
    for (const code of this.heldKeys) {
      if (this.keyMap.get(code) === action) {
        return true;
      }
    }

    return false;
  }

  wasActionPressed(action) {
    for (const code of this.pressedKeys) {
      if (this.keyMap.get(code) === action) {
        return true;
      }
    }

    return false;
  }

  handlePointerDown(event) {
    if (!this.canvas) {
      return;
    }

    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;

    this.pointerClicks.push({
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    });
  }

  consumeClicks() {
    const clicks = this.pointerClicks;
    this.pointerClicks = [];
    return clicks;
  }

  endFrame() {
    this.pressedKeys.clear();
  }

  getMovementVector() {
    const x = Number(this.isActionHeld('right')) - Number(this.isActionHeld('left'));
    const y = Number(this.isActionHeld('down')) - Number(this.isActionHeld('up'));
    const combinedX = x + this.virtualMovement.x;
    const combinedY = y + this.virtualMovement.y;
    const length = Math.hypot(combinedX, combinedY);

    if (length === 0) {
      return { x: 0, y: 0 };
    }

    return { x: combinedX / length, y: combinedY / length };
  }

  setVirtualMovement(vector) {
    this.virtualMovement = vector;
  }
}
