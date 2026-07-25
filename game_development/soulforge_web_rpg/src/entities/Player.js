import { GameConfig } from '../config/GameConfig.js';
import { BaseEntity } from './BaseEntity.js';

export class Player extends BaseEntity {
  constructor() {
    super({
      x: GameConfig.player.startX,
      y: GameConfig.player.startY,
      radius: GameConfig.player.radius,
    });

    this.moveSpeed = GameConfig.player.moveSpeed;
    this.baseMoveSpeed = GameConfig.player.moveSpeed;
    this.baseMaxHealth = GameConfig.player.maxHealth;
    this.basePickupRadius = GameConfig.player.pickupRadius;
    this.baseMagnetRadius = GameConfig.player.magnetRadius;
    this.maxHealth = GameConfig.player.maxHealth;
    this.currentHealth = this.maxHealth;
    this.damageCooldown = GameConfig.player.damageCooldown;
    this.invulnerabilityTimer = 0;
    this.flashTimer = 0;
    this.level = 1;
    this.currentXp = 0;
    this.xpRequired = this.getXpRequiredForLevel(this.level);
    this.pickupRadius = GameConfig.player.pickupRadius;
    this.magnetRadius = GameConfig.player.magnetRadius;
    this.weaponDamageMultiplier = 1;
    this.weaponCooldownMultiplier = 1;
    this.projectileSpeedMultiplier = 1;
    this.xpMultiplier = 1;
    this.luckBonus = 0;
    this.weapons = ['emberShard'];
  }

  update(deltaTime, input) {
    const move = input.getMovementVector();
    const targetVx = move.x * this.moveSpeed;
    const targetVy = move.y * this.moveSpeed;
    const acceleration = move.x !== 0 || move.y !== 0
      ? GameConfig.player.acceleration
      : GameConfig.player.deceleration;

    this.vx = this.moveToward(this.vx, targetVx, acceleration * deltaTime);
    this.vy = this.moveToward(this.vy, targetVy, acceleration * deltaTime);

    super.update(deltaTime);

    this.invulnerabilityTimer = Math.max(0, this.invulnerabilityTimer - deltaTime);
    this.flashTimer = Math.max(0, this.flashTimer - deltaTime);
  }

  moveToward(current, target, maxDelta) {
    if (Math.abs(target - current) <= maxDelta) {
      return target;
    }

    return current + Math.sign(target - current) * maxDelta;
  }

  takeDamage(amount) {
    if (this.invulnerabilityTimer > 0 || this.currentHealth <= 0) {
      return false;
    }

    this.currentHealth = Math.max(0, this.currentHealth - amount);
    this.invulnerabilityTimer = this.damageCooldown;
    this.flashTimer = GameConfig.player.flashDuration;
    return true;
  }

  heal(amount) {
    this.currentHealth = Math.min(this.maxHealth, this.currentHealth + amount);
  }

  addMaxHealth(amount) {
    this.maxHealth += amount;
    this.currentHealth = Math.min(this.maxHealth, this.currentHealth + amount);
  }

  applyRunBonuses(permanentLevels = {}) {
    this.baseMaxHealth = GameConfig.player.maxHealth + (permanentLevels.reinforcedSoul || 0) * 5;
    this.baseMoveSpeed = GameConfig.player.moveSpeed * (1 + (permanentLevels.swiftWanderer || 0) * 0.03);
    this.basePickupRadius = GameConfig.player.pickupRadius * (1 + (permanentLevels.soulAttraction || 0) * 0.05);
    this.baseMagnetRadius = GameConfig.player.magnetRadius * (1 + (permanentLevels.soulAttraction || 0) * 0.05);
    this.permanentDamageBonus = (permanentLevels.empoweredEmbers || 0) * 0.05;
    this.permanentXpBonus = (permanentLevels.arcaneWisdom || 0) * 0.05;
    this.startingCoins = (permanentLevels.prosperityRune || 0) * 5;
    this.recalculateStats();
    this.currentHealth = this.maxHealth;
  }

  recalculateStats(passiveModifiers = {}) {
    const previousMax = this.maxHealth || this.baseMaxHealth;
    this.maxHealth = Math.round(this.baseMaxHealth + (passiveModifiers.maxHealthBonus || 0));
    this.currentHealth = Math.min(this.currentHealth + Math.max(0, this.maxHealth - previousMax), this.maxHealth);
    this.moveSpeed = this.baseMoveSpeed * (1 + (passiveModifiers.moveSpeedBonus || 0));
    this.pickupRadius = this.basePickupRadius * (1 + (passiveModifiers.pickupBonus || 0));
    this.magnetRadius = this.baseMagnetRadius * (1 + (passiveModifiers.magnetBonus || 0));
    this.weaponDamageMultiplier = 1 + (this.permanentDamageBonus || 0) + (passiveModifiers.damageBonus || 0);
    this.weaponCooldownMultiplier = Math.max(0.25, 1 - (passiveModifiers.cooldownReduction || 0));
    this.xpMultiplier = 1 + (this.permanentXpBonus || 0);
    this.luckBonus = passiveModifiers.luckBonus || 0;
  }

  addXp(amount) {
    this.currentXp += Math.round(amount * this.xpMultiplier);
    let levelsGained = 0;

    while (this.currentXp >= this.xpRequired) {
      this.currentXp -= this.xpRequired;
      this.level += 1;
      levelsGained += 1;
      this.xpRequired = this.getXpRequiredForLevel(this.level);
    }

    return levelsGained;
  }

  getXpRequiredForLevel(level) {
    return Math.floor(
      GameConfig.xp.baseRequirement * Math.pow(GameConfig.xp.growth, level - 1)
      + GameConfig.xp.flatIncrease * (level - 1),
    );
  }

  reset() {
    this.x = GameConfig.player.startX;
    this.y = GameConfig.player.startY;
    this.vx = 0;
    this.vy = 0;
    this.moveSpeed = GameConfig.player.moveSpeed;
    this.baseMoveSpeed = GameConfig.player.moveSpeed;
    this.baseMaxHealth = GameConfig.player.maxHealth;
    this.basePickupRadius = GameConfig.player.pickupRadius;
    this.baseMagnetRadius = GameConfig.player.magnetRadius;
    this.maxHealth = this.baseMaxHealth;
    this.currentHealth = this.maxHealth;
    this.invulnerabilityTimer = 0;
    this.flashTimer = 0;
    this.level = 1;
    this.currentXp = 0;
    this.xpRequired = this.getXpRequiredForLevel(this.level);
    this.pickupRadius = GameConfig.player.pickupRadius;
    this.magnetRadius = GameConfig.player.magnetRadius;
    this.weaponDamageMultiplier = 1;
    this.weaponCooldownMultiplier = 1;
    this.projectileSpeedMultiplier = 1;
    this.xpMultiplier = 1;
    this.luckBonus = 0;
    this.permanentDamageBonus = 0;
    this.permanentXpBonus = 0;
    this.startingCoins = 0;
    this.weapons = ['emberShard'];
    this.active = true;
  }
}
