import { TABLE } from './config.js';

function makeBall(x, y, color, type) {
  return { x, y, vx: 0, vy: 0, radius: TABLE.ballRadius, color, type, bankedThisShot: false };
}
export function createGame(level) {
  return {
    levelId: level.id,
    levelName: level.name,
    cue: { ...makeBall(level.cue.x, level.cue.y, '#e8e8de', 'cue'), startX: level.cue.x, startY: level.cue.y },
    targets: level.targets.map((p) => ({ ...makeBall(p.x, p.y, '#e6aa38', 'target'), hit: false, respotX: p.x, respotY: p.y })),
    moving: false, banked: false, shots: 0, score: 0, bankedTargets: 0, maxShots: level.maxShots ?? TABLE.maxShots, timeLeft: level.timeLimit ?? TABLE.levelSeconds, warningSeconds: level.warningSeconds ?? 10, hint: level.hint, movingWall: level.movingWall ? { ...level.movingWall, x: level.movingWall.centerX, y: level.movingWall.centerY, direction: 1, vx: 0, vy: 0 } : null, bankEvent: null, state: 'playing'
  };
}
export function shoot(game, dx, dy) {
  const length = Math.hypot(dx, dy);
  if (!length || game.moving || game.state !== 'playing' || game.shots >= game.maxShots) return;
  const speed = Math.min(TABLE.maxSpeed, length * TABLE.shotPower);
  game.cue.vx = dx / length * speed;
  game.cue.vy = dy / length * speed;
  game.cue.bankedThisShot = false;
  for (const target of game.targets) target.bankedThisShot = false;
  game.moving = true; game.banked = false; game.shots += 1;
}

function resolveCushions(ball, game) {
  const minX = TABLE.rail + ball.radius, maxX = TABLE.width - minX;
  const minY = TABLE.rail + ball.radius, maxY = TABLE.height - minY;
  let bounced = false;
  if (ball.x < minX) { ball.x = minX; if (ball.vx < 0) ball.vx = -ball.vx; bounced = true; }
  else if (ball.x > maxX) { ball.x = maxX; if (ball.vx > 0) ball.vx = -ball.vx; bounced = true; }
  if (ball.y < minY) { ball.y = minY; if (ball.vy < 0) ball.vy = -ball.vy; bounced = true; }
  else if (ball.y > maxY) { ball.y = maxY; if (ball.vy > 0) ball.vy = -ball.vy; bounced = true; }
  if (bounced) { ball.bankedThisShot = true; if (ball.type === 'cue') game.bankEvent = { x: ball.x, y: ball.y, kind: 'cushion' }; }
}
function resolveBallCollision(a, b) {
  let dx = b.x - a.x, dy = b.y - a.y, distance = Math.hypot(dx, dy);
  const minimum = a.radius + b.radius;
  if (distance >= minimum) return false;
  if (distance < 0.0001) { dx = 1; dy = 0; distance = 1; }
  const nx = dx / distance, ny = dy / distance, overlap = minimum - distance;
  a.x -= nx * overlap / 2; a.y -= ny * overlap / 2; b.x += nx * overlap / 2; b.y += ny * overlap / 2;
  const relative = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (relative < 0) { a.vx += relative * nx; a.vy += relative * ny; b.vx -= relative * nx; b.vy -= relative * ny; }
  return true;
}
function resolveMovingWall(ball, wall, game) {
  if (!wall) return;
  const halfW = wall.width / 2, halfH = wall.height / 2;
  const nearestX = Math.max(wall.x - halfW, Math.min(ball.x, wall.x + halfW));
  const nearestY = Math.max(wall.y - halfH, Math.min(ball.y, wall.y + halfH));
  let dx = ball.x - nearestX, dy = ball.y - nearestY;
  if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) {
    const choices = [
      { distance: Math.abs(ball.x - (wall.x - halfW)), nx: -1, ny: 0, move: wall.x - halfW - ball.radius - 1 },
      { distance: Math.abs(wall.x + halfW - ball.x), nx: 1, ny: 0, move: wall.x + halfW + ball.radius + 1 },
      { distance: Math.abs(ball.y - (wall.y - halfH)), nx: 0, ny: -1, move: wall.y - halfH - ball.radius - 1 },
      { distance: Math.abs(wall.y + halfH - ball.y), nx: 0, ny: 1, move: wall.y + halfH + ball.radius + 1 }
    ].sort((a, b) => a.distance - b.distance);
    const side = choices[0];
    if (side.nx) ball.x = side.move; else ball.y = side.move;
    dx = side.nx; dy = side.ny;
  }
  const distance = Math.hypot(dx, dy);
  if (distance >= ball.radius) return;
  const nx = distance ? dx / distance : 1, ny = distance ? dy / distance : 0;
  const push = ball.radius - distance + 1;
  ball.x += nx * push; ball.y += ny * push;
  const relative = (ball.vx - wall.vx) * nx + (ball.vy - wall.vy) * ny;
  if (relative < 0) { ball.vx -= relative * nx; ball.vy -= relative * ny; }
  ball.vx += wall.vx * 0.12; ball.vy += wall.vy * 0.12;
  if (ball.type === 'cue') ball.bankedThisShot = true;
}

