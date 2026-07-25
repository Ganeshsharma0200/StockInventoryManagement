import { GameConfig } from '../config/GameConfig.js';
import { AssetManager } from './AssetManager.js';
import { Camera } from './Camera.js';
import { Input } from './Input.js';
import { Player } from '../entities/Player.js';
import { Renderer } from '../systems/Renderer.js';
import { UISystem } from '../systems/UISystem.js';
import { WeaponSystem } from '../systems/WeaponSystem.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { UpgradeSystem } from '../systems/UpgradeSystem.js';
import { PassiveSystem } from '../systems/PassiveSystem.js';
import { WaveDirector } from '../systems/WaveDirector.js';
import { BossManager } from '../systems/BossManager.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { FloatingText } from '../entities/FloatingText.js';
import { SoulFragment } from '../entities/SoulFragment.js';
import { Coin } from '../entities/Coin.js';
import { RelicChest } from '../entities/RelicChest.js';
import { WeaponEvolutions } from '../data/WeaponEvolutions.js';
import { chooseWeighted, circleOverlaps, normalize } from './MathUtils.js';
import { World } from '../world/World.js';
import { ParticleSystem } from '../effects/ParticleSystem.js';
import { AudioManager } from '../audio/AudioManager.js';
import { AchievementSystem } from '../systems/AchievementSystem.js';
import { StatisticsSystem } from '../systems/StatisticsSystem.js';
import { DailyChallengeSystem } from '../systems/DailyChallengeSystem.js';
import { LeaderboardSystem } from '../systems/LeaderboardSystem.js';
import { HeroManager } from '../systems/HeroManager.js';
import { PrestigeSystem } from '../systems/PrestigeSystem.js';
import { WorldEventSystem } from '../systems/WorldEventSystem.js';
import { MobileInput } from '../mobile/MobileInput.js';
import { Haptics } from '../mobile/Haptics.js';
import { MonetizationManager } from '../monetization/MonetizationManager.js';
import { AnalyticsManager } from '../analytics/AnalyticsManager.js';

