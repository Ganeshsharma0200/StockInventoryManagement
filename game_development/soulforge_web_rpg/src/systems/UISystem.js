import { GameConfig } from '../config/GameConfig.js';
import { HeroDefinitions } from '../data/Heroes.js';
import { AchievementDefinitions } from './AchievementSystem.js';
import { Version } from '../config/Version.js';

export class UISystem {
  constructor(ctx, assetManager = null) {
    this.ctx = ctx;
    this.assetManager = assetManager;
    this.choiceRects = [];
    this.menuVideo = null;
    this.lastMenuVideo = null;
  }

  render({
    fps,
    player,
    survivalTime,
    enemyCount,
    projectileCount,
    fragmentCount,
    killCount,
    weapons,
    passives,
    heat,
    stage,
    boss,
    saveData,
    runStats,
    chestReward,
    announcement,
    gameState,
    levelUpChoices,
    muted,
    achievements,
    daily,
    records,
    heroes,
    selectedHero,
    debugVisible,
    particleCount,
    worldEvent,
  }) {
    const { ctx } = this;
    this.activeSettings = saveData?.settings || {};
    this.uiScale = Math.max(0.8, Math.min(1.3, this.activeSettings.uiScale || 1));

    ctx.save();
    ctx.font = '34px Arial, Helvetica, sans-serif';
    ctx.textBaseline = 'top';

    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.fillRect(34, 28, 560, 326);

    ctx.fillStyle = '#ffd68a';
    ctx.font = '42px Arial, Helvetica, sans-serif';
    ctx.fillText(GameConfig.title, 58, 48);

    ctx.fillStyle = '#f2efe7';
    ctx.font = '28px Arial, Helvetica, sans-serif';
    ctx.fillText(`FPS: ${fps.toFixed(0)}`, 58, 112);
    ctx.fillText(`Time: ${this.formatTime(survivalTime)}`, 58, 150);
    ctx.fillText(`Kills: ${killCount}`, 58, 188);
    ctx.fillText(`Enemies: ${enemyCount}`, 58, 226);
    ctx.fillText(`Projectiles: ${projectileCount}`, 58, 264);
    ctx.fillText(`Fragments: ${fragmentCount}`, 58, 302);
    ctx.fillText(`${GameConfig.resources.heatName}: ${Math.round(heat)}  Stage: ${stage}`, 58, 340);

    this.renderBar(650, 48, 420, 32, player.currentHealth / player.maxHealth, '#f06f43');
    ctx.fillStyle = '#fff1d1';
    ctx.font = '26px Arial, Helvetica, sans-serif';
    ctx.fillText(`HP ${Math.ceil(player.currentHealth)} / ${player.maxHealth}`, 666, 50);

    this.renderBar(650, 98, 620, 28, player.currentXp / player.xpRequired, '#4fcaff');
    ctx.fillStyle = '#e8fbff';
    ctx.fillText(`Level ${player.level}   ${GameConfig.resources.xpName} ${player.currentXp} / ${player.xpRequired}`, 666, 96);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.fillRect(GameConfig.resolution.width - 520, 28, 486, 246);

    ctx.fillStyle = '#d8f3ff';
    ctx.font = '26px Arial, Helvetica, sans-serif';
    ctx.fillText(`Player: ${player.x.toFixed(0)}, ${player.y.toFixed(0)}`, 1430, 52);
    ctx.fillText(`Resolution: ${GameConfig.resolution.width}x${GameConfig.resolution.height}`, 1430, 90);
    ctx.fillText('Move: WASD / Arrow Keys', 1430, 128);
    ctx.fillText('Choose: 1 / 2 / 3 or Click', 1430, 166);
    ctx.fillText('Restart: R', 1430, 204);
    ctx.fillText(`Audio: ${muted ? 'Muted' : 'On'} (M)`, 1430, 242);
    if (selectedHero) ctx.fillText(`${selectedHero.name}`, 1430, 280);
    if (worldEvent) ctx.fillText(`Event: ${worldEvent.name}`, 1430, 318);

    this.renderWeaponPanel(650, 152, weapons);
    this.renderPassivePanel(1288, 290, passives);

    if (boss) {
      this.renderBossBar(boss);
    }

    if (announcement) {
      this.renderAnnouncement(announcement);
    }

    if (gameState === GameConfig.states.levelUp) {
      this.renderLevelUp(levelUpChoices);
    }

    if (gameState === GameConfig.states.chestReward) {
      this.renderChestReward(chestReward);
    }

    if (gameState === GameConfig.states.menu) {
      this.renderMainMenu(saveData);
    }

    if (gameState === GameConfig.states.forge) {
      this.renderForge(saveData);
    }

    if (gameState === GameConfig.states.profile) {
      this.renderProfile({ saveData, achievements, daily, records, heroes });
    }

    if (gameState === GameConfig.states.heroSelect) {
      this.renderHeroSelect({ heroes });
    }

    if (gameState === GameConfig.states.settings) {
      this.renderSettings(saveData);
    }

    if (gameState === GameConfig.states.gameOver) {
      this.renderGameOver({ survivalTime, killCount, level: player.level, saveData, runStats, weapons });
    }

    if (debugVisible) {
      this.renderDebug({ fps, enemyCount, projectileCount, fragmentCount, particleCount, heat, stage, boss });
    }

    ctx.restore();
  }

