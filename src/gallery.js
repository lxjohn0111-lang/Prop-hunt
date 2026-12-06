import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Renderer, makeEnvironment } from './engine/renderer.js';
import { initMaterials } from './engine/materials.js';
import { getModel } from './engine/models.js';
import { PROPS } from './shared/props/index.js';

const params = new URLSearchParams(location.search);
const R = new Renderer(document.getElementById('c'));
R.setQuality(params.get('q') || 'high');
const mats = initMaterials();
const scene = new THREE.Scene();
scene.background = new THREE.Color('#8fa6b8');
scene.environment = makeEnvironment(R.r, { top: '#9cc4e4', mid: '#dfe8ee', bottom: '#6b5d4f' });
const hemi = new THREE.HemisphereLight('#cfe3ff', '#7a6450', 0.9); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1dc', 2.6); sun.position.set(6, 10, 7); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 0.5, far: 40 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
scene.add(sun);
const filter = params.get('f');
const ids = Object.keys(PROPS).filter((k) => !filter || k.includes(filter) || PROPS[k].tags.includes(filter));
const cols = Math.ceil(Math.sqrt(ids.length * 1.4));
const spacing = parseFloat(params.get('s') || '1.4');
const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: '#9a9b95', roughness: 0.9 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const labels = [];
let maxS = 0;
ids.forEach((id, i) => {
  const m = getModel(id);
  maxS = Math.max(maxS, m.size[0], m.size[2]);
});
const sp = Math.max(spacing, maxS * 1.1);
ids.forEach((id, i) => {
  const m = getModel(id);
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(m.geo, mats.uber); mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh);
  if (m.glass) g.add(new THREE.Mesh(m.glass, mats.glass));
  const x = (i % cols) * sp, z = Math.floor(i / cols) * sp;
  g.position.set(x, 0, z); g.rotation.y = parseFloat(params.get('ry') || '0.5');
  scene.add(g);
  const el = document.createElement('div'); el.textContent = `${id} (${m.tris}t)`; document.getElementById('lbl').appendChild(el);
  labels.push({ el, p: new THREE.Vector3(x, -0.05, z + 0.3) });
});
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.05, 300);
const cx = (cols - 1) * sp / 2, cz = (Math.ceil(ids.length / cols) - 1) * sp / 2;
const dist = parseFloat(params.get('d') || String(Math.max(3, cols * sp * 0.95)));
camera.position.set(cx, dist * 0.75, cz + dist);
const ctl = new OrbitControls(camera, R.canvas); ctl.target.set(cx, 0.3, cz); ctl.update();
sun.position.set(cx + 6, 12, cz + 8); sun.target.position.set(cx, 0, cz); scene.add(sun.target);
Object.assign(sun.shadow.camera, { left: -cols * sp, right: cols * sp, top: cols * sp, bottom: -cols * sp, far: 80 }); sun.shadow.camera.updateProjectionMatrix();
function loop(t) {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  R.render(scene, camera, t / 1000);
  for (const L of labels) { const v = L.p.clone().project(camera); L.el.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; L.el.style.top = ((1 - v.y) / 2 * innerHeight) + 'px'; }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.__ready = true;
