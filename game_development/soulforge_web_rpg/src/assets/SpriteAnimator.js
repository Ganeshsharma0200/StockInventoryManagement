export class SpriteAnimator {
  constructor() {
    this.animationTime = 0;
  }

  update(deltaTime) {
    this.animationTime += deltaTime;
  }

  getFrame(definition, image, time = this.animationTime) {
    if (!definition || !image) return null;
    const frameWidth = definition.frameWidth || image.width;
    const frameHeight = definition.frameHeight || image.height;
    const frameCount = Math.max(1, Math.floor(image.width / frameWidth));
    const fps = definition.fps || 1;
    let index = Math.floor(time * fps);
    if (definition.loop !== false) index %= frameCount;
    else index = Math.min(frameCount - 1, index);
    return { sx: index * frameWidth, sy: 0, sw: frameWidth, sh: frameHeight };
  }

  draw(ctx, image, definition, x, y, width, height, options = {}) {
    const frame = this.getFrame(definition, image, options.time);
    if (!frame) return false;
    if (options.flipX) {
      ctx.save();
      ctx.scale(-1, 1);
      ctx.drawImage(image, frame.sx, frame.sy, frame.sw, frame.sh, -x - width / 2, y - height / 2, width, height);
      ctx.restore();
      return true;
    }
    ctx.drawImage(image, frame.sx, frame.sy, frame.sw, frame.sh, x - width / 2, y - height / 2, width, height);
    return true;
  }
}
