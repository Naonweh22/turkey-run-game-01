// Gobble Dash — the game loop, states and rules.
// One clear job: own the state machine (title, play, caught, escaped) and
// wire input, world, audio and rendering together.
import { VIEW_W, VIEW_H, GROUND_Y, TURKEY, WIN_DISTANCE, stageAt } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, updateWorld, turkeyHitsObstacle, nearHaystack } from './world.js';
import { drawWorld, drawHud, drawTitle, drawEnd } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const scene = params.get('scene') || params.get('shot') || 'title';
// Screenshot scenes render one frozen frame so the capture always shows the
// intended state; normal play (no ?scene=) runs live.
const frozenScene = scene === 'play' || scene === 'kitchen';

const input = createInput(canvas);
const audio = createAudio();

function freshState() {
  return {
    mode: 'title',
    score: 0,
    distance: 0,
    lives: 3,
    corn: 0,
    scroll: 0,
    runPhase: 0,
    dashing: false,
    dashTimer: 0,
    dashCooldown: 0,
    banner: 0,
    spotted: 0,
    best: 0,
    events: [],
    turkey: { y: GROUND_Y, vy: 0, ducking: false, hidden: 0, hurt: 0, onGround: true },
  };
}

let state = freshState();
let world = createWorld(20261128);
let lastStage = 'FARMYARD';
let time = 0;

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function startRun() {
  state = freshState();
  state.best = startRun.best || 0;
  world = createWorld(20261128 + Math.floor(Math.random() * 9000));
  lastStage = 'FARMYARD';
  state.mode = 'play';
  state.banner = 2.2;
  audio.unlock();
  audio.gobble();
  setStatus('Running! Jump the fences, dodge the oven and the carving knife.');
}

function endRun(won) {
  state.mode = won ? 'escaped' : 'caught';
  startRun.best = Math.max(startRun.best || 0, state.score);
  state.best = startRun.best;
  if (won) audio.win();
  else audio.yell();
  setStatus(won ? 'You escaped to the woods!' : 'Caught by the farmer.');
}

function hurtTurkey() {
  if (state.turkey.hurt > 0 || state.turkey.hidden > 0) return;
  state.lives -= 1;
  state.turkey.hurt = 1.4;
  world.farmer.gap = Math.max(10, world.farmer.gap - 90);
  world.shake = 0.3;
  state.spotted = 1;
  audio.thud();
  if (state.lives <= 0) endRun(false);
}

function updatePlay(dt) {
  const t = state.turkey;
  // Vertical movement: jump with gravity, duck to slide under racks.
  t.ducking = input.held('duck') && t.onGround;
  if ((input.wasPressed('jump') || input.wasPressed('confirm')) && t.onGround && !t.ducking) {
    t.vy = TURKEY.jumpVel;
    t.onGround = false;
    audio.jump();
  }
  t.vy += 1750 * dt;
  t.y += t.vy * dt;
  if (t.y >= GROUND_Y) {
    t.y = GROUND_Y;
    t.vy = 0;
    t.onGround = true;
  }
  // Dash: a click or Shift gives a burst that opens the gap to the farmer.
  state.dashCooldown -= dt;
  if ((input.wasPressed('dash') || input.takeClick()) && state.dashCooldown <= 0 && !t.ducking) {
    state.dashing = true;
    state.dashTimer = TURKEY.dashTime;
    state.dashCooldown = 1.1;
    audio.dash();
  }
  if (state.dashing) {
    state.dashTimer -= dt;
    if (state.dashTimer <= 0) state.dashing = false;
  }
  // Hiding: duck inside a haystack while the farmer searches.
  const hay = nearHaystack(t, world);
  if (t.hidden > 0) {
    t.hidden -= dt;
    world.farmer.gap = Math.min(320, world.farmer.gap + 26 * dt);
    if (t.hidden <= 0) state.score += 100;
  } else if (hay && t.ducking) {
    t.hidden = 2.2;
    audio.gobble();
  }

  const speed = updateWorld(world, dt, state);
  state.distance += (speed / 34) * dt;
  state.score += dt * 10;
  state.scroll += speed * dt;
  state.runPhase += dt;
  if (t.hurt > 0) t.hurt -= dt;
  if (state.banner > 0) state.banner -= dt;
  if (state.spotted > 0) state.spotted -= dt * 0.8;

  const stage = stageAt(state.distance);
  if (stage.name !== lastStage) {
    lastStage = stage.name;
    state.banner = 2.4;
    audio.spotted();
    setStatus(`Now in ${stage.name}. The farmer is faster here.`);
  }
  for (const ev of state.events) {
    if (ev === 'farmerSearch') setStatus('The farmer stops to search — use the moment!');
  }
  state.events.length = 0;

  // Corn pickups.
  for (const c of world.corns) {
    if (c.taken) continue;
    const dx = c.x - TURKEY.x;
    const dy = c.y - (t.y - 30);
    if (Math.abs(dx) < 42 && Math.abs(dy) < 46) {
      c.taken = true;
      state.corn += 1;
      state.score += 50;
      world.farmer.gap = Math.min(320, world.farmer.gap + 12);
      audio.corn();
    }
  }
  // Obstacle hits.
  for (const ob of world.obstacles) {
    if (ob.falling) continue;
    if (turkeyHitsObstacle(t, ob)) {
      if (ob.hot) {
        hurtTurkey();
        ob.x = -200;
      } else if (!ob.passed) {
        ob.passed = true;
        hurtTurkey();
        state.score = Math.max(0, state.score - 40);
      }
    } else if (!ob.passed && ob.x + ob.w < TURKEY.x - TURKEY.w / 2) {
      ob.passed = true;
      state.score += 20;
    }
  }
  // The farmer catches the turkey when the gap closes.
  if (world.farmer.gap <= 8 && t.hidden <= 0) {
    endRun(false);
    return;
  }
  if (state.distance >= WIN_DISTANCE) {
    state.distance = WIN_DISTANCE;
    endRun(true);
  }
}