  renderBar(x, y, width, height, ratio, fill) {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
    this.ctx.fillRect(x - 3, y - 3, width + 6, height + 6);
    this.ctx.fillStyle = '#191319';
    this.ctx.fillRect(x, y, width, height);
    this.ctx.fillStyle = this.activeSettings?.colorblind ? '#67d7ff' : fill;
    this.ctx.fillRect(x, y, width * Math.max(0, Math.min(1, ratio)), height);
  }

  renderWeaponPanel(x, y, weapons) {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    this.ctx.fillRect(x, y, 620, 202);
    this.ctx.fillStyle = '#ffd68a';
    this.ctx.font = '28px Arial, Helvetica, sans-serif';
    this.ctx.fillText('Weapons', x + 18, y + 16);

    this.ctx.fillStyle = '#f2efe7';
    this.ctx.font = '24px Arial, Helvetica, sans-serif';
    weapons.forEach((weapon, index) => {
      this.ctx.fillText(`${weapon.name}${weapon.evolved ? ' *' : ''} Lv.${weapon.level}`, x + 18, y + 58 + index * 28);
    });
  }

  renderPassivePanel(x, y, passives) {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    this.ctx.fillRect(x, y, 506, 202);
    this.ctx.fillStyle = '#ffd68a';
    this.ctx.font = '28px Arial, Helvetica, sans-serif';
    this.ctx.fillText('Passives', x + 18, y + 16);

    this.ctx.fillStyle = '#f2efe7';
    this.ctx.font = '24px Arial, Helvetica, sans-serif';
    passives.forEach((passive, index) => {
      this.ctx.fillText(`${passive.name} Lv.${passive.level}`, x + 18, y + 58 + index * 28);
    });
  }

  renderBossBar(boss) {
    const width = 900;
    const x = GameConfig.resolution.width / 2 - width / 2;
    const y = 28;
    this.renderBar(x, y, width, 32, boss.currentHealth / boss.maxHealth, '#b940ff');
    this.ctx.textAlign = 'center';
    this.ctx.fillStyle = '#fff1d1';
    this.ctx.font = '28px Arial, Helvetica, sans-serif';
    this.ctx.fillText(`${boss.name}  ${Math.ceil(boss.currentHealth)} / ${boss.maxHealth}`, GameConfig.resolution.width / 2, y + 2);
    this.ctx.textAlign = 'left';
  }

  renderAnnouncement(text) {
    this.ctx.textAlign = 'center';
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    this.ctx.fillRect(610, 145, 700, 72);
    this.ctx.fillStyle = '#ffd68a';
    this.ctx.font = '34px Arial, Helvetica, sans-serif';
    this.ctx.fillText(text, GameConfig.resolution.width / 2, 165);
    this.ctx.textAlign = 'left';
  }

