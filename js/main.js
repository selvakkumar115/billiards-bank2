import { TABLE } from './config.js';
import { LEVELS } from './levels.js';
import { createGame, shoot, update } from './game.js';
import { createInput } from './input.js';
const canvas = document.querySelector('#game-canvas'), ctx = canvas.getContext('2d'), select = document.querySelector('#level-select'), status = document.querySelector('#status');
let levelIndex = 0, state = 'menu', game = null, pointer = null;
const startButton = document.createElement('button'); startButton.type = 'button'; startButton.textContent = 'Start game'; startButton.id = 'start-button'; document.querySelector('.toolbar').append(startButton);
function startLevel() { game = createGame(LEVELS[levelIndex]); canvas.game = game; state = 'playing'; }
const input = createInput(canvas, (dx, dy) => { if (state === 'playing') shoot(game, dx, dy); });
canvas.addEventListener('pointermove', (event) => { const rect = canvas.getBoundingClientRect(); pointer = { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height }; });
select.addEventListener('change', () => { levelIndex = Number(select.value); if (state !== 'menu') startLevel(); });
startButton.addEventListener('click', startLevel);
document.querySelector('#reset-button').addEventListener('click', () => { if (state === 'menu') startLevel(); else startLevel(); });
window.addEventListener('keydown', (event) => { if (event.key.toLowerCase() === 'r' && state !== 'menu') startLevel(); if (event.key === 'Enter' && state !== 'playing') startLevel(); });
function drawBall(x, y, color) { ctx.beginPath(); ctx.arc(x, y, TABLE.ballRadius, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = '#fff9'; ctx.stroke(); }
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = '#07593c'; ctx.fillRect(TABLE.rail, TABLE.rail, canvas.width - TABLE.rail * 2, canvas.height - TABLE.rail * 2);
  ctx.strokeStyle = '#58a77d'; ctx.lineWidth = 2; ctx.strokeRect(TABLE.rail + 15, TABLE.rail + 15, canvas.width - (TABLE.rail + 15) * 2, canvas.height - (TABLE.rail + 15) * 2);
  if (game) { game.targets.forEach((t) => drawBall(t.x, t.y, t.hit ? '#d8dfb9' : '#e0a52b')); drawBall(game.cue.x, game.cue.y, '#f6f3df');
    const aim = input.getAim();
    if (aim) { const dx = game.cue.x - aim.to.x, dy = game.cue.y - aim.to.y; ctx.beginPath(); ctx.moveTo(game.cue.x, game.cue.y); ctx.lineTo(game.cue.x + dx, game.cue.y + dy); ctx.strokeStyle = '#fff9'; ctx.lineWidth = 2 + aim.power * 3; ctx.setLineDash([7, 6]); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#f4f1df'; ctx.fillRect(TABLE.rail, 18, 160, 8); ctx.fillStyle = '#e0a52b'; ctx.fillRect(TABLE.rail, 18, 160 * aim.power, 8); }
  }
  if (state === 'menu') { status.textContent = 'Ready · choose a level, then start.'; }
  else { status.textContent = state === 'won' ? `Level clear! ${game.shots} shots.` : state === 'lost' ? 'Out of shots — reset to try again.' : `${game.targets.filter(t => t.hit).length}/${game.targets.length} targets · shot ${game.shots}/${TABLE.maxShots}`; }
  if (state !== 'playing') { ctx.fillStyle = '#07130fe8'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.textAlign = 'center'; ctx.fillStyle = '#f4f1df'; ctx.font = 'bold 38px system-ui'; ctx.fillText(state === 'menu' ? 'BILLIARDS BANK' : state.toUpperCase(), canvas.width / 2, canvas.height / 2 - 12); ctx.font = '18px system-ui'; ctx.fillText(state === 'menu' ? 'Press Start game to play' : 'Press Enter or Reset level to continue', canvas.width / 2, canvas.height / 2 + 28); }
}
function frame() { if (state === 'playing') { update(game); state = game.state; } draw(); requestAnimationFrame(frame); }
frame();

