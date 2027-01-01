import { TABLE } from './config.js';

function makeBall(x, y, color, type) {
  return { x, y, vx: 0, vy: 0, radius: TABLE.ballRadius, color, type };
}
export function createGame(level) {
  return {
    cue: makeBall(level.cue.x, level.cue.y, '#e8e8de', 'cue'),
    targets: level.targets.map((p) => ({ ...makeBall(p.x, p.y, '#e6aa38', 'target'), hit: false })),
    moving: false, banked: false, shots: 0, state: 'playing'
  };
}
export function shoot(game, dx, dy) {
  const length = Math.hypot(dx, dy);
  if (!length || game.moving || game.state !== 'playing' || game.shots >= TABLE.maxShots) return;
  const speed = Math.min(TABLE.maxSpeed, length * TABLE.shotPower);
  game.cue.vx = dx / length * speed;
  game.cue.vy = dy / length * speed;
  game.moving = true; game.banked = false; game.shots += 1;
}
export function update(game) {
  if (!game.moving || game.state !== 'playing') return;
  const cue = game.cue;
  cue.x += cue.vx; cue.y += cue.vy;
  const min = TABLE.rail + cue.radius, maxX = TABLE.width - min, maxY = TABLE.height - min;
  if (cue.x < min || cue.x > maxX) { cue.x = Math.max(min, Math.min(maxX, cue.x)); cue.vx *= -1; game.banked = true; }
  if (cue.y < min || cue.y > maxY) { cue.y = Math.max(min, Math.min(maxY, cue.y)); cue.vy *= -1; game.banked = true; }
  for (const target of game.targets) {
    if (!target.hit && Math.hypot(cue.x - target.x, cue.y - target.y) < cue.radius + target.radius && game.banked) target.hit = true;
  }
  cue.vx *= TABLE.friction; cue.vy *= TABLE.friction;
  if (Math.hypot(cue.vx, cue.vy) < TABLE.stopSpeed) {
    cue.vx = 0; cue.vy = 0; game.moving = false;
    if (game.targets.every((target) => target.hit)) game.state = 'won';
    else if (game.shots >= TABLE.maxShots) game.state = 'lost';
  }
}
