import { GameConfig } from '../config/GameConfig.js';
import { SpriteAnimator } from '../assets/SpriteAnimator.js';

export class Renderer {
  constructor(ctx, assetManager) {
    this.ctx = ctx;
    this.assetManager = assetManager;
    this.time = 0;
    this.animator = new SpriteAnimator();
  }

  clear() {
    this.ctx.clearRect(0, 0, GameConfig.resolution.width, GameConfig.resolution.height);
  }

  setTime(time) {
    this.time = time;
    this.animator.animationTime = time;
  }

  renderWorld(world, camera) {
    world.render(this.ctx, camera, this.assetManager);
  }

  renderSprite(sprite, entity, camera, scale = 1, options = {}) {
    if (!sprite) {
      return;
    }
    const pulse = options.pulse ?? 1;
    const size = GameConfig.sprites.sourceSize * scale * pulse * camera.zoom;
    const screen = camera.worldToScreen(entity.x, entity.y);
    if (options.shadow !== false) {
      this.ctx.fillStyle = `rgba(0, 0, 0, ${GameConfig.visuals.shadowAlpha})`;
      this.ctx.beginPath();
      this.ctx.ellipse(screen.x, screen.y + size * 0.32, size * 0.28, size * 0.09, 0, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.drawImage(sprite, screen.x - size / 2, screen.y - size / 2, size, size);
  }

  renderPlayer(player, camera) {
    const state = player.currentHealth <= 0
      ? 'death'
      : player.flashTimer > 0
        ? 'hurt'
        : Math.hypot(player.vx, player.vy) > 20
          ? 'walk'
          : 'idle';
    const externalId = `character.kael.${state}`;
    if (!this.renderExternalSprite(externalId, player, camera, GameConfig.player.spriteScale, { pulse: 1 + Math.sin(this.time * 8) * 0.018 })) {
      this.renderSprite(
        this.assetManager.getSprite('player'),
        player,
        camera,
        GameConfig.player.spriteScale,
        { pulse: 1 + Math.sin(this.time * 8) * 0.018 },
      );
    }

    if (player.flashTimer > 0) {
      const screen = camera.worldToScreen(player.x, player.y);
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      this.ctx.beginPath();
      this.ctx.arc(screen.x, screen.y, 62, 0, Math.PI * 2);
      this.ctx.fill();
    }

    this.renderHealthBar(player, camera, -76, 108, 12);
  }

  renderEnemies(enemies, camera) {
    for (const enemy of enemies) {
      const pulse = enemy.isBoss
        ? 1 + Math.sin(this.time * 3) * 0.035
        : 1 + Math.sin(this.time * (enemy.isElite ? 8 : 5) + enemy.x * 0.01) * (enemy.isElite ? 0.04 : 0.025);
      const externalId = enemy.isBoss
        ? `boss.${enemy.type}`
        : enemy.isElite
          ? 'enemy.elite'
          : `enemy.${enemy.type}`;
      if (!this.renderExternalSprite(externalId, enemy, camera, enemy.spriteScale, { pulse })) {
        this.renderSprite(this.assetManager.getSprite(enemy.type), enemy, camera, enemy.spriteScale, { pulse });
      }
      if (enemy.isElite) {
        const screen = camera.worldToScreen(enemy.x, enemy.y);
        this.ctx.strokeStyle = 'rgba(255, 207, 115, 0.75)';
        this.ctx.lineWidth = 4;
        this.ctx.beginPath();
        this.ctx.arc(screen.x, screen.y, enemy.radius + 16, 0, Math.PI * 2);
        this.ctx.stroke();
      }
      if (enemy.flashTimer > 0) {
        const screen = camera.worldToScreen(enemy.x, enemy.y);
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        this.ctx.beginPath();
        this.ctx.arc(screen.x, screen.y, enemy.radius + 10, 0, Math.PI * 2);
        this.ctx.fill();
      }
      if (enemy.currentHealth < enemy.maxHealth) {
        this.renderHealthBar(enemy, camera, -62, 82, 9);
      }
    }
  }

  renderProjectiles(projectiles, camera) {
    for (const projectile of projectiles) {
      if (projectile.type === 'forgePulse' || projectile.type === 'divineForgewave') {
        const screen = camera.worldToScreen(projectile.x, projectile.y);
        this.ctx.strokeStyle = 'rgba(255, 154, 58, 0.58)';
        this.ctx.lineWidth = 8;
        this.ctx.beginPath();
        this.ctx.arc(screen.x, screen.y, projectile.radius, 0, Math.PI * 2);
        this.ctx.stroke();
        continue;
      }

      if (projectile.type === 'celestialSparks' || projectile.type === 'starfallConvergence') {
        const screen = camera.worldToScreen(projectile.x, projectile.y);
        this.ctx.fillStyle = 'rgba(166, 232, 255, 0.72)';
        this.ctx.beginPath();
        this.ctx.arc(screen.x, screen.y, projectile.radius, 0, Math.PI * 2);
        this.ctx.fill();
        continue;
      }

      if (!this.renderExternalSprite(`weapon.${projectile.type}`, projectile, camera, 0.26, { shadow: false })) {
        this.renderSprite(this.assetManager.getSprite(projectile.type), projectile, camera, 0.26);
      }
    }
  }

  renderExternalSprite(assetId, entity, camera, scale = 1, options = {}) {
    const image = this.assetManager.getImage(assetId);
    const definition = this.assetManager.getDefinition(assetId);
    if (!image || !definition) return false;
    const pulse = options.pulse ?? 1;
    const size = GameConfig.sprites.sourceSize * scale * pulse * camera.zoom;
    const screen = camera.worldToScreen(entity.x, entity.y);
    if (options.shadow !== false) {
      this.ctx.fillStyle = `rgba(0, 0, 0, ${GameConfig.visuals.shadowAlpha})`;
      this.ctx.beginPath();
      this.ctx.ellipse(screen.x, screen.y + size * 0.32, size * 0.28, size * 0.09, 0, 0, Math.PI * 2);
      this.ctx.fill();
    }
    return this.animator.draw(this.ctx, image, definition, screen.x, screen.y, size, size, options);
  }

  renderFragments(fragments, camera) {
    for (const fragment of fragments) {
      const pulse = 1 + Math.sin(this.time * 7 + fragment.x) * 0.12;
      if (!this.renderExternalSprite('icon.xpFragment', fragment, camera, fragment.scale, { pulse, shadow: false })) {
        this.renderSprite(
          this.assetManager.getSprite(fragment.sprite),
          fragment,
          camera,
          fragment.scale,
          { pulse, shadow: false },
        );
      }
    }
  }

  renderCoins(coins, camera) {
    for (const coin of coins) {
      const pulse = 0.82 + Math.abs(Math.sin(this.time * 9 + coin.x)) * 0.3;
      if (!this.renderExternalSprite('icon.currency', coin, camera, coin.scale, { pulse, shadow: false })) {
        this.renderSprite(
          this.assetManager.getSprite(coin.sprite),
          coin,
          camera,
          coin.scale,
          { pulse, shadow: false },
        );
      }
    }
  }

  renderChests(chests, camera) {
    for (const chest of chests) {
      const pulse = 1 + Math.sin(chest.age * 7) * 0.04;
      if (!this.renderExternalSprite('icon.chest', chest, camera, chest.scale * pulse)) {
        this.renderSprite(this.assetManager.getSprite(chest.sprite), chest, camera, chest.scale * pulse);
      }
    }
  }

  renderFloatingTexts(floatingTexts, camera) {
    this.ctx.save();
    this.ctx.textAlign = 'center';
    this.ctx.font = 'bold 26px Arial, Helvetica, sans-serif';

    for (const text of floatingTexts) {
      const screen = camera.worldToScreen(text.x, text.y);
      this.ctx.globalAlpha = text.alpha;
      this.ctx.fillStyle = text.color;
      this.ctx.fillText(text.text, screen.x, screen.y);
    }

    this.ctx.restore();
  }

  renderOrbitRunes(positions, camera) {
    for (const rune of positions) {
      const screen = camera.worldToScreen(rune.x, rune.y);
      this.ctx.fillStyle = 'rgba(111, 230, 255, 0.64)';
      this.ctx.strokeStyle = 'rgba(255, 218, 139, 0.9)';
      this.ctx.lineWidth = 4;
      this.ctx.beginPath();
      this.ctx.arc(screen.x, screen.y, rune.radius, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.stroke();
    }
  }

  renderHealthBar(entity, camera, yOffset, width, height) {
    const screen = camera.worldToScreen(entity.x, entity.y);
    const ratio = Math.max(0, entity.currentHealth / entity.maxHealth);
    const x = screen.x - width / 2;
    const y = screen.y + yOffset;

    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    this.ctx.fillRect(x - 2, y - 2, width + 4, height + 4);
    this.ctx.fillStyle = '#321316';
    this.ctx.fillRect(x, y, width, height);
    this.ctx.fillStyle = ratio > 0.35 ? '#f06f43' : '#ff3b35';
    this.ctx.fillRect(x, y, width * ratio, height);
  }

  renderLowHealthWarning(player) {
    const ratio = player.currentHealth / player.maxHealth;
    if (ratio > GameConfig.visuals.lowHealthThreshold) return;
    const alpha = (GameConfig.visuals.lowHealthThreshold - ratio) / GameConfig.visuals.lowHealthThreshold;
    const pulse = 0.42 + Math.sin(this.time * 6) * 0.12;
    const gradient = this.ctx.createRadialGradient(
      GameConfig.resolution.width / 2,
      GameConfig.resolution.height / 2,
      220,
      GameConfig.resolution.width / 2,
      GameConfig.resolution.height / 2,
      980,
    );
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(1, `rgba(150, 12, 20, ${alpha * pulse})`);
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, GameConfig.resolution.width, GameConfig.resolution.height);
  }

  renderContactHint(player, enemies, camera) {
    const touching = enemies.some((enemy) => {
      const dx = player.x - enemy.x;
      const dy = player.y - enemy.y;
      const radius = player.radius + enemy.radius;
      return dx * dx + dy * dy <= radius * radius;
    });

    if (!touching) {
      return;
    }

    const screen = camera.worldToScreen(player.x, player.y);
    this.ctx.strokeStyle = 'rgba(255, 62, 48, 0.9)';
    this.ctx.lineWidth = 6;
    this.ctx.beginPath();
    this.ctx.arc(screen.x, screen.y, 68, 0, Math.PI * 2);
    this.ctx.stroke();
  }
}