function setupScene() {
  if (scene === 'play' || scene === 'kitchen') {
    startRun();
    state.distance = scene === 'kitchen' ? 760 : 180;
    lastStage = stageAt(state.distance).name;
    // Pre-roll the world so the frame is busy: obstacles, corn and the farmer.
    for (let i = 0; i < 90; i++) updateWorld(world, 1 / 60, state);
    // Clear hazards right on the turkey so the frozen frame stays readable,
    // keep the farmer in view at the left edge, and hide the stage banner.
    world.obstacles = world.obstacles.filter((ob) => ob.x > 430);
    world.farmer.gap = 130;
    world.farmer.searching = 0;
    state.banner = 0;
    state.lives = 3;
    state.turkey.hurt = 0;
    // Stage the frame's signature hazards so the screenshot shows them: a
    // fence and a knife rack in the farmyard, the oven and a carving knife
    // in the kitchen, each with a corn cob above it as a jump reward.
    const staged = scene === 'kitchen'
      ? [
          { kind: 'oven', x: 560, w: 84, h: 96, y: GROUND_Y - 96, hot: true },
          { kind: 'knife', x: 760, w: 26, h: 74, y: GROUND_Y - 74 },
        ]
      : [
          { kind: 'fence', x: 520, w: 46, h: 64, y: GROUND_Y - 64 },
          { kind: 'rack', x: 700, w: 60, h: 46, y: GROUND_Y - 108, low: true },
        ];
    for (const ob of staged) {
      world.obstacles.push({ id: 9000 + ob.x, ...ob, passed: false, t: 0 });
      world.corns.push({ id: 9500 + ob.x, x: ob.x + 10, y: GROUND_Y - 150, taken: false, bob: 0 });
    }
    state.score = scene === 'kitchen' ? 2450 : 830;
    state.corn = scene === 'kitchen' ? 14 : 6;
  } else if (scene === 'caught') {
    startRun();
    state.mode = 'caught';
    state.score = 1240;
    state.distance = 512;
    state.corn = 9;
    state.lives = 0;
  } else if (scene === 'escaped') {
    startRun();
    state.mode = 'escaped';
    state.score = 4860;
    state.distance = WIN_DISTANCE;
    state.corn = 23;
    state.lives = 2;
  } else {
    state.mode = 'title';
    state.best = 1240;
  }
}

function resize() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}

window.addEventListener('resize', resize);
resize();
setupScene();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;
  const click = state.mode === 'play' ? null : input.takeClick();
  if (input.wasPressed('mute')) {
    const muted = audio.toggleMute();
    setStatus(muted ? 'Sound off.' : 'Sound on.');
  }
  if (state.mode === 'title') {
    if (input.wasPressed('confirm') || click) startRun();
    drawTitle(ctx, time, state.best);
  } else if (state.mode === 'play') {
    // Clicks during play are dashes, consumed inside updatePlay.
    if (!frozenScene) updatePlay(dt);
    drawWorld(ctx, state, world, time);
    drawHud(ctx, state, world);
  } else {
    if (input.wasPressed('confirm') || click) startRun();
    // Keep the world visible behind the end screen for context.
    drawWorld(ctx, state, world, time);
    drawEnd(ctx, state, state.mode === 'escaped');
  }
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
