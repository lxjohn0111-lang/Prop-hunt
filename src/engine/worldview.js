// Renders a built map: merged static geometry, instanced props, sky, sun with
// camera-following shadows, and a small pool of point lights fed by the nearest map lights.
import * as THREE from 'three';
import { STYLE, MAT, LAYER } from '../shared/matdefs.js';
import { bevelBox } from './builder.js';
import { getModel } from './models.js';
import { getMaterials, UNI } from './materials.js';
import { makeEnvironment } from './renderer.js';

const _c = new THREE.Color();
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const NOCAST = new Set(['fluoro_light', 'ceiling_lamp', 'chandelier', 'rug_persian', 'rug_round', 'rug_stripe']);

function styleInfo(name, cOverride) {
  const st = STYLE[name] || STYLE.plaster_white;
  const mat = MAT[st.m] || MAT.matte;
  const layer = LAYER[st.l || mat.l] ?? 0;
  const str = st.s ?? mat.s ?? 0.5;
  _c.set(cOverride || st.c || '#cccccc');
  return { r: _c.r, g: _c.g, b: _c.b, rough: st.r ?? mat.r, metal: mat.m, surfZ: layer + Math.min(0.999, str) * 0.9, emis: mat.e || 0, uvs: st.uvs || mat.uvs || 1, glass: !!mat.glass, rotUv: !!st.rotUv };
}

