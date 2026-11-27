// Gobble Dash — tuning and stage table.
// One clear job: every number the game balances on lives here.
export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 468;
export const WIN_DISTANCE = 1000;

export const TURKEY = {
  x: 170,
  w: 58,
  h: 52,
  jumpVel: -640,
  gravity: 1750,
  dashTime: 0.22,
  dashBoost: 260,
};

export const FARMER = {
  startGap: 210,
  catchGap: 8,
  baseSpeed: 96,
  searchEveryMin: 7,
  searchEveryMax: 12,
};

// Stages the run travels through, farmyard first, kitchen last.
export const STAGES = [
  {
    name: 'FARMYARD',
    from: 0,
    to: 350,
    sky: ['#ffd9a0', '#ffb36b'],
    ground: '#c98f4e',
    grass: '#7da23f',
    spawnEvery: [1.15, 0.8],
    farmerSpeed: 96,
  },
  {
    name: 'BARN & YARD',
    from: 350,
    to: 700,
    sky: ['#f7b267', '#e07a4f'],
    ground: '#a9713d',
    grass: '#6d8f3a',
    spawnEvery: [0.95, 0.65],
    farmerSpeed: 112,
  },
  {
    name: 'THE KITCHEN',
    from: 700,
    to: 1000,
    sky: ['#e8a06a', '#c96a4a'],
    ground: '#8a5a34',
    grass: '#5d7a33',
    spawnEvery: [0.8, 0.52],
    farmerSpeed: 128,
  },
];

export function stageAt(distance) {
  for (const stage of STAGES) {
    if (distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function stageProgress(distance) {
  const stage = stageAt(distance);
  return (distance - stage.from) / (stage.to - stage.from);
}
