// Rendering pipeline: scene -> HDR target (MSAA) -> [bloom] -> composite
// (ink outlines from depth, ACES tonemap, split-tone grading, vignette, grain).
import * as THREE from 'three';

const FS_VERT = /* glsl */`
varying vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const COMPOSITE_FRAG = /* glsl */`
precision highp float;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform sampler2D tBloom;
uniform vec2 uRes;
uniform float uNear, uFar;
uniform float uOutline;
uniform float uThick;
uniform float uBloom;
uniform float uExposure;
uniform float uSat;
uniform float uContrast;
uniform vec3 uShadowTint;
uniform vec3 uHiTint;
uniform float uVignette;
uniform float uGrain;
uniform float uTime;
uniform float uFlash;
uniform vec3 uFlashCol;
uniform float uBlind;
uniform float uDesat;
varying vec2 vUv;

float linDepth(float d) { float z = d * 2.0 - 1.0; return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear)); }
vec3 aces(vec3 x) { const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14; return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0); }
vec3 toSRGB(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec2 px = 1.0 / uRes;
  vec3 col = texture2D(tColor, vUv).rgb;
  // ---- ink outlines (depth discontinuities + creases), drawn thick like a hand-inked indie game
  float edge = 0.0;
  if (uOutline > 0.0) {
    vec2 o = px * uThick, od = o * 0.7071;
    float dc = linDepth(texture2D(tDepth, vUv).r);
    float d1 = linDepth(texture2D(tDepth, vUv + vec2(o.x, 0.0)).r);
    float d2 = linDepth(texture2D(tDepth, vUv - vec2(o.x, 0.0)).r);
    float d3 = linDepth(texture2D(tDepth, vUv + vec2(0.0, o.y)).r);
    float d4 = linDepth(texture2D(tDepth, vUv - vec2(0.0, o.y)).r);
    float d5 = linDepth(texture2D(tDepth, vUv + od).r);
    float d6 = linDepth(texture2D(tDepth, vUv - od).r);
    float d7 = linDepth(texture2D(tDepth, vUv + vec2(od.x, -od.y)).r);
    float d8 = linDepth(texture2D(tDepth, vUv + vec2(-od.x, od.y)).r);
    float dmin = min(dc, min(min(min(d1, d2), min(d3, d4)), min(min(d5, d6), min(d7, d8))));
    float dmax = max(dc, max(max(max(d1, d2), max(d3, d4)), max(max(d5, d6), max(d7, d8))));
    float sil = smoothstep(0.028, 0.075, (dmax - dmin) / max(dmin, 0.001));
    // creases: 1/z is linear across a flat surface on screen, so its second difference only fires at folds
    float lap = abs(dc / d1 + dc / d2 - 2.0) + abs(dc / d3 + dc / d4 - 2.0) + 0.5 * (abs(dc / d5 + dc / d6 - 2.0) + abs(dc / d7 + dc / d8 - 2.0));
    float crease = smoothstep(0.035, 0.09, lap) * 0.7;
    float fade = 1.0 - smoothstep(22.0, 90.0, dmin) * 0.7;
    edge = max(sil, crease) * fade * uOutline;
  }
  // ---- bloom
  col += texture2D(tBloom, vUv).rgb * uBloom;
  // ---- tonemap + grade
  col *= uExposure;
  col = aces(col);
  col = mix(col, col * vec3(0.10, 0.08, 0.12) + vec3(0.012, 0.01, 0.016), edge * 0.92);
  float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(l), col, uSat * (1.0 - uDesat));
  col = mix(col, col * uShadowTint, (1.0 - smoothstep(0.0, 0.45, l)) * 0.6);
  col = mix(col, col * uHiTint, smoothstep(0.5, 1.0, l) * 0.6);
  col = clamp((col - 0.5) * uContrast + 0.5, 0.0, 1.0);
  vec3 outc = toSRGB(col);
  // vignette
  vec2 q = vUv - 0.5;
  float vig = 1.0 - dot(q, q) * uVignette * 1.6;
  outc *= clamp(vig, 0.0, 1.0);
  // grain
  outc += (hash(vUv * uRes + fract(uTime) * 91.7) - 0.5) * uGrain;
  outc = mix(outc, uFlashCol, uFlash);
  outc = mix(outc, vec3(0.02, 0.02, 0.03), uBlind);
  gl_FragColor = vec4(outc, 1.0);
}
`;

const BRIGHT_FRAG = /* glsl */`
uniform sampler2D tColor; uniform float uThreshold; varying vec2 vUv;
void main() { vec3 c = texture2D(tColor, vUv).rgb; float l = max(c.r, max(c.g, c.b)); float k = smoothstep(uThreshold, uThreshold * 1.8, l); gl_FragColor = vec4(c * k, 1.0); }
`;
const BLUR_FRAG = /* glsl */`
uniform sampler2D tColor; uniform vec2 uDir; varying vec2 vUv;
void main() {
  vec3 c = texture2D(tColor, vUv).rgb * 0.227027;
  c += texture2D(tColor, vUv + uDir * 1.3846).rgb * 0.3162162; c += texture2D(tColor, vUv - uDir * 1.3846).rgb * 0.3162162;
  c += texture2D(tColor, vUv + uDir * 3.2307).rgb * 0.0702702; c += texture2D(tColor, vUv - uDir * 3.2307).rgb * 0.0702702;
  gl_FragColor = vec4(c, 1.0);
}
`;
const ADD_FRAG = /* glsl */`
uniform sampler2D tA; uniform sampler2D tB; uniform float uK; varying vec2 vUv;
void main() { gl_FragColor = vec4(texture2D(tA, vUv).rgb + texture2D(tB, vUv).rgb * uK, 1.0); }
`;

export const QUALITY = {
  low: { pr: 0.75, post: true, shadows: false, shadow: 512, msaa: 0, bloom: false, lights: 3 },
  medium: { pr: 1.0, post: true, shadows: true, shadow: 1024, msaa: 2, bloom: false, lights: 8 },
  high: { pr: 1.5, post: true, shadows: true, shadow: 2048, msaa: 4, bloom: true, lights: 12 },
};

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: false });
    this.r.outputColorSpace = THREE.SRGBColorSpace;
    this.r.shadowMap.type = THREE.PCFShadowMap;
    this.r.info.autoReset = true;
    this.fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.fsTri = tri;
    this.fsMesh = new THREE.Mesh(tri);
    this.fsMesh.frustumCulled = false;
    this.fsScene = new THREE.Scene(); this.fsScene.add(this.fsMesh);
    this.grade = {
      exposure: 1.0, sat: 1.18, contrast: 1.08, outline: 1.0, bloom: 0.55, vignette: 0.55, grain: 0.035,
      shadowTint: new THREE.Color(0.92, 0.96, 1.06), hiTint: new THREE.Color(1.06, 1.0, 0.92),
      flash: 0, flashCol: new THREE.Color(1, 1, 1), blind: 0, desat: 0,
    };
    this.composite = new THREE.ShaderMaterial({
      vertexShader: FS_VERT, fragmentShader: COMPOSITE_FRAG, depthTest: false, depthWrite: false,
      uniforms: {
        tColor: { value: null }, tDepth: { value: null }, tBloom: { value: null }, uRes: { value: new THREE.Vector2() },
        uNear: { value: 0.05 }, uFar: { value: 300 }, uOutline: { value: 1 }, uThick: { value: 2 }, uBloom: { value: 0.5 }, uExposure: { value: 1 },
        uSat: { value: 1.1 }, uContrast: { value: 1.05 }, uShadowTint: { value: this.grade.shadowTint }, uHiTint: { value: this.grade.hiTint },
        uVignette: { value: 0.5 }, uGrain: { value: 0.03 }, uTime: { value: 0 }, uFlash: { value: 0 }, uFlashCol: { value: this.grade.flashCol }, uBlind: { value: 0 }, uDesat: { value: 0 },
      },
    });
    this.brightMat = new THREE.ShaderMaterial({ vertexShader: FS_VERT, fragmentShader: BRIGHT_FRAG, uniforms: { tColor: { value: null }, uThreshold: { value: 1.0 } }, depthTest: false, depthWrite: false });
    this.blurMat = new THREE.ShaderMaterial({ vertexShader: FS_VERT, fragmentShader: BLUR_FRAG, uniforms: { tColor: { value: null }, uDir: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false });
    this.addMat = new THREE.ShaderMaterial({ vertexShader: FS_VERT, fragmentShader: ADD_FRAG, uniforms: { tA: { value: null }, tB: { value: null }, uK: { value: 1 } }, depthTest: false, depthWrite: false });
    this.blackTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.blackTex.needsUpdate = true;
    this.targets = null;
    this.scale = 1; // dynamic resolution scale
    this.setQuality('medium');
  }

  setQuality(name) {
    this.qname = QUALITY[name] ? name : 'medium';
    this.q = { ...QUALITY[this.qname] };
    const ex = this.r.extensions;
    if (this.q.post && !(ex.has('EXT_color_buffer_half_float') || ex.has('EXT_color_buffer_float'))) this.q.post = false;
    this.r.shadowMap.enabled = this.q.shadows;
    this.r.toneMapping = this.q.post ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
    this.r.toneMappingExposure = 1.0;
    this._disposeTargets();
    this.resize(true);
  }
  _disposeTargets() {
    if (!this.targets) return;
    for (const t of Object.values(this.targets)) if (t && t.dispose) t.dispose();
    this.targets = null;
  }
  resize(force) {
    const w = Math.max(1, this.canvas.clientWidth || window.innerWidth), h = Math.max(1, this.canvas.clientHeight || window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pr = Math.min(dpr, this.q.pr) * this.scale;
    if (!force && this._w === w && this._h === h && this._pr === pr) return;
    this._w = w; this._h = h; this._pr = pr;
    this.r.setPixelRatio(pr);
    this.r.setSize(w, h, false);
    this._disposeTargets();
    if (!this.q.post) return;
    const W = Math.max(1, Math.floor(w * pr)), H = Math.max(1, Math.floor(h * pr));
    const scene = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: this.q.msaa, depthBuffer: true });
    scene.depthTexture = new THREE.DepthTexture(W, H);
    scene.depthTexture.type = THREE.UnsignedIntType;
    this.targets = { scene };
    if (this.q.bloom) {
      const opts = { type: THREE.HalfFloatType, depthBuffer: false };
      this.targets.b1 = new THREE.WebGLRenderTarget(W >> 1, H >> 1, opts);
      this.targets.b1b = new THREE.WebGLRenderTarget(W >> 1, H >> 1, opts);
      this.targets.b2 = new THREE.WebGLRenderTarget(W >> 2, H >> 2, opts);
      this.targets.b2b = new THREE.WebGLRenderTarget(W >> 2, H >> 2, opts);
      this.targets.b3 = new THREE.WebGLRenderTarget(W >> 3, H >> 3, opts);
      this.targets.b3b = new THREE.WebGLRenderTarget(W >> 3, H >> 3, opts);
    }
    this.composite.uniforms.uRes.value.set(W, H);
    this.composite.uniforms.uThick.value = Math.max(1.3, Math.min(3.6, H / 720 * 2.3)); // ~2.3px ink at 720p, scales with resolution
  }
  _fs(mat, target) { this.fsMesh.material = mat; this.r.setRenderTarget(target); this.r.render(this.fsScene, this.fsCam); }
  _blur(src, tmp, w, h) {
    this.blurMat.uniforms.tColor.value = src.texture; this.blurMat.uniforms.uDir.value.set(1 / w, 0); this._fs(this.blurMat, tmp);
    this.blurMat.uniforms.tColor.value = tmp.texture; this.blurMat.uniforms.uDir.value.set(0, 1 / h); this._fs(this.blurMat, src);
  }
  render(scene, camera, time = 0) {
    this.resize();
    if (!this.q.post) { this.r.setRenderTarget(null); this.r.render(scene, camera); return; }
    const T = this.targets;
    this.r.setRenderTarget(T.scene);
    this.r.render(scene, camera);
    const u = this.composite.uniforms;
    let bloomTex = this.blackTex;
    if (this.q.bloom) {
      this.brightMat.uniforms.tColor.value = T.scene.texture;
      this._fs(this.brightMat, T.b1);
      this._blur(T.b1, T.b1b, T.b1.width, T.b1.height);
      this.addMat.uniforms.tA.value = this.blackTex; // copy down
      this.blurMat.uniforms.tColor.value = T.b1.texture; this.blurMat.uniforms.uDir.value.set(1 / T.b1.width, 0); this._fs(this.blurMat, T.b2);
      this._blur(T.b2, T.b2b, T.b2.width, T.b2.height);
      this.blurMat.uniforms.tColor.value = T.b2.texture; this.blurMat.uniforms.uDir.value.set(0, 1 / T.b2.height); this._fs(this.blurMat, T.b3);
      this._blur(T.b3, T.b3b, T.b3.width, T.b3.height);
      // combine 3 -> 2 -> 1
      this.addMat.uniforms.tA.value = T.b2.texture; this.addMat.uniforms.tB.value = T.b3.texture; this.addMat.uniforms.uK.value = 1.0; this._fs(this.addMat, T.b2b);
      this.addMat.uniforms.tA.value = T.b1.texture; this.addMat.uniforms.tB.value = T.b2b.texture; this._fs(this.addMat, T.b1b);
      bloomTex = T.b1b.texture;
    }
    const g = this.grade;
    u.tColor.value = T.scene.texture; u.tDepth.value = T.scene.depthTexture; u.tBloom.value = bloomTex;
    u.uNear.value = camera.near; u.uFar.value = camera.far;
    u.uOutline.value = g.outline; u.uBloom.value = this.q.bloom ? g.bloom : 0; u.uExposure.value = g.exposure;
    u.uSat.value = g.sat; u.uContrast.value = g.contrast; u.uVignette.value = g.vignette; u.uGrain.value = g.grain; u.uTime.value = time;
    u.uFlash.value = g.flash; u.uBlind.value = g.blind; u.uDesat.value = g.desat;
    this._fs(this.composite, null);
  }
  get info() { return this.r.info; }
}

// Environment map (IBL) from a simple gradient sky scene, so reflections match each map's mood.
export function makeEnvironment(renderer, sky) {
  const pm = new THREE.PMREMGenerator(renderer);
  const sc = new THREE.Scene();
  const geo = new THREE.SphereGeometry(10, 32, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { top: { value: new THREE.Color(sky.top) }, mid: { value: new THREE.Color(sky.mid || sky.top) }, bot: { value: new THREE.Color(sky.bottom) }, sun: { value: new THREE.Vector3(...(sky.sunDir || [0.4, 0.8, 0.3])).normalize() }, sunCol: { value: new THREE.Color(sky.sunCol || '#fff6e0') }, sunK: { value: sky.sunK ?? 3 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ',
    fragmentShader: 'uniform vec3 top, mid, bot, sun, sunCol; uniform float sunK; varying vec3 vP; void main(){ float y=vP.y; vec3 c = y>0.0 ? mix(mid, top, pow(y,0.6)) : mix(mid, bot, pow(-y,0.4)); c += sunCol * pow(max(dot(vP, sun),0.0), 64.0) * sunK; gl_FragColor=vec4(c,1.0);} ',
  });
  sc.add(new THREE.Mesh(geo, mat));
  // a few soft "panels" so glossy things show interesting reflections
  const pm2 = new THREE.MeshBasicMaterial({ color: new THREE.Color(sky.panel || '#ffffff').multiplyScalar(sky.panelK ?? 1.5) });
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.6), pm2);
    const a = i * Math.PI / 2 + 0.4; p.position.set(Math.cos(a) * 7, 3 + (i % 2), Math.sin(a) * 7); p.lookAt(0, 1, 0); sc.add(p);
  }
  const rt = pm.fromScene(sc, 0.02);
  pm.dispose(); geo.dispose(); mat.dispose();
  return rt.texture;
}
