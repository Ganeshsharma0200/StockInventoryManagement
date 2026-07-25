import { GameConfig } from '../config/GameConfig.js';

function hash2(x, y, seed = GameConfig.world.seed) {
  let h = x * 374761393 + y * 668265263 + seed * 1442695041;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

export class Decorations {
  constructor() {
    this.chunkCache = new Map();
  }

  getChunkDecorations(chunkX, chunkY) {
    const key = `${chunkX}:${chunkY}`;
    if (!this.chunkCache.has(key)) {
      this.chunkCache.set(key, this.generateChunk(chunkX, chunkY));
    }
    return this.chunkCache.get(key);
  }

  generateChunk(chunkX, chunkY) {
    const decorations = [];
    const chunkSize = GameConfig.world.chunkSize;
    const count = Math.floor(9 * GameConfig.world.decorationDensity + hash2(chunkX, chunkY) * 8);
    const types = ['rock', 'pillar', 'rune', 'tree', 'bones', 'wall'];

    for (let i = 0; i < count; i += 1) {
      const rx = hash2(chunkX * 17 + i, chunkY * 31 - i);
      const ry = hash2(chunkX * 29 - i, chunkY * 19 + i);
      const rt = hash2(chunkX * 11 + i, chunkY * 13 + i);
      decorations.push({
        x: chunkX * chunkSize + rx * chunkSize,
        y: chunkY * chunkSize + ry * chunkSize,
        type: types[Math.floor(rt * types.length) % types.length],
        scale: 0.75 + hash2(chunkX + i, chunkY - i) * 0.75,
        rotation: hash2(chunkX - i, chunkY + i) * Math.PI * 2,
      });
    }

    return decorations;
  }

  render(ctx, camera, assetManager = null, assetId = null) {
    const bounds = camera.getBounds(260);
    const chunkSize = GameConfig.world.chunkSize;
    const minX = Math.floor(bounds.left / chunkSize);
    const maxX = Math.floor(bounds.right / chunkSize);
    const minY = Math.floor(bounds.top / chunkSize);
    const maxY = Math.floor(bounds.bottom / chunkSize);

    for (let cy = minY; cy <= maxY; cy += 1) {
      for (let cx = minX; cx <= maxX; cx += 1) {
        for (const decoration of this.getChunkDecorations(cx, cy)) {
          if (
            decoration.x < bounds.left
            || decoration.x > bounds.right
            || decoration.y < bounds.top
            || decoration.y > bounds.bottom
          ) {
            continue;
          }
          this.renderDecoration(ctx, camera, decoration, assetManager, assetId);
        }
      }
    }
  }

  renderDecoration(ctx, camera, decoration, assetManager = null, assetId = null) {
    const screen = camera.worldToScreen(decoration.x, decoration.y);
    const size = 52 * decoration.scale;
    const image = assetId ? assetManager?.getImage(assetId) : null;
    ctx.save();
    ctx.translate(screen.x, screen.y);
    ctx.rotate(decoration.rotation);
    ctx.globalAlpha = 0.78;

    if (image) {
      const sourceTile = 16;
      const columns = Math.max(1, Math.floor(image.width / sourceTile));
      const rows = Math.max(1, Math.floor(image.height / sourceTile));
      const typeOffset = ['rock', 'pillar', 'rune', 'tree', 'bones', 'wall'].indexOf(decoration.type);
      const tileIndex = Math.max(0, typeOffset) % (columns * rows);
      const sx = (tileIndex % columns) * sourceTile;
      const sy = Math.floor(tileIndex / columns) * sourceTile;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(image, sx, sy, sourceTile, sourceTile, -size / 2, -size / 2, size, size);
      ctx.restore();
      return;
    }

    if (decoration.type === 'rock') {
      ctx.fillStyle = '#232732';
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.72, size * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (decoration.type === 'pillar') {
      ctx.fillStyle = '#2e3038';
      ctx.fillRect(-size * 0.22, -size, size * 0.44, size * 1.4);
      ctx.strokeStyle = 'rgba(211, 151, 83, 0.35)';
      ctx.strokeRect(-size * 0.22, -size, size * 0.44, size * 1.4);
    } else if (decoration.type === 'rune') {
      ctx.strokeStyle = 'rgba(92, 216, 230, 0.45)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.38, 0, Math.PI * 2);
      ctx.moveTo(-size * 0.28, 0);
      ctx.lineTo(size * 0.28, 0);
      ctx.stroke();
    } else if (decoration.type === 'tree') {
      ctx.strokeStyle = '#17120f';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(0, size * 0.7);
      ctx.lineTo(0, -size * 0.7);
      ctx.moveTo(0, -size * 0.25);
      ctx.lineTo(size * 0.42, -size * 0.65);
      ctx.moveTo(0, -size * 0.1);
      ctx.lineTo(-size * 0.4, -size * 0.48);
      ctx.stroke();
    } else if (decoration.type === 'bones') {
      ctx.strokeStyle = '#918b7c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-size * 0.45, 0);
      ctx.lineTo(size * 0.45, 0);
      ctx.moveTo(0, -size * 0.28);
      ctx.lineTo(0, size * 0.28);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#252126';
      ctx.fillRect(-size * 0.65, -size * 0.16, size * 1.3, size * 0.32);
    }

    ctx.restore();
  }
}