  renderLevelUp(choices) {
    const { ctx } = this;
    this.choiceRects = [];
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(0, 0, GameConfig.resolution.width, GameConfig.resolution.height);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd68a';
    ctx.font = '58px Arial, Helvetica, sans-serif';
    ctx.fillText('Soulfire Rekindled', GameConfig.resolution.width / 2, 190);

    const cardWidth = 430;
    const cardHeight = 310;
    const gap = 42;
    const startX = GameConfig.resolution.width / 2 - (cardWidth * 3 + gap * 2) / 2;
    const y = 330;

    choices.forEach((choice, index) => {
      const x = startX + index * (cardWidth + gap);
      this.choiceRects.push({ x, y, width: cardWidth, height: cardHeight, index });

      ctx.fillStyle = 'rgba(29, 24, 28, 0.96)';
      ctx.fillRect(x, y, cardWidth, cardHeight);
      ctx.strokeStyle = '#d9793a';
      ctx.lineWidth = 4;
      ctx.strokeRect(x, y, cardWidth, cardHeight);

      ctx.fillStyle = '#ffffff';
      ctx.font = '32px Arial, Helvetica, sans-serif';
      ctx.fillText(`${index + 1}. ${choice.name}`, x + cardWidth / 2, y + 42);

      ctx.fillStyle = '#d8f3ff';
      ctx.font = '24px Arial, Helvetica, sans-serif';
      this.wrapText(choice.description, x + 34, y + 104, cardWidth - 68, 32);

      ctx.fillStyle = '#ffd68a';
      ctx.fillText(`Rank ${choice.currentLevel} / ${choice.maxLevel}`, x + cardWidth / 2, y + 246);
    });

    ctx.textAlign = 'left';
  }

