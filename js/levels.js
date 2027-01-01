export const LEVELS = [
  {
    name: 'Corner Practice',
    cue: { x: 170, y: 300 },
    targets: [{ x: 700, y: 150 }, { x: 700, y: 450 }],
    maxShots: 8,
    timeLimit: 120,
    hint: 'Aim at a side cushion first, then bank into each target.'
  },
  {
    name: 'The Double Bank',
    cue: { x: 450, y: 300 },
    targets: [{ x: 730, y: 115 }, { x: 730, y: 485 }, { x: 170, y: 300 }],
    maxShots: 12,
    timeLimit: 120,
    hint: 'Use the cushions creatively; every target needs a bank.',
    movingWall: { width: 18, height: 150, centerX: 480, centerY: 300, travel: 180, speed: 0.22 }
  }
];


