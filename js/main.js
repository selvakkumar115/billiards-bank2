import { TABLE } from './config.js';
import { LEVELS } from './levels.js';
import { createGame, shoot, update } from './game.js';
import { createInput } from './input.js';
const canvas = document.querySelector('#game-canvas'), ctx = canvas.getContext('2d'), select = document.querySelector('#level-select'), status = document.querySelector('#status');
let levelIndex = 0, state = 'menu', game = null;
const startButton = document.createElement('button'); startButton.type = 'button'; startButton.textContent = 'Start game'; startButton.id = 'start-button'; document.querySelector('.toolbar').append(startButton);
function startLevel() { game = createGame(LEVELS[levelIndex]); canvas.game = game; state = 'playing'; }
const input = createInput(canvas, (dx, dy) => { if (state === 'playing') shoot(game, dx, dy); });
select.addEventListener('change', () => { levelIndex = Number(select.value); if (state !== 'menu') startLevel(); });
startButton.addEventListener('click', startLevel);
document.querySelector('#reset-button').addEventListener('click', startLevel);
window.addEventListener('keydown', (event) => { if (event.key.toLowerCase() === 'r' && state !== 'menu') startLevel(); if (event.key === 'Enter' && state !== 'playing') startLevel(); });
function drawBall(x, y, color) { ctx.save(); ctx.shadowColor = '#0008'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 3; ctx.beginPath(); ctx.arc(x, y, TABLE.ballRadius, 0, Math.PI * 2); const shade = ctx.createRadialGradient(x - 5, y - 6, 2, x, y, TABLE.ballRadius); shade.addColorStop(0, '#fff'); shade.addColorStop(.24, color); shade.addColorStop(1, '#151b18'); ctx.fillStyle = shade; ctx.fill(); ctx.restore(); }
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
  for (const [x, y] of [[r, r], [w / 2, r], [w-r, r], [r, h-r], [w/2, h-r], [w-r, h-r]]) { ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fillStyle = '#101714'; ctx.fill(); ctx.strokeStyle = '#b58a53'; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.fillStyle = '#d2b176'; ctx.fillRect(r + 10, h / 2 - 1, 22, 2); ctx.fillRect(w - r - 32, h / 2 - 1, 22, 2);
}
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height); drawRoom();
  if (game) { game.targets.forEach((t) => drawBall(t.x, t.y, t.hit ? '#c2c9ae' : '#e6aa38')); drawBall(game.cue.x, game.cue.y, '#e8e8de');
    const aim = input.getAim(); if (aim) { const dx = game.cue.x - aim.to.x, dy = game.cue.y - aim.to.y; ctx.beginPath(); ctx.moveTo(game.cue.x, game.cue.y); ctx.lineTo(game.cue.x + dx, game.cue.y + dy); ctx.strokeStyle = '#fff9'; ctx.lineWidth = 2 + aim.power * 3; ctx.setLineDash([7, 6]); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#ddd'; ctx.fillRect(TABLE.rail, 18, 160, 8); ctx.fillStyle = '#e6aa38'; ctx.fillRect(TABLE.rail, 18, 160 * aim.power, 8); }
  }
  if (state === 'menu') status.textContent = 'Ready · choose a level, then start.';
  else status.textContent = state === 'won' ? `Level clear! ${game.shots} shots.` : state === 'lost' ? 'Out of shots — reset to try again.' : `${game.targets.filter(t => t.hit).length}/${game.targets.length} targets · shot ${game.shots}/${TABLE.maxShots}`;
  if (state !== 'playing') { ctx.fillStyle = '#07130fc9'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.textAlign = 'center'; ctx.fillStyle = '#f4f1df'; ctx.font = 'bold 38px system-ui'; ctx.fillText(state === 'menu' ? 'BILLIARDS BANK' : state.toUpperCase(), canvas.width / 2, canvas.height / 2 - 12); ctx.font = '18px system-ui'; ctx.fillText(state === 'menu' ? 'Press Start game to play' : 'Press Enter or Reset level to continue', canvas.width / 2, canvas.height / 2 + 28); }
}
function frame() { if (state === 'playing') { update(game); state = game.state; } draw(); requestAnimationFrame(frame); }
frame();
