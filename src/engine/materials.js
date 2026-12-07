// The "uber" material: one MeshStandardMaterial patched to read per-vertex surface data
// (roughness, metalness, detail layer/strength, emissive) + a tiling detail texture array
// (used for both albedo modulation and bump) + a painted label atlas.
import * as THREE from 'three';
import { buildDetailArray } from './textures.js';
import { drawAtlas } from './labels.js';

export const UNI = {
  uDetail: { value: null },
  uAtlas: { value: null },
  uEmis: { value: 1.8 },
  uBump: { value: 0.45 },
  uTime: { value: 0 },
  uFloorY: { value: 0 },
  uFloorAO: { value: 0.6 },
};

let MATS = null;

const VERT_DECL = /* glsl */`
attribute vec4 surf;
varying vec4 vSurf;
varying vec2 vDUv;
`;
const FRAG_DECL = /* glsl */`
uniform highp sampler2DArray uDetail;
uniform sampler2D uAtlas;
uniform float uEmis;
uniform float uBump;
varying vec4 vSurf;
varying vec2 vDUv;
vec3 ppPerturb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDir ) {
  vec3 vSigmaX = dFdx( surf_pos.xyz );
  vec3 vSigmaY = dFdy( surf_pos.xyz );
  vec3 vN = surf_norm;
  vec3 R1 = cross( vSigmaY, vN );
  vec3 R2 = cross( vN, vSigmaX );
  float fDet = dot( vSigmaX, R1 ) * faceDir;
  vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
  vGrad *= min( 1.0, abs( fDet ) * 0.7 / max( length( vGrad ), 1e-9 ) );
  return normalize( abs( fDet ) * surf_norm - vGrad );
}
`;
const FRAG_COLOR = /* glsl */`
  float dLayer = floor( vSurf.z + 0.01 );
  float dStr = clamp( ( vSurf.z - dLayer ) / 0.9, 0.0, 1.0 );
  vec2 dUv = vDUv;
  float dLabel = step( dUv.x, -500.0 );
  vec2 lUv = dUv + vec2( 1000.0, 0.0 );
  dUv = mix( dUv, lUv * 6.0, dLabel );
  float dH0 = texture( uDetail, vec3( dUv, dLayer ) ).r;
  float dMicro = texture( uDetail, vec3( dUv * 5.37 + 0.31, 1.0 ) ).r;
  float dH = mix( 0.5, dH0 + ( dMicro - 0.5 ) * 0.12, dStr );
  vec3 baseCol = vColor.rgb * ( 1.0 + ( dH - 0.5 ) * 2.0 );
  vec4 lab = texture( uAtlas, lUv );
  baseCol = mix( baseCol, lab.rgb * ( 0.9 + dH * 0.2 ), lab.a * dLabel );
  diffuseColor.rgb *= baseCol;
`;

function patch(mat, key, opts = {}) {
  mat.onBeforeCompile = (sh) => {
    if (opts.floorAO) {
      sh.uniforms.uFloorY = UNI.uFloorY; sh.uniforms.uFloorAO = UNI.uFloorAO;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vWY;\nvarying float vWNY;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n vWY = (modelMatrix * vec4(transformed, 1.0)).y; vWNY = normalize(mat3(modelMatrix) * objectNormal).y;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWY;\nvarying float vWNY;\nuniform float uFloorY;\nuniform float uFloorAO;')
        ;
    }
    sh.uniforms.uDetail = UNI.uDetail;
    sh.uniforms.uAtlas = UNI.uAtlas;
    sh.uniforms.uEmis = UNI.uEmis;
    sh.uniforms.uBump = UNI.uBump;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + VERT_DECL)
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n vSurf = surf; vDUv = uv;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + FRAG_DECL)
      .replace('#include <color_fragment>', FRAG_COLOR)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( vSurf.x * ( 1.0 + ( 0.5 - dH ) * 0.7 ), 0.03, 1.0 );')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSurf.y;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  {
    // fade the bump out once the detail texture is minified (sub-pixel detail only makes sparkle noise),
    // and hand that lost micro-relief back to the surface as roughness instead
    vec2 uvx = dFdx( dUv ), uvy = dFdy( dUv );
    float lod = 0.5 * log2( max( max( dot( uvx, uvx ), dot( uvy, uvy ) ) * 65536.0, 1e-6 ) );
    float bFade = ( 1.0 - smoothstep( -0.5, 1.6, lod ) ) * ( 1.0 - 0.8 * smoothstep( 4.0, 18.0, length( vViewPosition ) ) );
    // height gradient from texel-space finite differences (smooth per pixel, unlike 2x2-quad dFdx)
    const float dE = 1.0 / 256.0;
    vec2 gUV = vec2( texture( uDetail, vec3( dUv + vec2( dE, 0.0 ), dLayer ) ).r - dH0, texture( uDetail, vec3( dUv + vec2( 0.0, dE ), dLayer ) ).r - dH0 ) * ( dStr / dE );
    vec2 dHdxy = vec2( dot( gUV, uvx ), dot( gUV, uvy ) ) * uBump * ( 1.0 - dLabel * 0.7 ) * ( 0.15 + dStr * 1.6 ) * bFade;
    normal = ppPerturb( - vViewPosition, normal, dHdxy, faceDirection );
    roughnessFactor = clamp( roughnessFactor + ( 1.0 - bFade ) * dStr * 0.12, 0.03, 1.0 );
    // specular anti-aliasing: widen highlights where the shading normal changes faster than a pixel
    vec3 ndx = dFdx( normal ), ndy = dFdy( normal );
    float nVar = dot( ndx, ndx ) + dot( ndy, ndy );
    roughnessFactor = sqrt( clamp( roughnessFactor * roughnessFactor + min( nVar * 2.0, 0.42 ), 0.0, 1.0 ) );
  }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += baseCol * vSurf.w * uEmis;');
    if (opts.floorAO) sh.fragmentShader = sh.fragmentShader.replace('diffuseColor.rgb *= baseCol;', 'diffuseColor.rgb *= baseCol;\n { float fa = smoothstep(0.0, 0.85, vWY - uFloorY); float ao = mix(uFloorAO, 1.0, fa * fa * (3.0 - 2.0 * fa)); ao = mix(ao, 1.0, clamp(vWNY * 1.5, 0.0, 1.0)); diffuseColor.rgb *= ao; }');
  };
  mat.customProgramCacheKey = () => key;
  return mat;
}

export function initMaterials() {
  if (MATS) return MATS;
  UNI.uDetail.value = buildDetailArray();
  const atlasCanvas = drawAtlas();
  const atlas = new THREE.CanvasTexture(atlasCanvas);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.anisotropy = 4;
  atlas.minFilter = THREE.LinearMipmapLinearFilter;
  atlas.generateMipmaps = true;
  UNI.uAtlas.value = atlas;

  const uber = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 1.0 }), 'uber-v1');
  const glass = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.04, metalness: 0.0, transparent: true, opacity: 0.32,
    depthWrite: false, envMapIntensity: 1.6,
  });
  const ghost = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, transparent: true, opacity: 0.45, depthWrite: false }), 'uber-ghost');
  const world = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 1.0 }), 'uber-world', { floorAO: true });
  MATS = { uber, glass, ghost, world, atlasCanvas };
  return MATS;
}
export function getMaterials() { return MATS || initMaterials(); }