// merge all visible boxes into (castShadow, noShadow, glass) geometries
export function buildStaticGeometry(map) {
  const lists = { cast: newList(), flat: newList(), glass: newList() };
  const cache = {};
  for (const b of map.boxes) {
    if (!b.vis) continue;
    const key = b.s + '|' + (b.c || '');
    const si = cache[key] || (cache[key] = styleInfo(b.s, b.c));
    const w = b.x1 - b.x0, h = b.y1 - b.y0, d = b.z1 - b.z0;
    const g = bevelBox(w, h, d, Math.min(b.bevel, w * 0.3, h * 0.3, d * 0.3));
    const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, cz = (b.z0 + b.z1) / 2;
    const L = si.glass ? lists.glass : (b.y0 >= 2.2 && h < 0.5 && b.noShadow !== false) || b.ns ? lists.flat : lists.cast;
    const uvs = si.uvs * b.uv;
    const base = L.pos.length / 3;
    const nv = g.p.length / 3;
    // per-box random offset to break tiling repetition
    const uo = ((Math.sin(b.x0 * 12.9 + b.z0 * 78.2) * 43758.5) % 1) * 5, vo = ((Math.sin(b.y0 * 39.3 + b.z1 * 11.1) * 24634.6) % 1) * 5;
    for (let v = 0; v < nv; v++) {
      const x = g.p[v * 3] + cx, y = g.p[v * 3 + 1] + cy, z = g.p[v * 3 + 2] + cz;
      const nx = g.n[v * 3], ny = g.n[v * 3 + 1], nz = g.n[v * 3 + 2];
      L.pos.push(x, y, z); L.nrm.push(nx, ny, nz);
      const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
      let u, vv;
      if (ay >= ax && ay >= az) { u = x; vv = z; } else if (ax >= az) { u = z; vv = y; } else { u = x; vv = y; }
      if (si.rotUv) { const t = u; u = vv; vv = t; }
      L.uv.push(u / uvs + uo, vv / uvs + vo);
      L.col.push(si.r, si.g, si.b);
      L.surf.push(si.rough, si.metal, si.surfZ, si.emis);
    }
    for (let i = 0; i < g.i.length; i++) L.idx.push(g.i[i] + base);
  }
  return { cast: toGeo(lists.cast), flat: toGeo(lists.flat), glass: toGeo(lists.glass) };
}
function newList() { return { pos: [], nrm: [], uv: [], col: [], surf: [], idx: [] }; }
function toGeo(L) {
  if (!L.pos.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(L.pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(L.nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(L.uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(L.col, 3));
  g.setAttribute('surf', new THREE.Float32BufferAttribute(L.surf, 4));
  g.setIndex(L.pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(L.idx, 1) : new THREE.Uint16BufferAttribute(L.idx, 1));
  g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}

const SKY_VERT = 'varying vec3 vP; void main(){ vP = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }';
const SKY_FRAG = /* glsl */`
uniform vec3 top, mid, bot, sunDir, sunCol; uniform float uTime, stars, clouds;
varying vec3 vP;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * n2(p); p *= 2.03; a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vP);
  float y = d.y;
  vec3 c = y > 0.0 ? mix(mid, top, pow(clamp(y, 0.0, 1.0), 0.55)) : mix(mid, bot, pow(clamp(-y, 0.0, 1.0), 0.35));
  float sd = max(dot(d, normalize(sunDir)), 0.0);
  c += sunCol * (pow(sd, 900.0) * 6.0 + pow(sd, 12.0) * 0.25);
  if (clouds > 0.0 && y > 0.0) {
    vec2 uv = d.xz / (y + 0.12) * 1.6 + vec2(uTime * 0.01, 0.0);
    float cl = smoothstep(0.52, 0.78, fbm(uv)) * smoothstep(0.0, 0.25, y);
    vec3 cc = mix(mid * 1.05 + 0.08, vec3(1.0), 0.6) + sunCol * pow(sd, 4.0) * 0.3;
    c = mix(c, cc, cl * clouds);
  }
  if (stars > 0.0 && y > -0.05) {
    vec2 g = floor(vec2(atan(d.z, d.x) * 180.0, asin(clamp(y, -1.0, 1.0)) * 180.0));
    float s = step(0.996, h(g)) * (0.6 + 0.4 * sin(uTime * 2.0 + h(g + 3.1) * 40.0));
    c += vec3(s) * stars * smoothstep(-0.05, 0.2, y);
  }
  gl_FragColor = vec4(c, 1.0);
}`;

export class WorldView {
  constructor(R, map, quality = 'high') {
    this.R = R; this.map = map;
    const mats = getMaterials();
    this.mats = mats;
    const env = map.env;
    const scene = this.scene = new THREE.Scene();
    // ----- sky
    const sky = env.sky;
    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(sky.top) }, mid: { value: new THREE.Color(sky.mid) }, bot: { value: new THREE.Color(sky.bottom) }, sunDir: { value: new THREE.Vector3(...(sky.sun || [0.4, 0.8, 0.3])) }, sunCol: { value: new THREE.Color(sky.sunCol || '#fff') }, uTime: { value: 0 }, stars: { value: env.stars ? 1 : 0 }, clouds: { value: env.stars ? 0 : 0.85 } },
    });
    this.skyMesh = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), this.skyMat);
    this.skyMesh.frustumCulled = false; this.skyMesh.renderOrder = -10;
    scene.add(this.skyMesh);
    scene.environment = makeEnvironment(R.r, { top: sky.top, mid: sky.mid, bottom: sky.bottom, sunDir: sky.sun, sunCol: sky.sunCol, sunK: sky.sunK, panel: sky.panel, panelK: sky.panelK });
    scene.environmentIntensity = env.envK ?? 0.6;
    if (env.fog) scene.fog = new THREE.Fog(env.fog.color, env.fog.near, env.fog.far);
    // ----- lights
    this.hemi = new THREE.HemisphereLight(env.hemi.sky, env.hemi.ground, env.hemi.intensity * 0.62);
    scene.add(this.hemi);
    const sun = this.sun = new THREE.DirectionalLight(env.sun.color, env.sun.intensity);
    this.sunDir = new THREE.Vector3(...env.sun.dir).normalize();
    sun.castShadow = true;
    const q = R.q;
    sun.shadow.mapSize.set(q.shadow || 1024, q.shadow || 1024);
    this.shadowR = env.indoor ? 16 : 22;
    Object.assign(sun.shadow.camera, { left: -this.shadowR, right: this.shadowR, top: this.shadowR, bottom: -this.shadowR, near: 1, far: 120 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035;
    sun.shadow.radius = 2;
    scene.add(sun); scene.add(sun.target);
    // point light pool
    this.poolN = q.lights ?? 8;
    this.pool = [];
    for (let i = 0; i < this.poolN; i++) { const L = new THREE.PointLight('#fff', 0, 10, 2); L.userData = { src: null, k: 0 }; scene.add(L); this.pool.push(L); }
    // ----- statics
    const sg = buildStaticGeometry(map);
    this.staticGeo = sg;
    if (sg.cast) { const m = new THREE.Mesh(sg.cast, mats.world); m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m); this.staticMesh = m; }
    if (sg.flat) { const m = new THREE.Mesh(sg.flat, mats.world); m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m); }
    if (sg.glass) { const m = new THREE.Mesh(sg.glass, mats.glass); m.renderOrder = 2; m.matrixAutoUpdate = false; scene.add(m); }
    // ----- props (instanced per type)
    this.propSlots = new Array(map.props.length);
    const byType = new Map();
    map.props.forEach((p) => { let a = byType.get(p.type); if (!a) { a = []; byType.set(p.type, a); } a.push(p); });
    this.instanced = [];
    for (const [type, list] of byType) {
      const model = getModel(type);
      const mk = (geo, mat, isGlass) => {
        const im = new THREE.InstancedMesh(geo, mat, list.length);
        im.castShadow = !isGlass && !NOCAST.has(type); im.receiveShadow = !isGlass;
        if (isGlass) im.renderOrder = 2;
        list.forEach((p, i) => { setMat(im, i, p.x, p.y, p.z, p.yaw, 1); });
        im.instanceMatrix.needsUpdate = true;
        im.computeBoundingSphere();
        scene.add(im);
        return im;
      };
      const om = model.geo ? mk(model.geo, mats.uber, false) : null;
      const gm = model.glass ? mk(model.glass, mats.glass, true) : null;
      list.forEach((p, i) => { this.propSlots[p.id] = { om, gm, i, type }; });
      this.instanced.push({ type, om, gm });
    }
    UNI.uFloorY.value = map.floorY ?? 0;
    this.grade = env.grade || {};
    this._t = 0;
  }
  // move/hide a map prop instance (scale 0 hides)
  setProp(id, x, y, z, yaw, scale = 1) {
    const s = this.propSlots[id]; if (!s) return;
    if (s.om) { setMat(s.om, s.i, x, y, z, yaw, scale); s.om.instanceMatrix.needsUpdate = true; s.dirty = true; }
    if (s.gm) { setMat(s.gm, s.i, x, y, z, yaw, scale); s.gm.instanceMatrix.needsUpdate = true; }
  }
  update(camera, dt, time) {
    this._t = time;
    this.skyMat.uniforms.uTime.value = time;
    this.skyMesh.position.copy(camera.position);
    // shadow camera follows the view, snapped to texels to avoid shimmering
    const f = _p.set(0, 0, -1).applyQuaternion(camera.quaternion);
    const cx = camera.position.x + f.x * this.shadowR * 0.45, cz = camera.position.z + f.z * this.shadowR * 0.45;
    const texel = (this.shadowR * 2) / this.sun.shadow.mapSize.x;
    const sx = Math.round(cx / texel) * texel, sz = Math.round(cz / texel) * texel;
    this.sun.target.position.set(sx, 0, sz);
    this.sun.position.set(sx + this.sunDir.x * 50, this.sunDir.y * 50, sz + this.sunDir.z * 50);
    this.sun.target.updateMatrixWorld();
    // light pool: nearest lights in front of / around the camera
    const L = this.map.lights;
    if (L.length) {
      const cpx = camera.position.x, cpy = camera.position.y, cpz = camera.position.z;
      const scored = [];
      for (const l of L) {
        const dx = l.x - cpx, dy = l.y - cpy, dz = l.z - cpz;
        let d = dx * dx + dy * dy + dz * dz;
        const dot = (dx * f.x + dz * f.z);
        if (dot < -2) d *= 2.5; // behind the camera matters less
        if (dy > 2.4 || dy < -2.6) d *= 5; // other storeys rarely light this one
        scored.push([d, l]);
      }
      scored.sort((a, b) => a[0] - b[0]);
      const want = new Set(scored.slice(0, this.poolN).map((s) => s[1]));
      const free = [];
      for (const pl of this.pool) { if (pl.userData.src && want.has(pl.userData.src)) want.delete(pl.userData.src); else free.push(pl); }
      for (const pl of free) {
        // fade out old light then swap
        if (pl.userData.src && pl.userData.k > 0.02) { pl.userData.k = Math.max(0, pl.userData.k - dt * 5); }
        else { const nxt = want.values().next().value; if (nxt) { want.delete(nxt); pl.userData.src = nxt; pl.userData.k = 0; pl.position.set(nxt.x, nxt.y, nxt.z); pl.color.set(nxt.c); pl.distance = nxt.r * 1.5; } else pl.userData.src = null; }
      }
      for (const pl of this.pool) {
        const src = pl.userData.src;
        if (src && !free.includes(pl)) pl.userData.k = Math.min(1, pl.userData.k + dt * 4);
        const flick = src && src.flicker ? 0.85 + Math.sin(time * 13 + src.x) * 0.08 + Math.sin(time * 31 + src.z) * 0.07 : 1;
        pl.intensity = src ? pl.userData.k * src.k * 9 * (src.r / 8) * (src.r / 8) * flick : 0;
      }
    }
  }
  dispose() {
    this.scene.traverse((o) => { if (o.isMesh && o.geometry && !o.isInstancedMesh && o !== this.skyMesh) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); });
    this.skyMesh.geometry.dispose(); this.skyMat.dispose();
    if (this.scene.environment) this.scene.environment.dispose();
  }
}
function setMat(im, i, x, y, z, yaw, s) {
  _q.setFromAxisAngle(_up, yaw); _p.set(x, y, z); _s.set(s, s, s);
  _m.compose(_p, _q, _s); im.setMatrixAt(i, _m);
}
