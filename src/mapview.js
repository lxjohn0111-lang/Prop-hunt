// Debug map viewer: ?map=office&q=high&cam=x,y,z,yaw,pitch  (WASD + mouse drag to fly)
import * as THREE from 'three';
import { Renderer } from './engine/renderer.js';
import { initMaterials, UNI } from './engine/materials.js';
import { WorldView } from './engine/worldview.js';
import { buildMap } from './shared/maps/index.js';

const P = new URLSearchParams(location.search);
const R = new Renderer(document.getElementById('c'));
R.setQuality(P.get('q') || 'high');
initMaterials();
const t0 = performance.now();
const map = buildMap(P.get('map') || 'office');
const wv = new WorldView(R, map);
Object.assign(R.grade, map.env.grade || {});
if (map.env.exposure) R.grade.exposure = map.env.exposure;
for (const k of ['outline', 'bloom', 'grain']) if (P.get(k)) R.grade[k] = +P.get(k);
if (P.get('bump')) UNI.uBump.value = +P.get('bump');
const hide = (P.get('hide') || '').split(',');
wv.scene.traverse((o) => { if (hide.includes('props') && o.isInstancedMesh) o.visible = false; if (hide.includes('statics') && o.isMesh && !o.isInstancedMesh && o !== wv.skyMesh) o.visible = false; if (hide.includes('sky') && o === wv.skyMesh) o.visible = false; });
const only = P.get('only'); if (only) wv.scene.traverse((o) => { if (o.isInstancedMesh) o.visible = wv.instanced.some((x) => x.type === only && (x.om === o || x.gm === o)); });
const cam = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 500);
let [x, y, z, yaw, pitch] = (P.get('cam') || '').split(',').map(Number);
if (!P.get('cam')) { const s = map.spawns.prop[0] || [0, 0, 0]; x = s[0]; y = s[1] + 1.6; z = s[2]; yaw = 0; pitch = -0.1; }
const keys = {};
addEventListener('keydown', (e) => keys[e.code] = true); addEventListener('keyup', (e) => keys[e.code] = false);
let drag = false; addEventListener('mousedown', () => drag = true); addEventListener('mouseup', () => drag = false);
addEventListener('mousemove', (e) => { if (drag) { yaw -= e.movementX * 0.004; pitch = Math.max(-1.5, Math.min(1.5, pitch - e.movementY * 0.004)); } });
let last = performance.now(), frames = 0;
function loop(t) {
  const dt = Math.min(0.05, (t - last) / 1000); last = t;
  const sp = keys.ShiftLeft ? 20 : 6;
  const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), r = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  x += (-Math.sin(yaw) * f + Math.cos(yaw) * r) * sp * dt; z += (-Math.cos(yaw) * f - Math.sin(yaw) * r) * sp * dt;
  y += ((keys.KeyE ? 1 : 0) - (keys.KeyQ ? 1 : 0)) * sp * dt;
  cam.position.set(x, y, z); cam.rotation.set(pitch, yaw, 0, 'YXZ');
  cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
  wv.update(cam, dt, t / 1000);
  R.render(wv.scene, cam, t / 1000);
  if (++frames === 3) { window.__ready = true; document.getElementById('i').textContent = `${map.name} build ${(performance.now() - t0) | 0}ms  calls ${R.info.render.calls} tris ${R.info.render.triangles}`; }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
