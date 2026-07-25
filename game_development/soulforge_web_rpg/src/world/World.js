import { GameConfig } from '../config/GameConfig.js';
import { Decorations } from './Decorations.js';
import { BiomeDefinitions } from '../data/Biomes.js';

function noise(ix, iy) {
  const s = Math.sin(ix * 127.1 + iy * 311.7 + GameConfig.world.seed) * 43758.5453;
  return s - Math.floor(s);
}

export class World {
  constructor() {
    this.width = GameConfig.world.width;
    this.height = GameConfig.world.height;
    this.decorations = new Decorations();
    this.biome = BiomeDefinitions[0];
  }

  setBiomeByTime(seconds) {
    const index = Math.floor(seconds / 180) % BiomeDefinitions.length;
    this.biome = BiomeDefinitions[index];
  }

  render(ctx, camera, assetManager = null) {
    this.renderTerrain(ctx, camera, assetManager);
    this.decorations.render(ctx, camera, assetManager, this.getBiomeDecorationAssetId());
  }

  getMinimapSample() {
    return {
      width: this.width,
      height: this.height,
      chunkSize: GameConfig.world.chunkSize,
    };
  }

  renderTerrain(ctx, camera, assetManager = null) {
    const bounds = camera.getBounds(260);
    const tile = GameConfig.world.tileSize;
    const startX = Math.floor(bounds.left / tile) * tile;
    const endX = Math.ceil(bounds.right / tile) * tile;
    const startY = Math.floor(bounds.top / tile) * tile;
    const endY = Math.ceil(bounds.bottom / tile) * tile;

    const sky = ctx.createLinearGradient(0, 0, 0, GameConfig.resolution.height);
    sky.addColorStop(0, '#06070a');
    sky.addColorStop(0.56, this.biome.colors[0]);
    sky.addColorStop(1, '#070608');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, GameConfig.resolution.width, GameConfig.resolution.height);

    for (let y = startY; y <= endY; y += tile) {
      for (let x = startX; x <= endX; x += tile) {
        const screen = camera.worldToScreen(x, y);
        const n = noise(Math.floor(x / tile), Math.floor(y / tile));
        const externalTiles = assetManager?.getImage(this.getBiomeTileAssetId());
        if (externalTiles) {
          const sourceTile = 16;
          const columns = Math.max(1, Math.floor(externalTiles.width / sourceTile));
          const rows = Math.max(1, Math.floor(externalTiles.height / sourceTile));
          const tileIndex = Math.floor(n * columns * rows);
          const sx = (tileIndex % columns) * sourceTile;
          const sy = Math.floor(tileIndex / columns) * sourceTile;
          ctx.drawImage(externalTiles, sx, sy, sourceTile, sourceTile, screen.x, screen.y, tile + 1, tile + 1);
          continue;
        }
        if (n < 0.25) ctx.fillStyle = this.biome.colors[0];
        else if (n < 0.5) ctx.fillStyle = this.biome.colors[1];
        else if (n < 0.74) ctx.fillStyle = '#15131a';
        else ctx.fillStyle = this.biome.colors[2];
        ctx.fillRect(screen.x, screen.y, tile + 1, tile + 1);

        ctx.strokeStyle = n > 0.72 ? 'rgba(228, 124, 57, 0.12)' : 'rgba(102, 115, 110, 0.08)';
        ctx.lineWidth = 2;
        ctx.strokeRect(screen.x, screen.y, tile, tile);
      }
    }

    const center = camera.worldToScreen(0, 0);
    const glow = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, 720);
    glow.addColorStop(0, 'rgba(255, 116, 43, 0.22)');
    glow.addColorStop(0.48, 'rgba(78, 202, 220, 0.04)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, GameConfig.resolution.width, GameConfig.resolution.height);
  }

  getBiomeTileAssetId() {
    if (this.biome.id === 'ashlands') return 'environment.ashlands.tiles';
    if (this.biome.id === 'forgottenWilds') return 'environment.ruinedKingdom.tiles';
    if (this.biome.id === 'voidScar') return 'environment.voidScar.tiles';
    return 'environment.frozenEmberfield.tiles';
  }

  getBiomeDecorationAssetId() {
    if (this.biome.id === 'ashlands') return 'environment.ashlands.decorations';
    if (this.biome.id === 'forgottenWilds') return 'environment.ruinedKingdom.decorations';
    if (this.biome.id === 'voidScar') return 'environment.voidScar.decorations';
    return 'environment.frozenEmberfield.decorations';
  }
}
