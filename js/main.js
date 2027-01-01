import { TABLE } from './config.js';
import { LEVELS } from './levels.js';
import { createGame, shoot, update } from './game.js';
import { createInput } from './input.js';
import { createBallSprite } from './ball-sprite.js';
import { playCushionBeep, playBankBeep } from './effects.js';
let effectUntil = 0, lastBankEvent = null, activeBankEvent = null, advanceAt = null;
const canvas = document.querySelector('#game-canvas'), ctx = canvas.getContext('2d'), select = document.querySelector('#level-select'), status = document.querySelector('#status');
let levelIndex = 0, state = 'menu', game = null, previousFrame = null;
const levelLabel = document.createElement('strong'); levelLabel.id = 'level-label'; document.querySelector('.toolbar').prepend(levelLabel);
const startButton = document.createElement('button'); startButton.type = 'button'; startButton.textContent = 'Start game'; startButton.id = 'start-button'; document.querySelector('.toolbar').append(startButton);
function startLevel() { game = createGame(LEVELS[levelIndex]); canvas.game = game; state = 'playing'; previousFrame = null; advanceAt = null; activeBankEvent = null; lastBankEvent = null; effectUntil = 0; }
const input = createInput(canvas, (dx, dy) => { if (state === 'playing') shoot(game, dx, dy); });
select.addEventListener('change', () => { levelIndex = Number(select.value); if (state !== 'menu') startLevel(); });
startButton.addEventListener('click', startLevel);
document.querySelector('#reset-button').addEventListener('click', startLevel);
window.addEventListener('keydown', (event) => { if (event.key.toLowerCase() === 'r') { event.preventDefault(); startLevel(); } if (event.key === 'Enter' && state !== 'playing') startLevel(); });
const drawBall = createBallSprite(ctx);
function drawRoom() {
  const w = canvas.width, h = canvas.height, r = TABLE.rail;
  ctx.fillStyle = '#171d1b'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#30251e'; for (let x = 0; x < w; x += 84) { ctx.fillRect(x, 0, 2, h); ctx.fillStyle = '#211b17'; ctx.fillRect(x + 3, 0, 1, h); ctx.fillStyle = '#30251e'; }
  const wall = ctx.createLinearGradient(0, 0, 0, r + 16); wall.addColorStop(0, '#413026'); wall.addColorStop(1, '#171d1b'); ctx.fillStyle = wall; ctx.fillRect(0, 0, w, r + 12);
  ctx.fillStyle = '#c49754'; for (const x of [150, 410, 670, 850]) { ctx.beginPath(); ctx.arc(x, 24, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ffe6a0'; ctx.beginPath(); ctx.arc(x - 2, 22, 3, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#c49754'; }
  ctx.save(); ctx.shadowColor = '#000b'; ctx.shadowBlur = 18; ctx.fillStyle = '#70452a'; ctx.fillRect(r - 21, r - 17, w - 2 * (r - 21), h - 2 * (r - 17)); ctx.restore();
  ctx.fillStyle = '#123f30'; ctx.fillRect(r - 7, r - 7, w - 2 * (r - 7), h - 2 * (r - 7));
  ctx.fillStyle = '#08714c'; ctx.fillRect(r, r, w - 2 * r, h - 2 * r);
  ctx.strokeStyle = '#65ad83'; ctx.lineWidth = 1.5; ctx.strokeRect(r + 16, r + 16, w - 2 * (r + 16), h - 2 * (r + 16));
  for (const { x, y } of TABLE.pockets) { ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fillStyle = '#101714'; ctx.fill(); ctx.strokeStyle = '#b58a53'; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.fillStyle = '#d2b176'; ctx.fillRect(r + 10, h / 2 - 1, 22, 2); ctx.fillRect(w - r - 32, h / 2 - 1, 22, 2);
  if (game?.movingWall) {
    const wall = game.movingWall;
    ctx.save(); ctx.shadowColor = '#0008'; ctx.shadowBlur = 8; ctx.fillStyle = '#a76d37'; ctx.strokeStyle = '#e0b76a'; ctx.lineWidth = 2;
    ctx.fillRect(wall.x - wall.width / 2, wall.y - wall.height / 2, wall.width, wall.height);
    ctx.strokeRect(wall.x - wall.width / 2, wall.y - wall.height / 2, wall.width, wall.height); ctx.restore();
  }
}
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height); drawRoom();
  if (game) {
    if (game.bankEvent && game.bankEvent !== lastBankEvent) { lastBankEvent = game.bankEvent; activeBankEvent = { ...game.bankEvent }; effectUntil = performance.now() + 700; if (game.bankEvent.kind === 'bank') playBankBeep(); else playCushionBeep(); }
    game.targets.filter((t) => !t.hit).forEach((t) => drawBall(t)); drawBall(game.cue);
    if (performance.now() < effectUntil && activeBankEvent) {
      const remaining = (effectUntil - performance.now()) / 700;
      ctx.save(); ctx.globalAlpha = Math.min(1, remaining); ctx.textAlign = 'center'; ctx.font = 'bold 34px system-ui'; ctx.fillStyle = '#ffe28a'; ctx.shadowColor = '#172018'; ctx.shadowBlur = 8; ctx.fillText('BANK!', activeBankEvent.x, activeBankEvent.y - 28); ctx.restore();
      ctx.save(); ctx.globalAlpha = Math.min(0.7, remaining); ctx.fillStyle = '#f8d06a'; ctx.fillRect(TABLE.rail, TABLE.rail - 5, TABLE.width - TABLE.rail * 2, 5); ctx.fillRect(TABLE.rail, TABLE.height - TABLE.rail, TABLE.width - TABLE.rail * 2, 5); ctx.restore();
    }
    const aim = input.getAim();
    if (aim) {
      const dx = game.cue.x - aim.to.x, dy = game.cue.y - aim.to.y, length = Math.hypot(dx, dy) || 1;
      const ux = dx / length, uy = dy / length, minX = TABLE.rail + game.cue.radius, maxX = TABLE.width - minX, minY = TABLE.rail + game.cue.radius, maxY = TABLE.height - minY;
      const hits = []; if (ux > 0) hits.push((maxX - game.cue.x) / ux); if (ux < 0) hits.push((minX - game.cue.x) / ux); if (uy > 0) hits.push((maxY - game.cue.y) / uy); if (uy < 0) hits.push((minY - game.cue.y) / uy);
      const distance = Math.min(...hits.filter((d) => d > 0)), bx = game.cue.x + ux * distance, by = game.cue.y + uy * distance;
      ctx.beginPath(); ctx.moveTo(game.cue.x, game.cue.y); ctx.lineTo(bx, by); ctx.strokeStyle = '#fff9'; ctx.lineWidth = 2 + aim.power * 3; ctx.setLineDash([7, 6]); ctx.stroke(); ctx.setLineDash([]);
      let rx = ux, ry = uy; if (Math.abs(bx - minX) < 1 || Math.abs(bx - maxX) < 1) rx *= -1; else ry *= -1;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + rx * Math.min(180, 80 + aim.power * 100), by + ry * Math.min(180, 80 + aim.power * 100)); ctx.strokeStyle = '#e6aa38'; ctx.setLineDash([5, 5]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#16221d'; ctx.fillRect(TABLE.rail, 18, 164, 12); ctx.fillStyle = '#e6aa38'; ctx.fillRect(TABLE.rail + 2, 20, 160 * aim.power, 8);
    }
  }
  levelLabel.textContent = game ? `Level ${game.levelId}: ${game.levelName}` : `Level ${LEVELS[levelIndex].id}: ${LEVELS[levelIndex].name}`;
  if (state === 'menu') status.textContent = 'Ready · choose a level, then start.';
  else if (state === 'won') status.textContent = `Level ${game.levelId} clear! Score: ${game.score} · Time: ${Math.ceil(game.timeLeft)}s`;
  else if (state === 'lost') status.textContent = `Level ${game.levelId} lost · Time: ${Math.ceil(game.timeLeft)}s · Score: ${game.score}. Reset to try again.`;
  else {
    const timeText = game.timeLeft <= game.warningSeconds ? `⚠ ${Math.ceil(game.timeLeft)}s — hurry!` : `Time: ${Math.ceil(game.timeLeft)}s`; 
    status.textContent = `Level ${game.levelId} · ${game.targets.filter(t => t.hit).length}/${game.targets.length} targets · ${game.maxShots - game.shots} shots left · ${timeText} · Score: ${game.score} · ${game.hint}`;
  }
  if (state !== 'playing') {
    ctx.fillStyle = '#07130fdb'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center'; ctx.fillStyle = state === 'won' ? '#e6aa38' : '#f4f1df';
    ctx.font = 'bold 42px system-ui';
    ctx.fillText(state === 'menu' ? 'BILLIARDS BANK' : state === 'won' ? 'LEVEL COMPLETE' : state === 'lost' ? 'GAME OVER' : 'PAUSED', canvas.width / 2, canvas.height / 2 - 56);
    ctx.fillStyle = '#f4f1df'; ctx.font = '20px system-ui';
    if (game && state !== 'menu') {
      ctx.fillText(`Level ${game.levelId}: ${game.levelName}`, canvas.width / 2, canvas.height / 2 - 28);
      ctx.fillText(`Final score: ${game.score}`, canvas.width / 2, canvas.height / 2 + 4);
      ctx.fillText(`${game.targets.filter((t) => t.hit).length}/${game.targets.length} targets · ${game.shots}/${game.maxShots} shots · ${Math.ceil(game.timeLeft)}s left`, canvas.width / 2, canvas.height / 2 + 36);
    }
    ctx.font = '16px system-ui'; ctx.fillStyle = '#d8dfb9';
    ctx.fillText(state === 'menu' ? 'Press Start game to play' : 'Press R or use Reset level to try again', canvas.width / 2, canvas.height / 2 + 76);
  }
}
function frame(timestamp) {
  if (state === 'playing' && game) {
    if (previousFrame !== null) game.timeLeft = Math.max(0, game.timeLeft - (timestamp - previousFrame) / 1000);
    if (game.timeLeft <= 0) { game.timeLeft = 0; game.state = 'lost'; state = 'lost'; }
    else { update(game); state = game.state; if (state === 'won' && levelIndex < LEVELS.length - 1) advanceAt ??= timestamp + 1400; }
  }
  previousFrame = timestamp; draw();
  if (advanceAt !== null && timestamp >= advanceAt) { levelIndex += 1; select.value = String(levelIndex); startLevel(); }
  requestAnimationFrame(frame);
}
frame();















