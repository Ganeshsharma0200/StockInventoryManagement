import { GameConfig } from '../config/GameConfig.js';

function createCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = GameConfig.sprites.sourceSize;
  canvas.height = GameConfig.sprites.sourceSize;
  return canvas;
}

function glow(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 182, 182);
}

function polygon(ctx, points, fill, stroke, lineWidth = 6) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function createPlayerSprite() {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  glow(ctx, 91, 100, 88, 'rgba(248,145,62,.42)');
  polygon(ctx, [[91,18],[132,52],[125,150],[91,170],[57,150],[50,52]], '#17151b', '#c98244', 7);
  polygon(ctx, [[68,62],[91,38],[114,62],[104,91],[78,91]], '#262230', '#5ad6e8', 4);
  polygon(ctx, [[91,74],[112,118],[91,151],[70,118]], '#ffcc70', '#f07739', 5);
  ctx.strokeStyle = '#2c2022';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(52, 96); ctx.lineTo(22, 130);
  ctx.moveTo(130, 96); ctx.lineTo(160, 130);
  ctx.stroke();
  ctx.fillStyle = '#e8f8ff';
  ctx.fillRect(78, 64, 9, 7);
  ctx.fillRect(96, 64, 9, 7);
  return canvas;
}

function createSmallEnemy(body, edge, eye) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  glow(ctx, 91, 94, 74, edge.replace('1)', '.35)'));
  polygon(ctx, [[91,30],[140,82],[126,145],[91,160],[55,145],[42,82]], body, edge, 7);
  ctx.fillStyle = eye;
  ctx.beginPath();
  ctx.arc(72, 86, 8, 0, Math.PI * 2);
  ctx.arc(110, 86, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.45)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(62, 121); ctx.quadraticCurveTo(91, 133, 120, 121);
  ctx.stroke();
  return canvas;
}

function createLeechSprite() {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  glow(ctx, 91, 98, 72, 'rgba(255,93,51,.32)');
  ctx.fillStyle = '#171016';
  ctx.beginPath();
  ctx.ellipse(91, 104, 64, 33, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#cb5b37';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.fillStyle = '#ffc46c';
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.arc(50 + i * 16, 100 + Math.sin(i) * 8, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas;
}

function createCrawlerSprite() {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  glow(ctx, 91, 91, 78, 'rgba(119,92,255,.36)');
  ctx.strokeStyle = '#211531';
  ctx.lineWidth = 8;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(75, 72 + i * 13); ctx.lineTo(32, 50 + i * 24);
    ctx.moveTo(107, 72 + i * 13); ctx.lineTo(150, 50 + i * 24);
    ctx.stroke();
  }
  polygon(ctx, [[91,27],[134,91],[91,157],[48,91]], '#14101f', '#8d6cff', 7);
  ctx.fillStyle = '#edf0ff';
  ctx.beginPath(); ctx.arc(91, 91, 13, 0, Math.PI * 2); ctx.fill();
  return canvas;
}

function createSentinelSprite() {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  glow(ctx, 91, 96, 80, 'rgba(188,198,210,.22)');
  polygon(ctx, [[64,32],[118,32],[132,145],[91,166],[50,145]], '#252a33', '#b6bdc8', 8);
  ctx.fillStyle = '#11141b';
  ctx.fillRect(68, 86, 46, 48);
  ctx.fillStyle = '#ff9d5a';
  ctx.fillRect(70, 63, 42, 10);
  ctx.strokeStyle = '#5a5f69';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(91, 36); ctx.lineTo(91, 160); ctx.stroke();
  return canvas;
}

function createBossSprite(primary, edge, crown = false) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  glow(ctx, 91, 91, 90, primary);
  polygon(ctx, [[91,10],[153,48],[145,137],[91,174],[37,137],[29,48]], '#140f15', edge, 10);
  polygon(ctx, [[58,82],[78,62],[88,88]], '#fff2bc', null);
  polygon(ctx, [[124,82],[104,62],[94,88]], '#fff2bc', null);
  if (crown) polygon(ctx, [[58,42],[72,20],[91,42],[110,20],[124,42]], edge, '#fff2bc', 4);
  ctx.strokeStyle = 'rgba(255,255,255,.22)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(53, 121); ctx.lineTo(129, 121); ctx.stroke();
  return canvas;
}

function createProjectileSprite(fill = '#ffe08c', edge = '#ff7b2e') {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  glow(ctx, 91, 91, 62, `${edge}66`);
  polygon(ctx, [[91,28],[119,91],[91,154],[63,91]], fill, edge, 7);
  return canvas;
}

function createFragmentSprite(glowColor, fill) {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  glow(ctx, 91, 91, 62, glowColor);
  polygon(ctx, [[91,36],[126,82],[107,139],[75,139],[56,82]], fill, '#eefbff', 5);
  return canvas;
}

function createCoinSprite() {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  glow(ctx, 91, 91, 58, 'rgba(255,205,75,.5)');
  ctx.fillStyle = '#ffc84d';
  ctx.beginPath(); ctx.ellipse(91, 91, 39, 45, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff0a5'; ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = '#8d541e'; ctx.font = 'bold 46px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('K', 91, 94);
  return canvas;
}

function createChestSprite() {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  glow(ctx, 91, 101, 78, 'rgba(255,139,57,.42)');
  ctx.fillStyle = '#291a18'; ctx.fillRect(35, 74, 112, 68);
  ctx.fillStyle = '#5f3124'; ctx.fillRect(43, 52, 96, 43);
  ctx.strokeStyle = '#f2ad58'; ctx.lineWidth = 8; ctx.strokeRect(35, 74, 112, 68);
  ctx.fillStyle = '#58d6e8'; ctx.fillRect(82, 88, 18, 29);
  return canvas;
}

export function createProceduralSprites() {
  return {
    player: createPlayerSprite(),
    ashling: createSmallEnemy('#241820', 'rgba(184,78,54,1)', '#ff9258'),
    emberLeech: createLeechSprite(),
    voidCrawler: createCrawlerSprite(),
    hollowSentinel: createSentinelSprite(),
    ashTitan: createBossSprite('rgba(255,105,42,.45)', '#ff7b38', true),
    voidColossus: createBossSprite('rgba(120,82,255,.45)', '#8f6cff', true),
    emberDevourer: createBossSprite('rgba(255,56,48,.45)', '#ff453a', true),
    emberShard: createProjectileSprite('#ffe08c', '#ff7b2e'),
    infernoBarrage: createProjectileSprite('#fff0a5', '#ff422e'),
    voidSpear: createProjectileSprite('#ceb9ff', '#8066ff'),
    abyssLances: createProjectileSprite('#d9cfff', '#4220b8'),
    forgePulse: createProjectileSprite('#ffd68a', '#ff9a3a'),
    divineForgewave: createProjectileSprite('#fff8d2', '#73e6ff'),
    celestialSparks: createProjectileSprite('#dff8ff', '#64d8ff'),
    starfallConvergence: createProjectileSprite('#ffffff', '#9ef0ff'),
    fragmentMinor: createFragmentSprite('rgba(71,195,255,.48)', '#46c9ff'),
    fragmentGreater: createFragmentSprite('rgba(76,241,151,.48)', '#61ef9b'),
    fragmentAncient: createFragmentSprite('rgba(255,74,86,.5)', '#ff4b5c'),
    coin: createCoinSprite(),
    relicChest: createChestSprite(),
  };
}
