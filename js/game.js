import { TABLE } from './config.js';
export function createGame(level) { return { cue: { ...level.cue }, targets: level.targets.map((p) => ({ ...p, hit: false })), vx: 0, vy: 0, moving: false, banked: false, shots: 0, state: 'playing' }; }
export function shoot(game, dx, dy) { const length = Math.hypot(dx, dy); if (!length || game.moving || game.state !== 'playing' || game.shots >= TABLE.maxShots) return; const speed = Math.min(TABLE.maxSpeed, length * TABLE.shotPower); game.vx = dx / length * speed; game.vy = dy / length * speed; game.moving = true; game.banked = false; game.shots += 1; }
export function update(game) {
  if (!game.moving || game.state !== 'playing') return;
  game.cue.x += game.vx; game.cue.y += game.vy;
  const min = TABLE.rail + TABLE.ballRadius, maxX = TABLE.width - min, maxY = TABLE.height - min;
  if (game.cue.x < min || game.cue.x > maxX) { game.cue.x = Math.max(min, Math.min(maxX, game.cue.x)); game.vx *= -1; game.banked = true; }
  if (game.cue.y < min || game.cue.y > maxY) { game.cue.y = Math.max(min, Math.min(maxY, game.cue.y)); game.vy *= -1; game.banked = true; }
  game.targets.forEach((target) => { if (!target.hit && Math.hypot(game.cue.x - target.x, game.cue.y - target.y) < TABLE.ballRadius * 2 && game.banked) target.hit = true; });
  game.vx *= TABLE.friction; game.vy *= TABLE.friction;
  if (Math.hypot(game.vx, game.vy) < TABLE.stopSpeed) { game.vx = game.vy = 0; game.moving = false; if (game.targets.every((t) => t.hit)) game.state = 'won'; else if (game.shots >= TABLE.maxShots) game.state = 'lost'; }
}
