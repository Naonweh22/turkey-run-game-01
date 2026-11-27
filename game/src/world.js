// Gobble Dash — the world: obstacles, corn, haystacks and the farmer.
// One clear job: spawn hazards, move the farmer, and decide collisions.
import { GROUND_Y, TURKEY, FARMER, stageAt } from './config.js';

let nextId = 1;

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createWorld(seed = 20261128) {
  const rng = makeRng(seed);
  return {
    rng,
    obstacles: [],
    corns: [],
    hays: [],
    spawnTimer: 0.9,
    farmer: {
      gap: FARMER.startGap,
      searching: 0,
      searchTimer: 8,
      frame: 0,
    },
    shake: 0,
  };
}

function pickKind(rng, stageName) {
  const roll = rng();
  if (stageName === 'THE KITCHEN') {
    if (roll < 0.3) return 'oven';
    if (roll < 0.55) return 'knife';
    if (roll < 0.72) return 'fence';
    if (roll < 0.86) return 'rack';
    return 'knifeDrop';
  }
  if (stageName === 'BARN & YARD') {
    if (roll < 0.34) return 'fence';
    if (roll < 0.55) return 'rack';
    if (roll < 0.72) return 'knife';
    if (roll < 0.86) return 'hay';
    return 'knifeDrop';
  }
  if (roll < 0.4) return 'fence';
  if (roll < 0.62) return 'rack';
  if (roll < 0.8) return 'hay';
  return 'knife';
}

function spawnObstacle(world, distance, speed) {
  const stage = stageAt(distance);
  const kind = pickKind(world.rng, stage.name);
  const base = { id: nextId++, kind, x: 1000, passed: false, t: 0 };
  if (kind === 'fence') Object.assign(base, { w: 46, h: 64, y: GROUND_Y - 64 });
  else if (kind === 'rack') Object.assign(base, { w: 60, h: 46, y: GROUND_Y - 108, low: true });
  else if (kind === 'oven') Object.assign(base, { w: 84, h: 96, y: GROUND_Y - 96, hot: true });
  else if (kind === 'knife') Object.assign(base, { w: 26, h: 74, y: GROUND_Y - 74 });
  else if (kind === 'knifeDrop') Object.assign(base, { w: 30, h: 90, y: -90, falling: true, vy: 0, warnX: 1000 });
  else if (kind === 'hay') {
    world.hays.push({ id: nextId++, x: 1000, w: 92, h: 62, y: GROUND_Y - 62 });
    return;
  }
  world.obstacles.push(base);
  // A corn cob rides above most obstacles as a reward for jumping well.
  if (kind !== 'knifeDrop' && world.rng() < 0.55) {
    world.corns.push({ id: nextId++, x: 1022, y: GROUND_Y - 150, taken: false, bob: world.rng() * 6 });
  }
  void speed;
}

function spawnCornLine(world) {
  const y = GROUND_Y - 120 - world.rng() * 60;
  for (let i = 0; i < 3; i++) {
    world.corns.push({ id: nextId++, x: 1020 + i * 44, y, taken: false, bob: i * 2 });
  }
}

export function updateWorld(world, dt, state) {
  const stage = stageAt(state.distance);
  const speed = 300 + state.distance * 0.22 + (state.dashing ? TURKEY.dashBoost : 0);

  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    const [slow, fast] = stage.spawnEvery;
    world.spawnTimer = slow + world.rng() * (fast - slow + 0.5);
    if (world.rng() < 0.22) spawnCornLine(world);
    else spawnObstacle(world, state.distance, speed);
  }

  for (const ob of world.obstacles) {
    ob.t += dt;
    if (ob.falling) {
      ob.vy += 2600 * dt;
      ob.y += ob.vy * dt;
      if (ob.y >= GROUND_Y - ob.h) {
        ob.y = GROUND_Y - ob.h;
        ob.falling = false;
        ob.stuck = 1.4;
      }
    } else {
      ob.x -= speed * dt;
      if (ob.stuck) ob.stuck -= dt;
    }
  }
  world.obstacles = world.obstacles.filter((o) => o.x > -140 && !(o.stuck && o.stuck <= 0 && o.kind === 'knifeDrop'));
  for (const c of world.corns) c.x -= speed * dt;
  world.corns = world.corns.filter((c) => c.x > -40 && !c.taken);
  for (const h of world.hays) h.x -= speed * dt;
  world.hays = world.hays.filter((h) => h.x > -140);

  // The farmer: closes in when the turkey stumbles, falls back on dashes and
  // corn, and now and then stops to search, giving the turkey breathing room.
  const f = world.farmer;
  f.frame += dt;
  if (f.searching > 0) {
    f.searching -= dt;
  } else {
    f.searchTimer -= dt;
    if (f.searchTimer <= 0) {
      f.searching = 1.6;
      f.searchTimer = FARMER.searchEveryMin + world.rng() * (FARMER.searchEveryMax - FARMER.searchEveryMin);
      state.events.push('farmerSearch');
    }
    const chase = stage.farmerSpeed + state.distance * 0.045;
    f.gap -= (chase - 88) * dt * 0.55;
  }
  if (state.dashing) f.gap += 34 * dt;
  f.gap = Math.max(FARMER.catchGap - 40, Math.min(320, f.gap));
  if (world.shake > 0) world.shake -= dt;
  return speed;
}

export function turkeyHitsObstacle(turkey, ob) {
  const tx0 = turkey.x - TURKEY.w / 2 + 8;
  const tx1 = turkey.x + TURKEY.w / 2 - 8;
  const ty0 = turkey.y - turkey.h + 6;
  const ty1 = turkey.y;
  const ox0 = ob.x;
  const ox1 = ob.x + ob.w;
  const oy0 = ob.y;
  const oy1 = ob.y + ob.h;
  if (tx1 < ox0 || tx0 > ox1 || ty1 < oy0 || ty0 > oy1) return false;
  // Landing on top of a fence or oven is a clean jump, not a hit.
  if (!ob.low && !ob.falling && turkey.vy > 0 && ty1 - oy0 < 18) return false;
  return true;
}

export function nearHaystack(turkey, world) {
  return world.hays.find((h) => Math.abs(turkey.x - (h.x + h.w / 2)) < 70);
}
