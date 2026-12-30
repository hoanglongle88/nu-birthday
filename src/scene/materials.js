import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function createMaterials() {
  return {
    wood: new THREE.MeshStandardMaterial({ color: 0x674157, roughness: 0.88 }),
    tip: new THREE.MeshStandardMaterial({ color: 0xdca47e, roughness: 0.85 }),
    rock: new THREE.MeshStandardMaterial({ color: 0xa28b9f, roughness: 0.9 }),
    sea: new THREE.MeshStandardMaterial({ color: 0x67c4bb, roughness: 0.7 }),
    cream: new THREE.MeshStandardMaterial({ color: 0xffcf84, emissive: 0xff8d4e, emissiveIntensity: 0.42, roughness: 0.42 }),
    foliage: new THREE.MeshStandardMaterial({ color: 0x426c54, roughness: 0.86 }),
    foliageLight: new THREE.MeshStandardMaterial({ color: 0x66956d, roughness: 0.80 }),
    masonry: new THREE.MeshStandardMaterial({ color: 0xa58f8d, roughness: 1 }),
    tile: new THREE.MeshStandardMaterial({ color: 0x93435b, roughness: 0.63 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0xdca66a, metalness: 0.22, roughness: 0.51 }),
    pink: new THREE.MeshStandardMaterial({ color: 0xffb4b1, emissive: 0xe16c7d, emissiveIntensity: 0.35, roughness: 0.48 }),
    shibaCoat: new THREE.MeshStandardMaterial({ color: 0xc16b35, roughness: 0.89 }),
    shibaWhite: new THREE.MeshStandardMaterial({ color: 0xffe6c8, roughness: 0.90 }),
    rose: new THREE.MeshStandardMaterial({ color: 0xe09b86, roughness: 0.86 }),
    asphalt: new THREE.MeshStandardMaterial({ color: 0x292735, roughness: 0.86 }),
    carPaint: new THREE.MeshStandardMaterial({ color: 0xb74648, metalness: 0.18, roughness: 0.40 }),
    motoPaint: new THREE.MeshStandardMaterial({ color: 0x3d898b, metalness: 0.16, roughness: 0.44 }),
    windows: new THREE.MeshStandardMaterial({ color: 0x33415d, metalness: 0.24, roughness: 0.24 }),
    headlamp: new THREE.MeshStandardMaterial({ color: 0xfff2ba, emissive: 0xffc379, emissiveIntensity: 1.2, roughness: 0.4 }),
    rider: new THREE.MeshStandardMaterial({ color: 0x655674, roughness: 0.76 }),
    helmet: new THREE.MeshStandardMaterial({ color: 0xe4b6a2, roughness: 0.48 }),
  };
}

export function createGeometries() {
  return {
    sphere: new THREE.SphereGeometry(1, 12, 8),
    rock: new THREE.DodecahedronGeometry(1, 0),
    roof: new THREE.ConeGeometry(1, 1, 4),
    pine: new THREE.ConeGeometry(1, 1, 8),
    trunk: new THREE.CylinderGeometry(0.20, 0.26, 1.27, 12),
    rod: new THREE.CylinderGeometry(0.075, 0.10, 1, 8),
    box: new THREE.BoxGeometry(1, 1, 1),
    ring: new THREE.TorusGeometry(0.50, 0.065, 8, 18),
    shadow: new THREE.CircleGeometry(1, 20),
    rounded: new RoundedBoxGeometry(1, 1, 1, 2, 0.15),
    tire: new THREE.CylinderGeometry(1, 1, 1, 12),
    ear: new THREE.ConeGeometry(1, 1, 3),
    curl: new THREE.TorusGeometry(0.17, 0.074, 6, 14, Math.PI * 1.7),
  };
}

export function createContactShadowMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 vUv; void main() { float edge = smoothstep(0.14, 0.50, length(vUv - 0.5)); gl_FragColor = vec4(0.10, 0.07, 0.13, 0.31 * (1.0 - edge)); }',
  });
}