const FORGE_UPGRADE_IDS = [
  'reinforcedSoul',
  'empoweredEmbers',
  'swiftWanderer',
  'soulAttraction',
  'arcaneWisdom',
  'prosperityRune',
];

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.canvas.width = GameConfig.resolution.width;
    this.canvas.height = GameConfig.resolution.height;

    this.input = new Input();
    this.input.bindCanvas(canvas);
    this.camera = new Camera();
    this.assets = new AssetManager();
    this.assets.loadAll();
    this.renderer = new Renderer(this.ctx, this.assets);
    this.ui = new UISystem(this.ctx, this.assets);
    this.saveSystem = new SaveSystem();
    this.audio = new AudioManager(this.saveSystem, this.assets);
    this.achievements = new AchievementSystem(this.saveSystem);
    this.statistics = new StatisticsSystem(this.saveSystem);
    this.daily = new DailyChallengeSystem(this.saveSystem);
    this.leaderboards = new LeaderboardSystem(this.saveSystem);
    this.heroManager = new HeroManager(this.saveSystem);
    this.prestige = new PrestigeSystem(this.saveSystem);
    this.monetization = new MonetizationManager();
    this.analytics = new AnalyticsManager();
    this.mobileInput = new MobileInput(canvas, this.input, this.saveSystem);
    this.world = new World();
    this.particles = new ParticleSystem();
    this.particles.setGraphicsQuality(this.saveSystem.data.settings.graphics);
    this.bindAudioUnlock();

    this.lastTimestamp = 0;
    this.lastFrameRenderTime = 0;
    this.fps = 0;
    this.fpsSmoothing = 0.9;
    this.gameState = GameConfig.states.menu;
    this.initializeRunObjects();
  }

  bindAudioUnlock() {
    const unlock = () => {
      if (this.gameState === GameConfig.states.menu) {
        this.audio.playMusic('mainMenu', { fadeSeconds: 0.1, restart: true });
      }
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
  }

  initializeRunObjects() {
    this.player = new Player();
    this.player.applyRunBonuses(this.saveSystem.data.upgradeLevels);
    this.applyHeroTrait();
    this.enemies = [];
    this.projectiles = [];
    this.fragments = [];
    this.coins = [];
    this.chests = [];
    this.floatingTexts = [];
    this.particles = new ParticleSystem();
    this.particles.setGraphicsQuality(this.saveSystem.data.settings.graphics);
    this.passiveSystem = new PassiveSystem();
    this.weaponSystem = new WeaponSystem(this.projectiles, this.heroManager.selectedHero.startingWeapon);
    this.collisionSystem = new CollisionSystem();
    this.upgradeSystem = new UpgradeSystem(this.weaponSystem, this.passiveSystem);
    this.waveDirector = new WaveDirector(this.enemies);
    this.bossManager = new BossManager(this.enemies);
    this.levelUpChoices = [];
    this.pendingLevelUps = 0;
    this.chestReward = null;
    this.runDeposited = false;
    this.heat = 0;
    this.debugVisible = this.debugVisible || false;
    this.worldEvents = new WorldEventSystem();
    this.meteorTimer = 0;
    this.stats = {
      survivalTime: 0,
      killCount: 0,
      bossesDefeated: 0,
      coinsEarned: this.player.startingCoins || 0,
      evolutionsObtained: 0,
      chestsOpened: 0,
      highestHeat: 0,
      firstEvolutionTime: null,
      heroId: this.heroManager.selectedHero.id,
    };
  }

  applyHeroTrait() {
    const trait = this.heroManager.selectedHero.trait;
    this.player.permanentDamageBonus = (this.player.permanentDamageBonus || 0) + (trait.damageBonus || 0);
    this.player.permanentXpBonus = (this.player.permanentXpBonus || 0) + (trait.xpBonus || 0);
    this.player.baseMaxHealth += trait.maxHealthBonus || 0;
    this.player.baseMoveSpeed *= 1 + (trait.moveSpeedBonus || 0);
    this.player.heroCooldownReduction = trait.cooldownReduction || 0;
    this.player.recalculateStats();
  }

  start() {
    requestAnimationFrame((timestamp) => this.loop(timestamp));
  }

  loop(timestamp) {
    const targetFps = this.saveSystem?.data?.settings?.targetFps || 60;
    const minFrameMs = 1000 / targetFps;
    if (this.lastFrameRenderTime > 0 && timestamp - this.lastFrameRenderTime < minFrameMs * 0.92) {
      requestAnimationFrame((nextTimestamp) => this.loop(nextTimestamp));
      return;
    }
    this.lastFrameRenderTime = timestamp;
    const deltaTime = this.getDeltaTime(timestamp);
    this.update(deltaTime);
    this.render();
    this.input.endFrame();
    requestAnimationFrame((nextTimestamp) => this.loop(nextTimestamp));
  }

  getDeltaTime(timestamp) {
    if (this.lastTimestamp === 0) {
      this.lastTimestamp = timestamp;
      return 0;
    }

    const deltaTime = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
    this.lastTimestamp = timestamp;
    if (deltaTime > 0) {
      const instantFps = 1 / deltaTime;
      this.fps = this.fps === 0 ? instantFps : this.fps * this.fpsSmoothing + instantFps * (1 - this.fpsSmoothing);
    }
    return deltaTime;
  }

  update(deltaTime) {
    if (this.input.wasActionPressed('mute')) {
      this.audio.toggleMute();
    }
    if (this.input.wasActionPressed('debug')) {
      this.debugVisible = !this.debugVisible;
    }

    if (this.gameState === GameConfig.states.menu) {
      this.audio.playMusic('mainMenu');
      this.updateMenu();
      return;
    }

    if (this.gameState === GameConfig.states.forge) {
      this.updateForge();
      return;
    }
    if (this.gameState === GameConfig.states.profile) {
      this.updateSimpleBackMenu();
      return;
    }
    if (this.gameState === GameConfig.states.settings) {
      this.updateSettings();
      return;
    }
    if (this.gameState === GameConfig.states.heroSelect) {
      this.updateHeroSelect();
      return;
    }

    if (this.gameState === GameConfig.states.gameOver) {
      this.audio.playMusic('gameOver');
      this.updateGameOver();
      return;
    }

    if (this.gameState === GameConfig.states.levelUp) {
      this.updateLevelUpInput();
      return;
    }

    if (this.gameState === GameConfig.states.chestReward) {
      this.updateChestRewardInput();
      return;
    }

    this.input.consumeClicks();
    if (this.bossManager.getActiveBoss()) this.audio.playMusic('boss');
    else this.audio.playMusic('ashlands');
    this.stats.survivalTime += deltaTime;
    this.heat = Math.max(0, this.heat - GameConfig.heat.decayPerSecond * deltaTime);
    this.stats.highestHeat = Math.max(this.stats.highestHeat, this.heat);
    this.player.recalculateStats(this.passiveSystem.getStatModifiers());
    if (this.player.heroCooldownReduction) {
      this.player.weaponCooldownMultiplier = Math.max(0.25, this.player.weaponCooldownMultiplier - this.player.heroCooldownReduction);
    }
    this.player.update(deltaTime, this.input);
    this.camera.follow(this.player);
    this.camera.update(deltaTime);

    const heatRatio = this.heat / GameConfig.heat.max;
    const pressureHeatRatio = Math.min(1, heatRatio + (this.worldEvents.active?.id === 'corruptionSurge' ? 0.28 : 0));
    this.waveDirector.update(deltaTime, this.camera, this.stats.survivalTime, pressureHeatRatio);
    this.bossManager.update(this.stats.survivalTime, this.camera);
    this.bossManager.enemies = this.enemies;
    const event = this.worldEvents.update(deltaTime);
    if (event) this.waveDirector.announcement = event.name;
    this.updateWorldEventEffects(deltaTime);

    this.weaponSystem.update(deltaTime, {
      player: this.player,
      enemies: this.enemies,
      projectiles: this.projectiles,
      audio: this.audio,
      hitEnemy: (enemy, damage, sourceX, sourceY, source) => this.hitEnemy(enemy, damage, sourceX, sourceY, source),
    });

    for (const enemy of this.enemies) enemy.update(deltaTime, this.player);
    for (const projectile of this.projectiles) projectile.update(deltaTime);
    for (const text of this.floatingTexts) text.update(deltaTime);
    for (const chest of this.chests) chest.update(deltaTime);
    this.particles.update(deltaTime);

    this.updateFragments(deltaTime);
    this.updateCoins(deltaTime);
    this.updateChestPickup();
    this.collisionSystem.updateProjectiles(
      this.projectiles,
      this.enemies,
      (enemy, damage, sourceX, sourceY, source) => this.hitEnemy(enemy, damage, sourceX, sourceY, source),
    );

    const contactDamage = this.collisionSystem.updatePlayerContact(this.player, this.enemies);
    if (contactDamage > 0) {
      this.shakeCamera(GameConfig.combat.screenShakeStrength, GameConfig.combat.screenShakeDuration);
      this.audio.play('damage');
    }

    if (this.player.currentHealth <= 0) {
      this.endRun();
    }

    this.cleanupEntities();
  }

  updateWorldEventEffects(deltaTime) {
    if (this.worldEvents.active?.id !== 'meteorShower') return;
    this.meteorTimer -= deltaTime;
    if (this.meteorTimer > 0) return;
    this.meteorTimer = 0.45;
    const target = this.enemies.find((enemy) => enemy.active);
    if (!target) return;
    this.hitEnemy(target, 18, target.x - 40, target.y - 40, { type: 'meteor' });
    this.particles.burst(target.x, target.y, { count: 18, color: '#ffb45c', minSpeed: 120, maxSpeed: 320 });
  }

  updateMenu() {
    const clicks = this.input.consumeClicks();
    if (clicks.length > 0) this.audio.playMusic('mainMenu', { fadeSeconds: 0.2, restart: true });
    for (const click of clicks) {
      const choice = this.ui.getChoiceAt(click.x, click.y);
      if (choice === 0) this.gameState = GameConfig.states.heroSelect;
      if (choice === 1) this.gameState = GameConfig.states.forge;
      if (choice === 2 && window.confirm('Reset all Soulforge save progress?')) {
        this.saveSystem.reset();
        this.achievements = new AchievementSystem(this.saveSystem);
        this.statistics = new StatisticsSystem(this.saveSystem);
        this.daily = new DailyChallengeSystem(this.saveSystem);
        this.leaderboards = new LeaderboardSystem(this.saveSystem);
        this.heroManager = new HeroManager(this.saveSystem);
        this.prestige = new PrestigeSystem(this.saveSystem);
      }
      if (choice === 3) this.gameState = GameConfig.states.profile;
      if (choice === 6) this.gameState = GameConfig.states.settings;
      if (choice === 7) this.saveSystem.save();
    }
    if (this.input.wasActionPressed('confirm')) this.gameState = GameConfig.states.heroSelect;
  }

  updateSimpleBackMenu() {
    for (const click of this.input.consumeClicks()) {
      if (this.ui.getChoiceAt(click.x, click.y) === 20) {
        this.gameState = GameConfig.states.menu;
      }
    }
    if (this.input.wasActionPressed('back') || this.input.wasActionPressed('confirm')) {
      this.gameState = GameConfig.states.menu;
    }
  }

  updateSettings() {
    for (const click of this.input.consumeClicks()) {
      const choice = this.ui.getChoiceAt(click.x, click.y);
      if (choice === 20) {
        this.gameState = GameConfig.states.menu;
        continue;
      }
      this.applySettingsChoice(choice);
    }
    if (this.input.wasActionPressed('back')) {
      this.gameState = GameConfig.states.menu;
    }
  }

  applySettingsChoice(choice) {
    const settings = this.saveSystem.data.settings;
    const cycle = (values, current) => values[(values.indexOf(current) + 1) % values.length] || values[0];
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    let changed = true;

    if (choice === 30) {
      settings.graphics = cycle(['low', 'medium', 'high'], settings.graphics);
      this.particles.setGraphicsQuality(settings.graphics);
    }
    else if (choice === 31) settings.targetFps = cycle([30, 60, 120], settings.targetFps);
    else if (choice === 32) settings.joystickSize = clamp((settings.joystickSize || 92) - 8, 64, 140);
    else if (choice === 33) settings.joystickSize = clamp((settings.joystickSize || 92) + 8, 64, 140);
    else if (choice === 34) settings.screenShake = !settings.screenShake;
    else if (choice === 35) settings.vibration = !settings.vibration;
    else if (choice === 36) settings.uiScale = Number(clamp((settings.uiScale || 1) - 0.1, 0.8, 1.3).toFixed(1));
    else if (choice === 37) settings.uiScale = Number(clamp((settings.uiScale || 1) + 0.1, 0.8, 1.3).toFixed(1));
    else if (choice === 38) settings.colorblind = !settings.colorblind;
    else if (choice === 39) this.audio.toggleMute();
    else if (choice === 40) this.audio.setVolumes({ music: clamp((settings.musicVolume ?? 0.55) - 0.1, 0, 1) });
    else if (choice === 41) this.audio.setVolumes({ music: clamp((settings.musicVolume ?? 0.55) + 0.1, 0, 1) });
    else if (choice === 42) this.audio.setVolumes({ sfx: clamp((settings.effectsVolume ?? 1) - 0.1, 0, 1) });
    else if (choice === 43) this.audio.setVolumes({ sfx: clamp((settings.effectsVolume ?? 1) + 0.1, 0, 1) });
    else if (choice === 44) this.audio.setVolumes({ master: clamp((settings.audioVolume ?? GameConfig.audio.masterVolume) - 0.1, 0, 1) });
    else if (choice === 45) this.audio.setVolumes({ master: clamp((settings.audioVolume ?? GameConfig.audio.masterVolume) + 0.1, 0, 1) });
    else changed = false;

    if (changed) {
      this.saveSystem.save();
    }
  }

  updateHeroSelect() {
    for (const click of this.input.consumeClicks()) {
      const choice = this.ui.getChoiceAt(click.x, click.y);
      if (choice >= 0 && choice < 20) {
        const ids = Object.keys(this.saveSystem.data.heroes.progress);
        if (this.heroManager.select(ids[choice])) this.startRun();
      }
      if (choice === 20) this.gameState = GameConfig.states.menu;
    }
    if (this.input.wasActionPressed('back')) this.gameState = GameConfig.states.menu;
  }

  updateForge() {
    for (const click of this.input.consumeClicks()) {
      const choice = this.ui.getChoiceAt(click.x, click.y);
      if (choice >= 0 && choice < FORGE_UPGRADE_IDS.length) {
        this.saveSystem.buyUpgrade(FORGE_UPGRADE_IDS[choice]);
      }
      if (choice === 20) this.gameState = GameConfig.states.menu;
    }
    if (this.input.wasActionPressed('back')) this.gameState = GameConfig.states.menu;
  }

  updateGameOver() {
    this.input.consumeClicks();
    if (this.input.wasActionPressed('restart') || this.input.wasActionPressed('confirm')) {
      this.gameState = GameConfig.states.menu;
    }
  }

  startRun() {
    this.initializeRunObjects();
    this.audio.stopMusic({ fadeSeconds: 0.25 });
    this.gameState = GameConfig.states.playing;
  }

  endRun() {
    this.gameState = GameConfig.states.gameOver;
    if (!this.runDeposited) {
      this.saveSystem.depositRun(this.stats);
      this.statistics.recordRun(this.stats, this.player);
      this.leaderboards.recordRun(this.stats, this.player);
      this.heroManager.recordRun(this.stats.heroId, this.stats);
      this.heroManager.evaluateUnlocks(this.saveSystem.data.statistics);
      this.prestige.evaluateUnlocks(this.saveSystem.data.statistics);
      this.daily.evaluateRun(this.stats, this.player);
      this.achievements.evaluateRun(this.stats, this.player, this.saveSystem.data);
      this.runDeposited = true;
      this.audio.play('gameOver');
    }
  }

  updateFragments(deltaTime) {
    let xpGained = 0;
    for (const fragment of this.fragments) {
      xpGained += fragment.update(deltaTime, this.player);
    }

    if (xpGained <= 0) return;
    this.particles.burst(this.player.x, this.player.y, { count: 6, color: '#55d8ff', minSpeed: 30, maxSpeed: 130, maxLife: 0.42 });
    this.audio.play('xp');
    const eventXp = this.worldEvents.active?.id === 'soulStorm' ? 2 : 1;
    const levelsGained = this.player.addXp(xpGained * eventXp * (1 + (this.heat / GameConfig.heat.max) * GameConfig.heat.xpBonus));
    if (levelsGained > 0) {
      this.pendingLevelUps += levelsGained;
      this.particles.burst(this.player.x, this.player.y, { count: 44, color: '#fff0a5', minSpeed: 140, maxSpeed: 390, maxLife: 0.9 });
      this.shakeCamera(8, 0.18);
      this.audio.play('levelUp');
      this.openLevelUp();
    }
  }

  updateCoins(deltaTime) {
    let coinGain = 0;
    for (const coin of this.coins) {
      coinGain += coin.update(deltaTime, this.player);
    }
    if (coinGain > 0) {
    this.stats.coinsEarned += coinGain;
      this.particles.burst(this.player.x, this.player.y, { count: 8, color: '#ffd45c', minSpeed: 40, maxSpeed: 150 });
      this.audio.play('coin');
    }
  }

  updateChestPickup() {
    for (const chest of this.chests) {
      if (chest.active && circleOverlaps(this.player, chest)) {
        chest.destroy();
        this.openChestReward();
        return;
      }
    }
  }

  updateLevelUpInput() {
    let selectedIndex = -1;
    if (this.input.wasActionPressed('choice1')) selectedIndex = 0;
    else if (this.input.wasActionPressed('choice2')) selectedIndex = 1;
    else if (this.input.wasActionPressed('choice3')) selectedIndex = 2;

    for (const click of this.input.consumeClicks()) {
      const clickChoice = this.ui.getChoiceAt(click.x, click.y);
      if (clickChoice >= 0) selectedIndex = clickChoice;
    }

    if (selectedIndex >= 0) this.applyLevelUpChoice(selectedIndex);
  }

  updateChestRewardInput() {
    const clicked = this.input.consumeClicks().length > 0;
    if (clicked || this.input.wasActionPressed('confirm')) {
      this.chestReward = null;
      this.gameState = GameConfig.states.playing;
    }
  }

  openLevelUp() {
    this.levelUpChoices = this.upgradeSystem.getChoices(3);
    this.gameState = GameConfig.states.levelUp;
  }

  applyLevelUpChoice(index) {
    const choice = this.levelUpChoices[index];
    if (!choice) return;
    choice.apply(this.player);
    this.player.recalculateStats(this.passiveSystem.getStatModifiers());
    this.pendingLevelUps = Math.max(0, this.pendingLevelUps - 1);
    if (this.pendingLevelUps > 0) {
      this.openLevelUp();
      return;
    }
    this.levelUpChoices = [];
    this.gameState = GameConfig.states.playing;
  }

  openChestReward() {
    this.stats.chestsOpened += 1;
    this.saveSystem.data.statistics.totalChestsOpened = (this.saveSystem.data.statistics.totalChestsOpened || 0) + 1;
    const evolution = this.tryEvolutionReward();
    if (evolution) {
      this.chestReward = evolution;
    } else {
      this.chestReward = this.applyNormalChestReward();
    }
    this.shakeCamera(16, 0.24);
    this.particles.burst(this.player.x, this.player.y, { count: 28, color: evolution ? '#fff0a5' : '#ffb45c', minSpeed: 120, maxSpeed: 360 });
    this.audio.play(evolution ? 'evolution' : 'chest');
    this.gameState = GameConfig.states.chestReward;
  }

  tryEvolutionReward() {
    const valid = WeaponEvolutions.filter((evolution) => {
      const weapon = this.weaponSystem.getWeapon(evolution.baseWeapon);
      return weapon && weapon.level >= weapon.maxLevel && this.passiveSystem.owns(evolution.requiredPassive);
    });
    if (valid.length === 0) return null;

    const evolution = valid[Math.floor(Math.random() * valid.length)];
    const replaced = this.weaponSystem.replaceWeapon(evolution.baseWeapon, evolution.evolvedWeapon);
    if (!replaced) return null;
    this.stats.evolutionsObtained += 1;
    this.stats.firstEvolutionTime ||= this.stats.survivalTime;
    this.pulseHaptics([20, 40, 20]);
    return {
      evolution: true,
      name: evolution.name,
      description: evolution.description,
    };
  }

  applyNormalChestReward() {
    const weapon = this.weaponSystem.weapons.find((item) => item.level < item.maxLevel && !item.evolved);
    if (weapon && Math.random() < 0.45) {
      weapon.upgrade();
      return { name: `${weapon.name} upgraded`, description: 'A relic reforged one of your weapons.' };
    }

    const passive = this.passiveSystem.passives.find((item) => item.level < item.maxLevel);
    if (passive && Math.random() < 0.65) {
      passive.upgrade();
      this.player.recalculateStats(this.passiveSystem.getStatModifiers());
      return { name: `${passive.name} upgraded`, description: 'A relic strengthened one of your passives.' };
    }

    if (Math.random() < 0.5) {
      this.player.heal(GameConfig.chests.healAmount);
      return { name: 'Soul Restoration', description: `Restored ${GameConfig.chests.healAmount} HP.` };
    }

    this.stats.coinsEarned += GameConfig.chests.coinReward;
    return { name: `Sealed ${GameConfig.resources.currencyName}`, description: `Gained ${GameConfig.chests.coinReward} ${GameConfig.resources.currencyName}.` };
  }

  hitEnemy(enemy, damage, sourceX, sourceY, source = null) {
    const direction = normalize(enemy.x - sourceX, enemy.y - sourceY);
    enemy.takeDamage(damage);
    enemy.applyKnockback(direction.x, direction.y, GameConfig.combat.knockbackForce);
    this.particles.burst(enemy.x, enemy.y, { count: enemy.isBoss ? 10 : 4, color: enemy.isBoss ? '#d7a8ff' : '#ffb45c', minSpeed: 30, maxSpeed: 140, maxLife: 0.42 });
    this.audio.play('hit');
    this.floatingTexts.push(new FloatingText({
      x: enemy.x,
      y: enemy.y - enemy.radius,
      text: `${Math.round(damage)}`,
      color: enemy.isBoss ? '#e8c2ff' : '#fff3bd',
    }));

    if (source?.type === 'divineForgewave') {
      this.player.heal(1);
    }

    if (!enemy.active) {
      this.handleEnemyDeath(enemy);
    }
  }

  handleEnemyDeath(enemy) {
    this.stats.killCount += 1;
    this.audio.play(enemy.isBoss ? 'bossDeath' : 'death');
    this.particles.burst(enemy.x, enemy.y, { count: enemy.isBoss ? 46 : 18, color: enemy.isBoss ? '#c18cff' : '#f47b45', minSpeed: 80, maxSpeed: enemy.isBoss ? 420 : 260 });
    this.heat = Math.min(GameConfig.heat.max, this.heat + (enemy.isBoss ? GameConfig.heat.bossKillGain : GameConfig.heat.gainPerKill));
    this.dropSoulFragment(enemy);
    this.tryDropCoin(enemy);

    if (enemy.isBoss) {
      this.stats.bossesDefeated += 1;
      this.chests.push(new RelicChest({ x: enemy.x, y: enemy.y }));
      this.shakeCamera(22, 0.34);
      this.pulseHaptics(30);
    }
  }

  shakeCamera(strength, duration) {
    if (this.saveSystem.data.settings.screenShake === false) return;
    this.camera.shake(strength, duration);
  }

  pulseHaptics(pattern) {
    if (this.saveSystem.data.settings.vibration === false) return;
    Haptics.pulse(pattern);
  }

  dropSoulFragment(enemy) {
    const drops = Object.entries(enemy.xpDrop).map(([tier, weight]) => ({ tier, weight }));
    const drop = chooseWeighted(drops, (entry) => entry.weight);
    this.fragments.push(new SoulFragment({ x: enemy.x, y: enemy.y, tier: drop.tier }));
  }

  tryDropCoin(enemy) {
    const heatRatio = this.heat / GameConfig.heat.max;
    const chance = (enemy.coinChance ?? GameConfig.coins.baseDropChance) * (1 + heatRatio * GameConfig.heat.coinChanceBonus + this.player.luckBonus);
    if (Math.random() < chance) {
      this.coins.push(new Coin({ x: enemy.x + 18, y: enemy.y - 18 }));
    }
  }

  cleanupEntities() {
    const bounds = this.camera.getBounds(GameConfig.enemies.despawnDistance);
    const projectileBounds = this.camera.getBounds(GameConfig.combat.projectileMaxDistanceFromCamera);
    this.enemies = this.enemies.filter((enemy) => (
      enemy.active && (enemy.isBoss || (enemy.x >= bounds.left && enemy.x <= bounds.right && enemy.y >= bounds.top && enemy.y <= bounds.bottom))
    ));
    this.projectiles = this.projectiles.filter((projectile) => (
      projectile.active && projectile.x >= projectileBounds.left && projectile.x <= projectileBounds.right && projectile.y >= projectileBounds.top && projectile.y <= projectileBounds.bottom
    ));
    this.fragments = this.fragments.filter((fragment) => fragment.active);
    this.coins = this.coins.filter((coin) => coin.active);
    this.chests = this.chests.filter((chest) => chest.active);
    this.floatingTexts = this.floatingTexts.filter((text) => text.active);
    this.weaponSystem.projectiles = this.projectiles;
    this.waveDirector.enemies = this.enemies;
    this.bossManager.enemies = this.enemies;
  }

  render() {
    this.renderer.clear();
    this.world.setBiomeByTime(this.stats.survivalTime);
    this.renderer.setTime(this.stats.survivalTime + performance.now() * 0.001);
    this.renderer.renderWorld(this.world, this.camera);
    this.renderer.renderFragments(this.fragments, this.camera);
    this.renderer.renderCoins(this.coins, this.camera);
    this.renderer.renderChests(this.chests, this.camera);
    this.renderer.renderProjectiles(this.projectiles, this.camera);
    this.renderer.renderOrbitRunes(this.weaponSystem.getOrbitPositions(this.player), this.camera);
    this.renderer.renderEnemies(this.enemies, this.camera);
    this.renderer.renderPlayer(this.player, this.camera);
    this.particles.render(this.ctx, this.camera);
    this.renderer.renderFloatingTexts(this.floatingTexts, this.camera);
    if (this.gameState === GameConfig.states.playing) {
      this.renderer.renderLowHealthWarning(this.player);
    }
    this.ui.render({
      fps: this.fps,
      player: this.player,
      survivalTime: this.stats.survivalTime,
      enemyCount: this.enemies.length,
      projectileCount: this.projectiles.length,
      fragmentCount: this.fragments.length,
      killCount: this.stats.killCount,
      weapons: this.weaponSystem.weapons,
      passives: this.passiveSystem.passives,
      heat: this.heat,
      stage: this.waveDirector.currentStage.stage,
      boss: this.bossManager.getActiveBoss(),
      saveData: this.saveSystem.data,
      runStats: this.stats,
      chestReward: this.chestReward,
      announcement: this.waveDirector.announcementTimer > 0 ? this.waveDirector.announcement : '',
      gameState: this.gameState,
      levelUpChoices: this.levelUpChoices,
      muted: this.audio.muted,
      achievements: this.saveSystem.data.achievements,
      daily: this.saveSystem.data.daily,
      records: this.saveSystem.data.records,
      heroes: this.saveSystem.data.heroes,
      selectedHero: this.heroManager.selectedHero,
      debugVisible: this.debugVisible,
      particleCount: this.particles.particles.length,
      worldEvent: this.worldEvents.active,
    });
  }
}
