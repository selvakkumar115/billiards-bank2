import { TABLE } from './config.js';

export function createInput(canvas, onShot) {
  let aiming = false;
  let pointer = null;
  let drag = { x: 0, y: 0 };

  // Convert CSS/client coordinates to the canvas's logical drawing coordinates.
  function point(event) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    const game = canvas.game;
    if (!game || game.state !== 'playing' || game.moving) return;
    pointer = point(event);
    if (Math.hypot(pointer.x - game.cue.x, pointer.y - game.cue.y) > TABLE.ballRadius * 2.5) return;
    aiming = true;
    drag = { x: pointer.x, y: pointer.y };
    canvas.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', (event) => {
    pointer = point(event);
    if (aiming) event.preventDefault();
  });

  function release(event) {
    if (!aiming) return;
    pointer = point(event);
    aiming = false;
    const game = canvas.game;
    if (!game || game.state !== 'playing') return;
    const dx = game.cue.x - pointer.x;
    const dy = game.cue.y - pointer.y;
    if (Math.hypot(dx, dy) > 2) onShot(dx, dy);
  }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', () => { aiming = false; });

  return {
    isAiming: () => aiming,
    getAim: () => aiming && pointer ? { from: drag, to: pointer, power: Math.min(1, Math.hypot(pointer.x - drag.x, pointer.y - drag.y) / 220) } : null
  };
}
