export const LEVELS = [
  {
    id: 1, name: 'Corner Practice', cue: { x: 170, y: 300 },
    targets: [{ x: 700, y: 150 }, { x: 700, y: 450 }],
    maxShots: 8, timeLimit: 120, hint: 'Bank off a side cushion before hitting each target.'
  },
  {
    id: 2, name: 'The Double Bank', cue: { x: 450, y: 300 },
    targets: [{ x: 730, y: 115 }, { x: 730, y: 485 }, { x: 170, y: 300 }],
    maxShots: 10, timeLimit: 75, warningSeconds: 10,
    hint: 'Three targets: bank each shot. Hurry during the final 10 seconds.',
    movingWall: { width: 18, height: 150, centerX: 480, centerY: 300, travel: 180, speed: 0.22 }
  }
];
