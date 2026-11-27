// Gobble Dash — every drawing lives here, all art drawn with canvas paths.
// One clear job: paint the farm, the kitchen, the turkey, the farmer and the HUD.
import { VIEW_W, VIEW_H, GROUND_Y, TURKEY, WIN_DISTANCE, stageAt } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTurkey(ctx, x, y, opts) {
  const { ducking, hidden, dashing, runPhase, hurt } = opts;
  ctx.save();
  ctx.translate(x, y);
  if (hurt && Math.floor(runPhase * 20) % 2 === 0) ctx.globalAlpha = 0.4;
  const squash = ducking ? 0.62 : 1;
  const stretch = dashing ? 1.18 : 1;
  ctx.scale(stretch, squash);
  if (hidden) ctx.globalAlpha = 0.25;
  // Tail fan.
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.42);
    ctx.fillStyle = i % 2 === 0 ? '#8a5a2b' : '#a06a33';
    ctx.beginPath();
    ctx.ellipse(-26, -26, 9, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.ellipse(-26, -42, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.ellipse(0, -20, 26, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9c6234';
  ctx.beginPath();
  ctx.ellipse(2, -14, 20, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing, flapping with the run.
  const flap = Math.sin(runPhase * 14) * 6;
  ctx.fillStyle = '#5d3517';
  ctx.beginPath();
  ctx.ellipse(-6, -20 + flap * 0.4, 13, 9, -0.5 + flap * 0.02, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = '#e07830';
  ctx.lineWidth = 4;
  const step = Math.sin(runPhase * 14) * 8;
  ctx.beginPath();
  ctx.moveTo(-8, -2);
  ctx.lineTo(-8 + step, 0);
  ctx.moveTo(8, -2);
  ctx.lineTo(8 - step, 0);
  ctx.stroke();
  // Neck and head.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(14, -52, 10, 26);
  ctx.fillStyle = '#c98d4b';
  ctx.beginPath();
  ctx.arc(20, -56, 11, 0, Math.PI * 2);
  ctx.fill();
  // Beak, wattle and eye.
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(28, -58);
  ctx.lineTo(40, -54);
  ctx.lineTo(28, -51);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath();
  ctx.ellipse(26, -46, 3, 6, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(23, -59, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFarmer(ctx, x, y, opts) {
  const { searching, runPhase } = opts;
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(runPhase * 12) * 3;
  ctx.translate(0, bob);
  // Legs in overalls, mid-stride.
  ctx.strokeStyle = '#3a4a6b';
  ctx.lineWidth = 9;
  const step = Math.sin(runPhase * 12) * 12;
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-6 + step, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - step, 0);
  ctx.stroke();
  // Body and shirt.
  ctx.fillStyle = '#c94f3d';
  rr(ctx, -16, -72, 32, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#3a4a6b';
  ctx.fillRect(-14, -52, 28, 20);
  // Arms reaching forward.
  ctx.strokeStyle = '#c94f3d';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(10, -64);
  ctx.lineTo(30, -52 + Math.sin(runPhase * 12) * 4);
  ctx.moveTo(10, -56);
  ctx.lineTo(28, -40);
  ctx.stroke();
  // Head, beard, hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -84, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.arc(0, -76, 10, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(-14, -98, 28, 6);
  ctx.fillRect(-9, -112, 18, 16);
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(5, -86, 2, 0, Math.PI * 2);
  ctx.fill();
  if (searching) {
    ctx.fillStyle = '#1c1410';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', 6, -124);
  }
  ctx.restore();
}

function drawFence(ctx, ob) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(ob.x, ob.y + 8, ob.w, 8);
  ctx.fillRect(ob.x, ob.y + 34, ob.w, 8);
  ctx.fillStyle = '#6d4520';
  ctx.fillRect(ob.x + 4, ob.y, 8, ob.h);
  ctx.fillRect(ob.x + ob.w - 12, ob.y, 8, ob.h);
}

function drawRack(ctx, ob) {
  ctx.fillStyle = '#7a6a55';
  ctx.fillRect(ob.x, ob.y, ob.w, 10);
  ctx.fillStyle = '#c8ccd2';
  for (let i = 0; i < 3; i++) {
    const kx = ob.x + 8 + i * 18;
    ctx.beginPath();
    ctx.moveTo(kx, ob.y + 10);
    ctx.lineTo(kx + 8, ob.y + 10);
    ctx.lineTo(kx + 4, ob.y + 34);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#5d4a33';
  ctx.fillRect(ob.x, ob.y + 36, ob.w, 8);
}

function drawOven(ctx, ob, time) {
  ctx.fillStyle = '#3d3d46';
  rr(ctx, ob.x, ob.y, ob.w, ob.h, 8);
  ctx.fill();
  ctx.fillStyle = '#232329';
  rr(ctx, ob.x + 10, ob.y + 14, ob.w - 20, 44, 5);
  ctx.fill();
  const glow = 0.55 + Math.sin(time * 6) * 0.25;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + glow * 80)}, 30, ${glow})`;
  rr(ctx, ob.x + 14, ob.y + 18, ob.w - 28, 36, 4);
  ctx.fill();
  ctx.fillStyle = '#c8ccd2';
  ctx.fillRect(ob.x + 10, ob.y + 66, ob.w - 20, 5);
  ctx.fillStyle = '#e8b64c';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', ob.x + ob.w / 2, ob.y + 88);
}

function drawKnife(ctx, ob) {
  ctx.save();
  ctx.translate(ob.x + ob.w / 2, ob.y + ob.h / 2);
  if (ob.falling) ctx.rotate(0.5);
  ctx.fillStyle = '#dfe3e8';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(6, -34);
  ctx.lineTo(10, 6);
  ctx.lineTo(0, 16);
  ctx.lineTo(-10, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a2c14';
  rr(ctx, -6, 14, 12, 22, 4);
  ctx.fill();
  ctx.restore();
}

function drawCorn(ctx, c, time) {
  const bobY = c.y + Math.sin(time * 4 + c.bob) * 4;
  ctx.save();
  ctx.translate(c.x, bobY);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 14, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d99a26';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 5, -11);
    ctx.lineTo(i * 5, 11);
    ctx.stroke();
  }
  ctx.fillStyle = '#7da23f';
  ctx.beginPath();
  ctx.moveTo(-4, 12);
  ctx.lineTo(4, 12);
  ctx.lineTo(0, 24);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHay(ctx, h) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(h.x + h.w / 2, h.y + h.h, h.w / 2, h.h, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = '#b9832e';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(h.x + 10 + i * 16, h.y + h.h - 6);
    ctx.quadraticCurveTo(h.x + 14 + i * 16, h.y + 18, h.x + 20 + i * 16, h.y + h.h - 10);
    ctx.stroke();
  }
}

function drawBackground(ctx, stage, scroll, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Sun and drifting clouds.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(820, 74, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 340 + 120 - scroll * 0.12) % 1100 + 1100) % 1100 - 80;
    ctx.beginPath();
    ctx.ellipse(cx, 60 + i * 34, 52, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Distant barn or kitchen window silhouette.
  ctx.fillStyle = stage.name === 'THE KITCHEN' ? 'rgba(90,50,30,0.35)' : 'rgba(122,58,32,0.4)';
  const bx = 700 - ((scroll * 0.25) % 1200);
  if (stage.name === 'THE KITCHEN') {
    ctx.fillRect(bx, 240, 200, 130);
    ctx.fillStyle = 'rgba(255,220,120,0.7)';
    ctx.fillRect(bx + 24, 270, 40, 40);
    ctx.fillRect(bx + 130, 270, 40, 40);
  } else {
    ctx.fillRect(bx, 260, 170, 110);
    ctx.beginPath();
    ctx.moveTo(bx - 12, 260);
    ctx.lineTo(bx + 85, 200);
    ctx.lineTo(bx + 182, 260);
    ctx.closePath();
    ctx.fill();
  }
  // Trees and pumpkins along the ground line.
  for (let i = 0; i < 6; i++) {
    const tx = ((i * 190 + 60 - scroll * 0.45) % 1150 + 1150) % 1150 - 90;
    ctx.fillStyle = '#6d4520';
    ctx.fillRect(tx, GROUND_Y - 56, 10, 56);
    ctx.fillStyle = i % 2 ? '#c96a2e' : '#d98a2e';
    ctx.beginPath();
    ctx.arc(tx + 5, GROUND_Y - 76, 30, 0, Math.PI * 2);
    ctx.fill();
  }
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 12);
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const gx = ((i * 97 - scroll) % 1100 + 1100) % 1100 - 70;
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y + 22);
    ctx.lineTo(gx + 26, GROUND_Y + 22);
    ctx.stroke();
  }
}

export function drawWorld(ctx, state, world, time) {
  const stage = stageAt(state.distance);
  drawBackground(ctx, stage, state.scroll, time);
  for (const h of world.hays) drawHay(ctx, h);
  for (const ob of world.obstacles) {
    if (ob.kind === 'fence') drawFence(ctx, ob);
    else if (ob.kind === 'rack') drawRack(ctx, ob);
    else if (ob.kind === 'oven') drawOven(ctx, ob, time);
    else if (ob.kind === 'knife' || ob.kind === 'knifeDrop') drawKnife(ctx, ob);
  }
  for (const c of world.corns) drawCorn(ctx, c, time);
  // Farmer trails the turkey by his gap.
  const farmerX = TURKEY.x - world.farmer.gap;
  if (farmerX > -80) {
    drawFarmer(ctx, farmerX, GROUND_Y, { searching: world.farmer.searching > 0, runPhase: state.runPhase });
  }
  drawTurkey(ctx, TURKEY.x, state.turkey.y, {
    ducking: state.turkey.ducking,
    hidden: state.turkey.hidden > 0,
    dashing: state.dashing,
    runPhase: state.runPhase,
    hurt: state.turkey.hurt > 0,
  });
  if (state.turkey.hidden > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN!', TURKEY.x, state.turkey.y - 110);
  }
}

function heart(ctx, x, y, filled) {
  ctx.fillStyle = filled ? '#e23b3b' : 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(x, y + 8);
  ctx.bezierCurveTo(x - 11, y - 2, x - 5, y - 10, x, y - 4);
  ctx.bezierCurveTo(x + 5, y - 10, x + 11, y - 2, x, y + 8);
  ctx.fill();
}

export function drawHud(ctx, state, world) {
  const stage = stageAt(state.distance);
  ctx.fillStyle = 'rgba(28,16,8,0.55)';
  rr(ctx, 12, 10, 330, 64, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`SCORE ${Math.floor(state.score)}`, 26, 36);
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`${Math.floor(state.distance)} m / ${WIN_DISTANCE} m  ·  ${stage.name}`, 26, 60);
  for (let i = 0; i < 3; i++) heart(ctx, 372 + i * 26, 30, i < state.lives);
  // Farmer proximity bar.
  ctx.fillStyle = 'rgba(28,16,8,0.55)';
  rr(ctx, VIEW_W - 252, 10, 240, 64, 10);
  ctx.fill();
  ctx.fillStyle = '#ffb36b';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('FARMER', VIEW_W - 238, 32);
  const closeness = 1 - Math.max(0, world.farmer.gap - 8) / 300;
  ctx.fillStyle = closeness > 0.7 ? '#e23b3b' : '#e8b64c';
  rr(ctx, VIEW_W - 238, 40, 212 * closeness, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(world.farmer.searching > 0 ? 'SEARCHING…' : closeness > 0.7 ? 'RUN! HE IS CLOSE!' : 'BEHIND YOU', VIEW_W - 238, 68);
  // Stage banner flash.
  if (state.banner > 0) {
    ctx.globalAlpha = Math.min(1, state.banner);
    ctx.fillStyle = 'rgba(28,16,8,0.6)';
    ctx.fillRect(0, 210, VIEW_W, 64);
    ctx.fillStyle = '#ffd9a0';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(stage.name, VIEW_W / 2, 252);
    ctx.globalAlpha = 1;
  }
  if (state.spotted > 0) {
    ctx.globalAlpha = Math.min(0.5, state.spotted);
    ctx.fillStyle = '#e23b3b';
    ctx.fillRect(0, 0, VIEW_W, 10);
    ctx.fillRect(0, VIEW_H - 10, VIEW_W, 10);
    ctx.globalAlpha = 1;
  }
}

export function drawTitle(ctx, time, best) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#ffd9a0');
  grad.addColorStop(1, '#e07a4f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#7da23f';
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  // Hero turkey, bobbing.
  const bob = Math.sin(time * 2) * 8;
  drawTurkey(ctx, 700, GROUND_Y - 10 + bob, { ducking: false, hidden: false, dashing: false, runPhase: time, hurt: false });
  drawFarmer(ctx, 130, GROUND_Y, { searching: false, runPhase: time });
  ctx.fillStyle = '#e23b3b';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('!', 150, GROUND_Y - 130);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5d2c10';
  ctx.font = 'bold 76px sans-serif';
  ctx.fillText('GOBBLE DASH', VIEW_W / 2, 150);
  ctx.fillStyle = '#7a3a12';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText("A turkey's great escape from Thanksgiving dinner", VIEW_W / 2, 196);
  ctx.fillStyle = 'rgba(28,16,8,0.75)';
  rr(ctx, VIEW_W / 2 - 290, 226, 580, 118, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9c4';
  ctx.font = '18px sans-serif';
  ctx.fillText('Jump the fences · Duck the knife racks · Dodge the oven', VIEW_W / 2, 256);
  ctx.fillText('Grab corn · Hide in the hay · Outrun the farmer 1,000 m', VIEW_W / 2, 284);
  ctx.fillText('to the woods — and do not get caught.', VIEW_W / 2, 312);
  ctx.fillStyle = '#ffd9a0';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('ARROWS / WASD move · SPACE jump · DOWN hide · CLICK dash', VIEW_W / 2, 336);
  const pulse = 0.7 + Math.sin(time * 4) * 0.3;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO START', VIEW_W / 2, 400);
  ctx.globalAlpha = 1;
  if (best > 0) {
    ctx.fillStyle = '#5d2c10';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(`Best score: ${best}`, VIEW_W / 2, 440);
  }
  ctx.fillStyle = '#5d2c10';
  ctx.font = '15px sans-serif';
  ctx.fillText('Farmyard → Barn → Kitchen · the farmer gets faster every stage', VIEW_W / 2, 508);
}

export function drawEnd(ctx, state, won) {
  ctx.fillStyle = won ? 'rgba(40,90,40,0.82)' : 'rgba(60,16,10,0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(won ? 'YOU ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 150);
  ctx.font = 'bold 24px sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText(
    won
      ? 'You made it to the woods. Thanksgiving dinner is cancelled!'
      : 'The farmer got you… but a turkey never stops running.',
    VIEW_W / 2,
    198,
  );
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  rr(ctx, VIEW_W / 2 - 210, 232, 420, 132, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText(`Score  ${Math.floor(state.score)}`, VIEW_W / 2, 268);
  ctx.fillText(`Distance  ${Math.floor(state.distance)} m`, VIEW_W / 2, 300);
  ctx.fillText(`Corn collected  ${state.corn}`, VIEW_W / 2, 332);
  const pulse = 0.7 + Math.sin(performance.now() / 300) * 0.3;
  ctx.globalAlpha = pulse;
  ctx.font = 'bold 25px sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO RUN AGAIN', VIEW_W / 2, 420);
  ctx.globalAlpha = 1;
}
