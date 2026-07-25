import { GameConfig } from '../config/GameConfig.js';
import { circleOverlaps, normalize } from '../core/MathUtils.js';

export class CollisionSystem {
  updateProjectiles(projectiles, enemies, hitEnemy) {
    for (const projectile of projectiles) {
      if (!projectile.active) {
        continue;
      }

      for (const enemy of enemies) {
        if (!enemy.active || !projectile.canHit(enemy) || !circleOverlaps(projectile, enemy)) {
          continue;
        }

        hitEnemy(enemy, projectile.damage, projectile.x, projectile.y, projectile);
        projectile.recordHit(enemy);

        break;
      }
    }
  }

  updatePlayerContact(player, enemies) {
    for (const enemy of enemies) {
      if (!enemy.active || !circleOverlaps(player, enemy)) {
        continue;
      }

      const damaged = player.takeDamage(enemy.damage);
      if (!damaged) {
        continue;
      }

      const direction = normalize(player.x - enemy.x, player.y - enemy.y);
      player.vx += direction.x * GameConfig.combat.knockbackForce * 0.65;
      player.vy += direction.y * GameConfig.combat.knockbackForce * 0.65;
      return enemy.damage;
    }

    return 0;
  }
}
