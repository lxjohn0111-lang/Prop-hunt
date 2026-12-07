// Dev viewer for hunters, guns and the first-person view model. ?mode=hunters|guns|vm&w=smg&act=spin&u=0.4
import * as THREE from 'three';
import { Renderer, makeEnvironment } from './engine/renderer.js';
import { initMaterials } from './engine/materials.js';
import { HunterModel, SKINS, HATS } from './client/hunter.js';
import { GunView, FINISHES } from './client/guns.js';
import { ViewModel } from './client/viewmodel.js';
const P = new URLSearchParams(location.search);
const R = new Renderer(document.getElementById('c')); R.setQuality(P.get('q') || 'high');
initMaterials();
const scene = new THREE.Scene(); scene.background = new THREE.Color('#7d8f9e');
scene.environment = makeEnvironment(R.r, { top: '#9cc4e4', mid: '#dfe8ee', bottom: '#6b5d4f' }); scene.environmentIntensity = 0.6;
scene.add(new THREE.HemisphereLight('#cfe3ff', '#7a6450', 0.8));
const sun = new THREE.DirectionalLight('#fff1dc', 2.4); sun.position.set(4, 8, -6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); sun.shadow.normalBias = 0.02; scene.add(sun);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), new THREE.MeshStandardMaterial({ color: '#8a8a84', roughness: 0.9 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const cam = new THREE.PerspectiveCamera(+(P.get('fov') || 40), innerWidth / innerHeight, 0.01, 100);
const mode = P.get('mode') || 'hunters', w = P.get('w') || 'smg', act = P.get('act'), u = +(P.get('u') || 0.4);
const ry = +(P.get('ry') || 0.6);
let tick = () => {};
if (mode === 'hunters') {
  const n = +(P.get('n') || 4), poses = (P.get('poses') || 'idle,walk,run,spin').split(',');
  for (let i = 0; i < n; i++) {
    const h = new HunterModel(+(P.get('skin') || i * 3) % SKINS.length, +(P.get('hat') || i * 2) % HATS.length, +(P.get('fin') || 0));
    h.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    h.position.set((i - (n - 1) / 2) * 1.1, 0, 0); h.rotation.y = ry; scene.add(h);
    h.setWeapon(P.get('w' + i) || w);
    const pose = poses[i % poses.length];
    const spd = pose === 'walk' ? 2.5 : pose === 'run' ? 5.2 : 0;
    if (['spin', 'inspect', 'flex', 'wave', 'reload'].includes(pose)) h.play(pose);
    if (pose === 'fire') h.fire(h.cur);
    let T = 0; for (let k = 0; k < 40; k++) { h.update(0.016, spd, pose !== 'jump', +(P.get('pitch') || 0), pose === 'reload'); }
    if (h.act) { h.act.t = h.act.dur * u; h.update(0.0001, spd, pose !== 'jump', +(P.get('pitch') || 0), pose === 'reload'); }
  }
  cam.position.set(0, +(P.get('cy') || 1.25), +(P.get('cz') || -3.6)); cam.lookAt(0, +(P.get('ly') || 1.0), 0);
} else if (mode === 'guns') {
  const ids = (P.get('ids') || 'smg,shotgun,revolver,wrench').split(','), fins = (P.get('fins') || '0').split(',').map(Number);
  ids.forEach((id, i) => fins.forEach((f, j) => { const g = new GunView(id, f); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); g.position.set(j * 0.8 - (fins.length - 1) * 0.4, 1.0 + i * 0.22, 0); g.rotation.y = -Math.PI / 2 + (+(P.get('gry') || 0)); scene.add(g); if (act === 'open' && g.parts.crane) g.parts.crane.rotation.z = 1.3; }));
  cam.position.set(0, 1.0 + ids.length * 0.11, -1.4 - fins.length * 0.35); cam.lookAt(0, 1.0 + (ids.length - 1) * 0.11, 0);
} else {
  const vm = new ViewModel(+(P.get('skin') || 0), +(P.get('fin') || 0)); cam.add(vm); scene.add(cam);
  vm.position.set(0, 0, 0);
  vm.setWeapon(w, true);
  cam.position.set(0, 1.6, 2); cam.fov = 68; cam.lookAt(0, 1.5, -3);
  const box = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 0.2), new THREE.MeshStandardMaterial({ color: '#b8b0a0' })); box.position.set(0, 1.5, -3); scene.add(box);
  const ads = +(P.get('ads') || 0);
  for (let k = 0; k < 30; k++) vm.update(0.016, 0, { x: 0, y: 0 }, true, false, ads);
  if (act === 'fire') { vm.fire(); for (let k = 0; k < +(P.get('fr') || 2); k++) vm.update(0.016, 0, { x: 0, y: 0 }, true, false, ads); }
  else if (act) { if (act === 'reload') vm.reload(); else if (act === 'spin') vm.spin(); else if (act === 'inspect') vm.inspect(); else if (act === 'nade') vm.throwNade(); else if (act === 'swing') vm.fire(); else vm.play(act, 1); if (vm.act) { vm.act.t = vm.act.dur * u; } if (act === 'swing') vm.swing = 1 - u; if (act === 'nade') vm.nadeT = 1 - u; vm.update(0.0001, 0, { x: 0, y: 0 }, true, act === 'shell', ads); }
}
cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();

let frames = 0;
R.r.setAnimationLoop(() => { R.render(scene, cam, 0); if (++frames === 3) window.__ready = true; });
window.__dbg = () => {
  const out = [];
  scene.traverse((o) => { if (o.isGroup && o.constructor.name === 'HunterModel') {
    o.updateMatrixWorld(true);
    const hand = o.armR.ha.getWorldPosition(new THREE.Vector3());
    const g = o.gun; const gp = new THREE.Vector3(...g.meta.grip).applyMatrix4(g.matrixWorld);
    out.push({ w: o.cur, hand: hand.toArray().map((v) => +v.toFixed(3)), grip: gp.toArray().map((v) => +v.toFixed(3)), gunPos: g.position.toArray(), sg: o.spinG.position.toArray() });
  } });
  return out;
};
window.__dbgvm = () => {
  const out = [];
  scene.traverse((o) => { if (o.constructor.name === 'ViewModel') {
    o.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(o.rig.matrixWorld).invert();
    const loc = (v) => v.applyMatrix4(inv).toArray().map((x) => +x.toFixed(3));
    const g = o.gun;
    out.push({ w: o.cur, handR: loc(o.handR.getWorldPosition(new THREE.Vector3())), grip: loc(new THREE.Vector3(...g.meta.grip).applyMatrix4(g.matrixWorld)), handL: loc(o.handL.getWorldPosition(new THREE.Vector3())), fore: g.meta.fore && loc(new THREE.Vector3(...g.meta.fore).applyMatrix4(g.matrixWorld)), foreR: loc(o.foreR.getWorldPosition(new THREE.Vector3())), hold: o.hold.position.toArray().map((x) => +x.toFixed(3)) });
  } });
  return out;
};