  renderGameOver({ survivalTime, killCount, level, saveData, runStats }) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.76)';
    ctx.fillRect(0, 0, GameConfig.resolution.width, GameConfig.resolution.height);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff9b55';
    ctx.font = '68px Arial, Helvetica, sans-serif';
    ctx.fillText('The Last Ember Fades', GameConfig.resolution.width / 2, 290);

    ctx.fillStyle = '#f2efe7';
    ctx.font = '34px Arial, Helvetica, sans-serif';
    ctx.fillText(`Survival Time: ${this.formatTime(survivalTime)}`, GameConfig.resolution.width / 2, 400);
    ctx.fillText(`Enemies Defeated: ${killCount}`, GameConfig.resolution.width / 2, 440);
    ctx.fillText(`Final Level: ${level}`, GameConfig.resolution.width / 2, 485);
    ctx.fillText(`${GameConfig.resources.currencyName} Earned: ${runStats?.coinsEarned || 0}`, GameConfig.resolution.width / 2, 530);
    ctx.fillText(`Bosses Defeated: ${runStats?.bossesDefeated || 0}`, GameConfig.resolution.width / 2, 575);

    ctx.fillStyle = '#d8f3ff';
    ctx.fillText('Press R to Return to Menu', GameConfig.resolution.width / 2, 645);
    ctx.textAlign = 'left';
  }

  renderChestReward(reward) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.76)';
    ctx.fillRect(0, 0, GameConfig.resolution.width, GameConfig.resolution.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = reward?.evolution ? '#fff0a5' : '#ffd68a';
    ctx.font = '64px Arial, Helvetica, sans-serif';
    ctx.fillText(reward?.evolution ? 'WEAPON REKINDLED' : `${GameConfig.resources.chestName} Opened`, GameConfig.resolution.width / 2, 300);
    ctx.fillStyle = '#f2efe7';
    ctx.font = '38px Arial, Helvetica, sans-serif';
    ctx.fillText(reward?.name || 'Reward', GameConfig.resolution.width / 2, 410);
    ctx.font = '28px Arial, Helvetica, sans-serif';
    ctx.fillText(reward?.description || 'Click or press Space to continue.', GameConfig.resolution.width / 2, 470);
    ctx.fillStyle = '#d8f3ff';
    ctx.fillText('Click or Press Space', GameConfig.resolution.width / 2, 585);
    ctx.textAlign = 'left';
  }

  renderMainMenu(saveData) {
    this.renderMainMenuBackdrop();
    this.ctx.textAlign = 'center';
    this.renderMainMenuTitle(GameConfig.title);

    const x = 755;
    const width = 410;
    const height = 78;
    const y = 284;
    const gap = 98;
    this.renderMainMenuButton('New Game', x, y, width, height, 0);
    this.renderMainMenuButton('Upgrade Forge', x, y + gap, width, height, 1);
    this.renderMainMenuButton('Profile', x, y + gap * 2, width, height, 3);
    this.renderMainMenuButton('Options', x, y + gap * 3, width, height, 6);
    const smallGap = 18;
    const smallWidth = (width - smallGap) / 2;
    this.renderMainMenuButton('Reset', x, y + gap * 4, smallWidth, height, 2);
    this.renderMainMenuButton('Save', x + smallWidth + smallGap, y + gap * 4, smallWidth, height, 7);

    this.ctx.font = '22px Georgia, "Times New Roman", serif';
    this.ctx.fillStyle = '#d8f3ff';
    this.ctx.fillText(`${Version.number} ${Version.buildType.toUpperCase()}`, GameConfig.resolution.width / 2, 838);
    this.ctx.textAlign = 'left';
  }

  renderMainMenuBackdrop() {
    this.choiceRects = [];
    const { width, height } = GameConfig.resolution;
    const video = this.assetManager?.getVideo('ui.mainMenuVideo') || this.getMenuVideo();
    if (video && video.readyState >= 2) {
      this.updateMenuVideoPlayback(video);
      this.lastMenuVideo = video;
      this.drawCoverMedia(video, width, height);
      const shade = this.ctx.createLinearGradient(0, 0, width, height);
      shade.addColorStop(0, 'rgba(5, 5, 10, 0.25)');
      shade.addColorStop(0.52, 'rgba(15, 8, 4, 0.18)');
      shade.addColorStop(1, 'rgba(0, 0, 0, 0.62)');
      this.ctx.fillStyle = shade;
      this.ctx.fillRect(0, 0, width, height);
      this.drawMenuSparks();
      return;
    }

    if (this.lastMenuVideo) {
      this.drawCoverMedia(this.lastMenuVideo, width, height);
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      this.ctx.fillRect(0, 0, width, height);
      return;
    }

    const wall = this.ctx.createLinearGradient(0, 0, 0, height);
    wall.addColorStop(0, '#161723');
    wall.addColorStop(0.55, '#24212a');
    wall.addColorStop(1, '#100c0d');
    this.ctx.fillStyle = wall;
    this.ctx.fillRect(0, 0, width, height);

    this.ctx.strokeStyle = 'rgba(79, 75, 92, 0.45)';
    this.ctx.lineWidth = 4;
    for (let y = 92; y < height; y += 105) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(width, y + Math.sin(y) * 14);
      this.ctx.stroke();
    }
    for (let x = 44; x < width; x += 154) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 82);
      this.ctx.lineTo(x + Math.sin(x) * 18, height);
      this.ctx.stroke();
    }

    this.ctx.fillStyle = 'rgba(63, 37, 26, 0.7)';
    this.ctx.fillRect(0, 0, width, 128);
    this.ctx.fillStyle = 'rgba(45, 25, 16, 0.72)';
    this.ctx.fillRect(0, height - 132, width, 132);

    this.drawForgeScene();
    this.drawMenuSparks();

    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    this.ctx.fillRect(0, 0, width, height);
  }

  getMenuVideo() {
    if (this.menuVideo) return this.menuVideo;
    this.menuVideo = document.createElement('video');
    this.menuVideo.src = '/assets/ui/main_menu_video.mp4';
    this.menuVideo.loop = false;
    this.menuVideo.muted = true;
    this.menuVideo.playsInline = true;
    this.menuVideo.preload = 'auto';
    this.menuVideo.load();
    return this.menuVideo;
  }

  updateMenuVideoPlayback(video) {
    video.muted = true;
    video.loop = false;
    video.playsInline = true;

    if (Number.isFinite(video.duration) && video.duration > 1) {
      const remaining = video.duration - video.currentTime;
      if (remaining < 0.09) {
        video.currentTime = 0.035;
      }
    }

    if (video.paused || video.ended) {
      video.play().catch(() => {});
    }
  }

  drawCoverMedia(media, width, height) {
    const sourceWidth = media.videoWidth || media.naturalWidth || media.width;
    const sourceHeight = media.videoHeight || media.naturalHeight || media.height;
    if (!sourceWidth || !sourceHeight) return;
    const scale = Math.max(width / sourceWidth, height / sourceHeight);
    const drawWidth = sourceWidth * scale;
    const drawHeight = sourceHeight * scale;
    const dx = (width - drawWidth) / 2;
    const dy = (height - drawHeight) / 2;
    this.ctx.drawImage(media, dx, dy, drawWidth, drawHeight);
  }

  drawForgeScene() {
    const ctx = this.ctx;
    const cx = 890;
    const cy = 525;

    ctx.save();
    ctx.fillStyle = '#222332';
    ctx.strokeStyle = '#4d4758';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(cx, cy + 28, 330, Math.PI, 0);
    ctx.lineTo(cx + 330, cy + 270);
    ctx.lineTo(cx - 330, cy + 270);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const glow = ctx.createRadialGradient(cx, cy + 22, 0, cx, cy + 22, 440);
    glow.addColorStop(0, 'rgba(255, 119, 23, 0.94)');
    glow.addColorStop(0.25, 'rgba(250, 83, 16, 0.48)');
    glow.addColorStop(1, 'rgba(255, 78, 12, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 500, cy - 360, 1000, 760);

    ctx.fillStyle = '#36313a';
    ctx.strokeStyle = '#1a1518';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx - 210, cy + 150);
    ctx.lineTo(cx + 210, cy + 150);
    ctx.lineTo(cx + 122, cy + 236);
    ctx.lineTo(cx + 70, cy + 356);
    ctx.lineTo(cx - 70, cy + 356);
    ctx.lineTo(cx - 122, cy + 236);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#51444a';
    ctx.fillRect(cx - 265, cy + 110, 530, 58);
    ctx.strokeStyle = '#171114';
    ctx.strokeRect(cx - 265, cy + 110, 530, 58);

    const ember = ctx.createRadialGradient(cx, cy + 78, 0, cx, cy + 78, 92);
    ember.addColorStop(0, '#fff6a8');
    ember.addColorStop(0.35, '#ffb13a');
    ember.addColorStop(0.72, '#e84d16');
    ember.addColorStop(1, 'rgba(232, 77, 22, 0)');
    ctx.fillStyle = ember;
    ctx.beginPath();
    ctx.arc(cx, cy + 78, 88, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffda75';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy + 78, 36, 0.4, Math.PI * 2.35);
    ctx.stroke();

    ctx.fillStyle = 'rgba(65, 39, 30, 0.75)';
    ctx.fillRect(70, 262, 240, 30);
    ctx.fillRect(112, 330, 310, 26);
    ctx.fillRect(96, 395, 190, 24);
    ctx.fillStyle = '#3f2a23';
    ctx.fillRect(112, 292, 26, 190);
    ctx.fillRect(372, 356, 26, 220);

    ctx.fillStyle = '#4b342d';
    ctx.fillRect(1630, 178, 88, 700);
    ctx.fillStyle = '#1f1a20';
    for (let i = 0; i < 5; i += 1) {
      ctx.fillRect(1510 + i * 50, 474, 16, 215);
    }
    ctx.restore();
  }

  drawMenuSparks() {
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 169, 65, 0.82)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 42; i += 1) {
      const t = i * 91.7;
      const x = 585 + ((Math.sin(t) + 1) * 0.5) * 705;
      const y = 238 + ((Math.cos(t * 1.31) + 1) * 0.5) * 398;
      const len = 10 + (i % 4) * 5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len * 0.45, y - len);
      ctx.stroke();
    }
    ctx.restore();
  }

  renderMainMenuTitle(title) {
    const ctx = this.ctx;
    const x = GameConfig.resolution.width / 2;
    const y = 36;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '86px Georgia, "Times New Roman", serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#1a0d08';
    ctx.shadowColor = 'rgba(255, 115, 38, 0.95)';
    ctx.shadowBlur = 22;
    ctx.strokeText(title.toUpperCase(), x, y);
    ctx.fillStyle = '#8e4a28';
    ctx.fillText(title.toUpperCase(), x, y);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#f1b274';
    ctx.shadowBlur = 0;
    ctx.strokeText(title.toUpperCase(), x, y);
    ctx.fillStyle = '#d89a69';
    ctx.globalAlpha = 0.42;
    ctx.fillText(title.toUpperCase(), x, y - 4);
    ctx.restore();
  }

  renderMainMenuButton(label, x, y, width, height, index, compact = false) {
    this.choiceRects.push({ x, y, width, height, index });
    const ctx = this.ctx;
    ctx.save();
    const gradient = ctx.createLinearGradient(x, y, x, y + height);
    gradient.addColorStop(0, '#6a6769');
    gradient.addColorStop(0.48, '#292930');
    gradient.addColorStop(1, '#151318');
    ctx.fillStyle = gradient;
    ctx.strokeStyle = '#0d0b0e';
    ctx.lineWidth = 8;
    this.roundRect(x, y, width, height, 12);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#a05b37';
    ctx.lineWidth = 4;
    this.roundRect(x + 5, y + 5, width - 10, height - 10, 8);
    ctx.stroke();

    ctx.fillStyle = '#1b1719';
    ctx.beginPath();
    ctx.arc(x + 34, y + height / 2, 7, 0, Math.PI * 2);
    ctx.arc(x + width - 34, y + height / 2, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const baseSize = compact ? 28 : 42;
    ctx.font = `${Math.round(baseSize * (this.uiScale || 1))}px Georgia, "Times New Roman", serif`;
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#3b1d0f';
    ctx.strokeText(label, x + width / 2, y + height / 2);
    ctx.fillStyle = '#fff0b6';
    ctx.shadowColor = 'rgba(255, 187, 82, 0.75)';
    ctx.shadowBlur = 10;
    ctx.fillText(label, x + width / 2, y + height / 2);
    ctx.restore();
  }

  roundRect(x, y, width, height, radius) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  renderProfile({ saveData, achievements, daily, records, heroes }) {
    this.renderMenuBackdrop();
    const stats = saveData?.statistics || {};
    this.ctx.fillStyle = '#ffd68a';
    this.ctx.font = '54px Arial, Helvetica, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('Player Profile', GameConfig.resolution.width / 2, 88);
    this.ctx.textAlign = 'left';
    this.ctx.fillStyle = '#f2efe7';
    this.ctx.font = '24px Arial, Helvetica, sans-serif';
    const lines = [
      `${GameConfig.resources.currencyName}: ${saveData?.coins || 0}`,
      `Total Runs: ${stats.totalRuns || 0}`,
      `Total Kills: ${stats.totalKills || 0}`,
      `Boss Kills: ${stats.bossesDefeated || 0}`,
      `Longest Run: ${this.formatTime(stats.longestRun || 0)}`,
      `Highest Heat: ${Math.round(stats.highestHeat || 0)}`,
      `Highest Level: ${stats.highestLevel || 1}`,
      `Daily: ${daily?.label || 'None'} ${Math.floor(daily?.progress || 0)} / ${daily?.target || 0}`,
      `Best Time: ${this.formatTime(records?.bestSurvivalTime || 0)}`,
      `Most Bosses: ${records?.mostBossKills || 0}`,
    ];
    lines.forEach((line, index) => this.ctx.fillText(line, 140, 165 + index * 36));

    this.ctx.fillStyle = '#ffd68a';
    this.ctx.font = '30px Arial, Helvetica, sans-serif';
    this.ctx.fillText('Achievements', 760, 155);
    this.ctx.font = '21px Arial, Helvetica, sans-serif';
    Object.entries(AchievementDefinitions).forEach(([id, achievement], index) => {
      const state = achievements?.[id];
      const status = state?.unlocked ? 'Unlocked' : `${Math.floor(state?.progress || 0)} / ${achievement.target}`;
      this.ctx.fillStyle = state?.unlocked ? '#9ef0ff' : '#b9b7ae';
      this.ctx.fillText(`${achievement.name}: ${status}`, 760, 205 + index * 30);
    });

    this.ctx.fillStyle = '#ffd68a';
    this.ctx.font = '30px Arial, Helvetica, sans-serif';
    this.ctx.fillText('Heroes', 1280, 155);
    this.ctx.font = '21px Arial, Helvetica, sans-serif';
    Object.values(HeroDefinitions).forEach((hero, index) => {
      this.ctx.fillStyle = heroes?.unlocked?.[hero.id] ? '#f2efe7' : '#77736b';
      this.ctx.fillText(`${hero.name}`, 1280, 205 + index * 32);
    });
    this.renderButton('Back', 760, 900, 400, 60, 20);
  }

  renderHeroSelect({ heroes }) {
    this.renderMenuBackdrop();
    this.ctx.textAlign = 'center';
    this.ctx.fillStyle = '#ffd68a';
    this.ctx.font = '58px Arial, Helvetica, sans-serif';
    this.ctx.fillText('Choose Your Soulsmith', GameConfig.resolution.width / 2, 100);
    this.ctx.textAlign = 'left';
    Object.values(HeroDefinitions).forEach((hero, index) => {
      const x = 230 + (index % 2) * 760;
      const y = 210 + Math.floor(index / 2) * 180;
      const unlocked = heroes?.unlocked?.[hero.id];
      this.renderButton(`${unlocked ? '' : 'Locked - '}${hero.name}`, x, y, 660, 72, index);
      this.ctx.fillStyle = unlocked ? '#d8f3ff' : '#918b7c';
      this.ctx.font = '22px Arial, Helvetica, sans-serif';
      this.ctx.fillText(`${hero.trait.name}: ${hero.description}`, x + 18, y + 88);
      this.ctx.fillText(hero.lore, x + 18, y + 118);
    });
    this.renderButton('Back', 760, 840, 400, 60, 20);
  }

  renderSettings(saveData) {
    this.renderMenuBackdrop();
    const settings = saveData?.settings || {};
    this.ctx.textAlign = 'center';
    this.ctx.fillStyle = '#ffd68a';
    this.ctx.font = '64px Georgia, "Times New Roman", serif';
    this.ctx.shadowColor = 'rgba(255, 119, 37, 0.72)';
    this.ctx.shadowBlur = 12;
    this.ctx.fillText('Settings', GameConfig.resolution.width / 2, 120);
    this.ctx.shadowBlur = 0;

    this.ctx.fillStyle = 'rgba(10, 8, 10, 0.6)';
    this.roundRect(235, 178, 1450, 700, 18);
    this.ctx.fill();
    this.ctx.strokeStyle = 'rgba(217, 121, 58, 0.45)';
    this.ctx.lineWidth = 3;
    this.roundRect(235, 178, 1450, 700, 18);
    this.ctx.stroke();

    const rows = [
      ['Graphics', settings.graphics || 'medium', 'Particle density and visual load.', 30],
      ['Target FPS', `${settings.targetFps || 60}`, 'Frame cap for smoothness or battery.', 31],
      ['Joystick Size', `${settings.joystickSize || 92}`, 'Mobile movement control size.', [32, 33]],
      ['Screen Shake', settings.screenShake ? 'On' : 'Off', 'Hit, boss, and evolution shake.', 34],
      ['Vibration', settings.vibration ? 'On' : 'Off', 'Mobile haptic pulses.', 35],
      ['UI Scale', `${settings.uiScale || 1}`, 'HUD and menu readability.', [36, 37]],
      ['Colorblind', settings.colorblind ? 'On' : 'Off', 'Adds safer HUD contrast.', 38],
      ['Mute', settings.muted ? 'On' : 'Off', 'Silence all audio instantly.', 39],
      ['Music', this.formatSettingPercent(settings.musicVolume ?? 0.55), 'Background music volume.', [40, 41]],
      ['SFX', this.formatSettingPercent(settings.effectsVolume ?? 1), 'Combat and pickup volume.', [42, 43]],
      ['Master', this.formatSettingPercent(settings.audioVolume ?? 0.8), 'Overall audio volume.', [44, 45]],
    ];

    rows.forEach((row, index) => {
      const column = index < 6 ? 0 : 1;
      const rowIndex = column === 0 ? index : index - 6;
      const x = column === 0 ? 295 : 1020;
      const y = 220 + rowIndex * 102;
      this.renderSettingRow({
        label: row[0],
        value: row[1],
        description: row[2],
        choice: row[3],
        x,
        y,
      });
    });

    this.renderMainMenuButton('Back', 755, 900, 410, 78, 20);
    this.ctx.textAlign = 'left';
  }

  renderSettingRow({ label, value, description, choice, x, y }) {
    this.ctx.textAlign = 'left';
    this.ctx.fillStyle = '#ffd68a';
    this.ctx.font = '27px Georgia, "Times New Roman", serif';
    this.ctx.fillText(label, x, y);
    this.ctx.fillStyle = '#d8d2c5';
    this.ctx.font = '18px Arial, Helvetica, sans-serif';
    this.ctx.fillText(description, x, y + 33);

    if (Array.isArray(choice)) {
      this.renderMainMenuButton('-', x + 340, y - 9, 64, 54, choice[0], true);
      this.renderMainMenuButton(value, x + 414, y - 9, 124, 54, -1, true);
      this.renderMainMenuButton('+', x + 548, y - 9, 64, 54, choice[1], true);
      return;
    }
    this.renderMainMenuButton(value, x + 392, y - 9, 220, 54, choice, true);
  }

  formatSettingPercent(value) {
    return `${Math.round(value * 100)}%`;
  }

  renderDebug({ fps, enemyCount, projectileCount, fragmentCount, particleCount, heat, stage, boss }) {
    this.ctx.fillStyle = 'rgba(0,0,0,.72)';
    this.ctx.fillRect(34, 390, 420, 270);
    this.ctx.fillStyle = '#9ef0ff';
    this.ctx.font = '22px Arial, Helvetica, sans-serif';
    const lines = [
      `F3 Debug`,
      `FPS ${fps.toFixed(0)}`,
      `Enemies ${enemyCount}`,
      `Projectiles ${projectileCount}`,
      `Pickups ${fragmentCount}`,
      `Particles ${particleCount || 0}`,
      `Bosses ${boss ? 1 : 0}`,
      `Wave ${stage}`,
      `Heat ${Math.round(heat)}`,
      performance.memory ? `Heap ${Math.round(performance.memory.usedJSHeapSize / 1048576)} MB` : 'Heap n/a',
    ];
    lines.forEach((line, index) => this.ctx.fillText(line, 54, 410 + index * 24));
  }

  renderForge(saveData) {
    this.renderMenuBackdrop();
    this.ctx.textAlign = 'center';
    this.ctx.fillStyle = '#ffd68a';
    this.ctx.font = '58px Arial, Helvetica, sans-serif';
    this.ctx.fillText('Soulforge Upgrades', GameConfig.resolution.width / 2, 120);
    this.ctx.font = '30px Arial, Helvetica, sans-serif';
    this.ctx.fillStyle = '#f2efe7';
    this.ctx.fillText(`${GameConfig.resources.currencyName}: ${saveData?.coins || 0}`, GameConfig.resolution.width / 2, 180);
    this.ctx.textAlign = 'left';
    const names = ['Reinforced Soul', 'Empowered Embers', 'Swift Wanderer', 'Soul Attraction', 'Arcane Wisdom', 'Prosperity Rune'];
    names.forEach((name, index) => {
      const y = 250 + index * 76;
      const ids = ['reinforcedSoul', 'empoweredEmbers', 'swiftWanderer', 'soulAttraction', 'arcaneWisdom', 'prosperityRune'];
      const level = saveData?.upgradeLevels[ids[index]] || 0;
      this.renderButton(`${name} Lv.${level}`, 470, y, 540, 56, index);
    });
    this.renderButton('Back', 760, 740, 400, 60, 20);
  }

  renderMenuBackdrop() {
    this.renderMainMenuBackdrop();
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    this.ctx.fillRect(0, 0, GameConfig.resolution.width, GameConfig.resolution.height);
  }

  renderButton(label, x, y, width, height, index) {
    this.choiceRects.push({ x, y, width, height, index });
    const button = this.assetManager?.getImage('ui.button');
    if (button) {
      this.ctx.drawImage(button, x, y, width, height);
    } else {
      this.ctx.fillStyle = 'rgba(29, 24, 28, 0.96)';
      this.ctx.fillRect(x, y, width, height);
      this.ctx.strokeStyle = '#d9793a';
      this.ctx.lineWidth = 3;
      this.ctx.strokeRect(x, y, width, height);
    }
    this.ctx.textAlign = 'center';
    this.ctx.fillStyle = '#f2efe7';
    this.ctx.font = '28px Arial, Helvetica, sans-serif';
    this.ctx.fillText(label, x + width / 2, y + 16);
    this.ctx.textAlign = 'left';
  }

  getChoiceAt(x, y) {
    const rect = this.choiceRects.find((choiceRect) => (
      x >= choiceRect.x
      && x <= choiceRect.x + choiceRect.width
      && y >= choiceRect.y
      && y <= choiceRect.y + choiceRect.height
    ));

    return rect ? rect.index : -1;
  }

  wrapText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let currentY = y;

    for (const word of words) {
      const testLine = line ? `${line} ${word}` : word;
      if (this.ctx.measureText(testLine).width > maxWidth && line) {
        this.ctx.fillText(line, x + maxWidth / 2, currentY);
        line = word;
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }

    this.ctx.fillText(line, x + maxWidth / 2, currentY);
  }

  formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
}
