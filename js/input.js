export function createInput(canvas, onShot) {
  let aiming = false;
  const point = (event) => { const rect = canvas.getBoundingClientRect(); return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height }; };
  canvas.addEventListener('pointerdown', (event) => { const p = point(event); if (Math.hypot(p.x - canvas.game.cue.x, p.y - canvas.game.cue.y) <= 36 && !canvas.game.moving) { aiming = true; canvas.setPointerCapture(event.pointerId); } });
  canvas.addEventListener('pointerup', (event) => { if (!aiming) return; aiming = false; const p = point(event); const dx = canvas.game.cue.x - p.x, dy = canvas.game.cue.y - p.y; onShot(dx, dy); });
  return { isAiming: () => aiming, getPointer: (event) => point(event) };
}