function clampToTable(ball) {
  const min = TABLE.rail + ball.radius;
  ball.x = Math.max(min, Math.min(TABLE.width - min, ball.x));
  ball.y = Math.max(min, Math.min(TABLE.height - min, ball.y));
}
function respot(target, game) {
  const min = TABLE.rail + target.radius, maxX = TABLE.width - min, maxY = TABLE.height - min;
  const candidates = [
    [target.respotX, target.respotY], [target.respotX, min + 20], [target.respotX, maxY - 20],
    [TABLE.width / 2, target.respotY], [TABLE.width / 2, TABLE.height / 2]
  ];
  const balls = [game.cue, ...game.targets.filter((other) => other !== target && !other.hit)];
  const spot = candidates.map(([x, y]) => ({ x: Math.max(min, Math.min(maxX, x)), y: Math.max(min, Math.min(maxY, y)) }))
    .find(({ x, y }) => balls.every((ball) => Math.hypot(ball.x - x, ball.y - y) >= ball.radius + target.radius + 2));
  if (spot) { target.x = spot.x; target.y = spot.y; }
  target.vx = 0; target.vy = 0;
}

export function update(game) {
  if (game.state !== 'playing') return;
  game.bankEvent = null;
  const balls = [game.cue, ...game.targets.filter((target) => !target.hit)];
  if (!game.moving && game.movingWall) {
    advanceWall(game.movingWall);
    for (const ball of balls) resolveMovingWall(ball, game.movingWall, game);
    game.moving = balls.some((ball) => Math.hypot(ball.vx, ball.vy) >= TABLE.stopSpeed);
    if (!game.moving) return;
  } else if (!game.moving) return;
  let cuePotted = false;
  const fastest = Math.max(...balls.map((ball) => Math.hypot(ball.vx, ball.vy)));
  const steps = Math.max(1, Math.ceil(fastest / (TABLE.ballRadius * 0.65)));
  const frictionStep = Math.pow(TABLE.friction, 1 / steps);
  for (let step = 0; step < steps; step += 1) {
    if (game.movingWall) advanceWall(game.movingWall, steps);
    for (const ball of balls) {
      ball.x += ball.vx / steps; ball.y += ball.vy / steps;
      const pocketRadius = TABLE.ballRadius * 1.15;
      const pocketed = [[TABLE.rail, TABLE.rail], [TABLE.width - TABLE.rail, TABLE.rail], [TABLE.rail, TABLE.height - TABLE.rail], [TABLE.width - TABLE.rail, TABLE.height - TABLE.rail]].some(([px, py]) => Math.hypot(ball.x - px, ball.y - py) <= pocketRadius);
      if (pocketed) {
        if (ball.type === 'cue') { cuePotted = true; ball.vx = 0; ball.vy = 0; }
        else { ball.hit = true; ball.vx = 0; ball.vy = 0; }
        continue;
      }
      resolveCushions(ball, game);
      resolveMovingWall(ball, game.movingWall, game);
    }
    for (let i = 0; i < balls.length; i += 1) for (let j = i + 1; j < balls.length; j += 1) resolveBallCollision(balls[i], balls[j]);
    for (const ball of balls) { ball.vx *= frictionStep; ball.vy *= frictionStep; if (Math.hypot(ball.vx, ball.vy) < TABLE.stopSpeed) ball.vx = ball.vy = 0; }
  }
  if (cuePotted) {
    game.cue.x = game.cue.startX; game.cue.y = game.cue.startY;
    game.cue.vx = 0; game.cue.vy = 0; game.cue.bankedThisShot = false;
    for (const target of game.targets) { target.vx = 0; target.vy = 0; }
    game.moving = false;
    if (game.shots >= game.maxShots) game.state = 'lost';
    return;
  }
  for (const target of game.targets) {
    if (target.hit) continue;
    const touching = Math.hypot(game.cue.x - target.x, game.cue.y - target.y) <= game.cue.radius + target.radius + 0.5;
    if (!touching) continue;
    if (game.cue.bankedThisShot || target.bankedThisShot) { target.hit = true; game.bankedTargets += 1; game.score += 100; game.bankEvent = { x: target.x, y: target.y, kind: 'bank' }; }
    else respot(target, game);
  }
  balls.forEach(clampToTable);
  game.banked = game.cue.bankedThisShot || game.targets.some((target) => target.bankedThisShot);
  game.moving = balls.some((ball) => Math.hypot(ball.vx, ball.vy) >= TABLE.stopSpeed);
  if (!game.moving) {
    if (game.targets.every((target) => target.hit)) { game.state = 'won'; game.score += (game.maxShots - game.shots) * 50; }
    else if (game.shots >= game.maxShots) game.state = 'lost';
  }
}

function advanceWall(wall, steps = 1) {
  wall.x += wall.direction * wall.speed / steps;
  if (Math.abs(wall.x - wall.centerX) >= wall.travel) {
    wall.x = wall.centerX + Math.sign(wall.x - wall.centerX) * wall.travel;
    wall.direction *= -1;
  }
  wall.vx = wall.direction * wall.speed;
}








