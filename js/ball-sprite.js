export function createBallSprite(ctx) {
  return function drawBall(ball) {
    const { x, y, radius, color } = ball;
    ctx.save();
    ctx.shadowColor = '#0008'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 3;
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
    const shade = ctx.createRadialGradient(x - radius * .38, y - radius * .46, 2, x, y, radius);
    shade.addColorStop(0, '#fff'); shade.addColorStop(.24, color); shade.addColorStop(1, '#151b18');
    ctx.fillStyle = shade; ctx.fill(); ctx.restore();
  };
}
