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

function resolveCushions(ball, game) {
  const minX = TABLE.rail + ball.radius, maxX = TABLE.width - minX;
  const minY = TABLE.rail + ball.radius, maxY = TABLE.height - minY;
  let bounced = false;
  if (ball.x < minX) { ball.x = minX; if (ball.vx < 0) ball.vx = -ball.vx; bounced = true; }
  else if (ball.x > maxX) { ball.x = maxX; if (ball.vx > 0) ball.vx = -ball.vx; bounced = true; }
  if (ball.y < minY) { ball.y = minY; if (ball.vy < 0) ball.vy = -ball.vy; bounced = true; }
  else if (ball.y > maxY) { ball.y = maxY; if (ball.vy > 0) ball.vy = -ball.vy; bounced = true; }
  if (bounced && ball.type === 'cue') game.banked = true;
}

function resolveBallCollision(a, b) {
  let dx = b.x - a.x, dy = b.y - a.y;
  let distance = Math.hypot(dx, dy);
  const minimum = a.radius + b.radius;
  if (distance >= minimum) return false;
  if (distance < 0.0001) { dx = 1; dy = 0; distance = 1; }
  const nx = dx / distance, ny = dy / distance;
  const overlap = minimum - distance;
  // Separate both balls so they cannot remain embedded after contact.
  a.x -= nx * overlap / 2; a.y -= ny * overlap / 2;
  b.x += nx * overlap / 2; b.y += ny * overlap / 2;
  const relative = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (relative < 0) {
    // Equal-mass, elastic collision: exchange normal velocity components.
    a.vx += relative * nx; a.vy += relative * ny;
    b.vx -= relative * nx; b.vy -= relative * ny;
  }
  return true;
}

function clampToTable(ball) {
  const min = TABLE.rail + ball.radius;
  ball.x = Math.max(min, Math.min(TABLE.width - min, ball.x));
  ball.y = Math.max(min, Math.min(TABLE.height - min, ball.y));
}

export function update(game) {
  if (!game.moving || game.state !== 'playing') return;
  const balls = [game.cue, ...game.targets.filter((target) => !target.hit)];
  const fastest = Math.max(...balls.map((ball) => Math.hypot(ball.vx, ball.vy)));
  // Cap each movement step to a fraction of a ball diameter to avoid tunneling.
  const steps = Math.max(1, Math.ceil(fastest / (TABLE.ballRadius * 0.65)));
  const frictionStep = Math.pow(TABLE.friction, 1 / steps);
  for (let step = 0; step < steps; step += 1) {
    for (const ball of balls) {
      ball.x += ball.vx / steps;
      ball.y += ball.vy / steps;
      resolveCushions(ball, game);
    }
    for (let i = 0; i < balls.length; i += 1) {
      for (let j = i + 1; j < balls.length; j += 1) resolveBallCollision(balls[i], balls[j]);
    }
    for (const ball of balls) {
      ball.vx *= frictionStep;
      ball.vy *= frictionStep;
      if (Math.hypot(ball.vx, ball.vy) < TABLE.stopSpeed) ball.vx = ball.vy = 0;
    }
  }
  for (const target of game.targets) {
    if (!target.hit && Math.hypot(game.cue.x - target.x, game.cue.y - target.y) <= game.cue.radius + target.radius + 0.5 && game.banked) target.hit = true;
  }
  balls.forEach(clampToTable);
  game.moving = balls.some((ball) => Math.hypot(ball.vx, ball.vy) >= TABLE.stopSpeed);
  if (!game.moving) {
    if (game.targets.every((target) => target.hit)) game.state = 'won';
    else if (game.shots >= TABLE.maxShots) game.state = 'lost';
  }
}
