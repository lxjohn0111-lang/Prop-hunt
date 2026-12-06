// Shared character movement (Quake-ish ground/air acceleration, step-up, gravity).
import { PHYS } from './constants.js';

const EPS = 0.001;

// body: {x,y,z,vx,vy,vz,hw,h,onGround}
// input: {fx,fz (wish dir world space, length<=1), jump:bool, speed}
export function stepCharacter(world, body, input, dt, opts) {
  const speed = input.speed;
  // --- horizontal acceleration ---
  const wishx = input.fx || 0, wishz = input.fz || 0;
  const wl = Math.hypot(wishx, wishz);
  if (body.onGround) {
    // friction
    const sp = Math.hypot(body.vx, body.vz);
    if (sp > 0) {
      const drop = Math.max(sp, 1.5) * PHYS.friction * dt;
      const ns = Math.max(0, sp - drop) / sp;
      body.vx *= ns; body.vz *= ns;
    }
  }
  if (wl > 0.001) {
    const dx = wishx / wl, dz = wishz / wl;
    const target = speed * Math.min(1, wl);
    const cur = body.vx * dx + body.vz * dz;
    const add = target - cur;
    if (add > 0) {
      const acc = (body.onGround ? PHYS.accelGround : PHYS.accelAir) * dt * target;
      const a = Math.min(acc, add);
      body.vx += dx * a; body.vz += dz * a;
    }
  }
  // clamp absurd speeds
  const hs = Math.hypot(body.vx, body.vz);
  const cap = speed * 1.6;
  if (hs > cap) { body.vx *= cap / hs; body.vz *= cap / hs; }

  if (input.jump && body.onGround) { body.vy = PHYS.jumpVel * (input.jumpMul || 1); body.onGround = false; body.jumped = true; }
  body.vy -= (input.grav ?? PHYS.gravity) * dt;
  if (body.vy < -40) body.vy = -40;

  moveBody(world, body, dt, opts);
}

export function moveBody(world, b, dt, opts) {
  const dist = Math.hypot(b.vx, b.vy, b.vz) * dt;
  const n = Math.min(8, Math.max(1, Math.ceil(dist / 0.2)));
  const sdt = dt / n;
  const wasGround = b.onGround;
  b.onGround = false;
  b.hitWall = false;
  for (let i = 0; i < n; i++) {
    if (b.vx) { b.x += b.vx * sdt; resolveHoriz(world, b, 0, wasGround, opts); }
    if (b.vz) { b.z += b.vz * sdt; resolveHoriz(world, b, 2, wasGround, opts); }
    b.y += b.vy * sdt; resolveVert(world, b, opts);
  }
  if (b.y < world.minY) { b.fellOut = true; }
}

function resolveHoriz(world, b, axis, wasGround, opts) {
  const hw = b.hw;
  let stepped = false;
  world.query(b.x - hw, b.y + EPS, b.z - hw, b.x + hw, b.y + b.h, b.z + hw, (box) => {
    // can we step onto it?
    const rise = box.y1 - b.y;
    if ((wasGround || b.onGround) && rise > 0 && rise <= PHYS.step && !stepped) {
      if (world.isFree(b.x, box.y1 + EPS, b.z, hw, b.h, opts)) {
        b.y = box.y1 + EPS; stepped = true; b.stepUp = (b.stepUp || 0) + rise;
        return true; // stop iterating; re-validated next substep
      }
    }
    const v = axis === 0 ? b.vx : b.vz;
    const pos = axis === 0 ? b.x : b.z;
    const bmin = axis === 0 ? box.x0 : box.z0, bmax = axis === 0 ? box.x1 : box.z1;
    let np;
    if (v > 0) np = bmin - hw - EPS;
    else if (v < 0) np = bmax + hw + EPS;
    else np = (pos - (bmin + bmax) / 2) > 0 ? bmax + hw + EPS : bmin - hw - EPS;
    if (axis === 0) { b.x = np; b.vx = 0; } else { b.z = np; b.vz = 0; }
    b.hitWall = true;
    if (box.kind === 'p' && b.onPushProp) b.onPushProp(box, axis, v);
  }, opts);
}

function resolveVert(world, b, opts) {
  const hw = b.hw - 0.002;
  world.query(b.x - hw, b.y, b.z - hw, b.x + hw, b.y + b.h, b.z + hw, (box) => {
    if (b.vy <= 0) {
      if (box.y1 - b.y < 0.6 || b.vy < 0) { b.y = box.y1 + EPS * 0.5; b.vy = 0; b.onGround = true; b.groundBox = box; }
    } else {
      b.y = box.y0 - b.h - EPS; b.vy = 0;
    }
  }, opts);
}

// simple helper to turn yaw + local move axes into a world wish vector
export function wishFromInput(yaw, forward, right) {
  // forward is -Z in camera space. yaw rotates around Y.
  const s = Math.sin(yaw), c = Math.cos(yaw);
  const fx = -s * forward + c * right;
  const fz = -c * forward - s * right;
  return [fx, fz];
}
