import * as THREE from 'three';
import { stops } from './journey.js';
import { positionOnMap } from './overworld-layout.js';

const relief = [
  [0.45, 0.58, 36, 0.18, 0.22], // Hải Vân
  [0.16, 0.88, 15, 0.11, 0.12], // Sơn Trà
  [0.28, 0.36, 19, 0.09, 0.14], // Ngũ Hành Sơn
  [0.85, 0.81, 14, 0.17, 0.13], // Imperial City
];

export function makeTerrain(scene) {
  const geometry = new THREE.PlaneGeometry(1, 1, 80, 52);
  const positions = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let index = 0; index < positions.count; index += 1) {
    let depth = 0;
    for (const [x, y, height, width, length] of relief) {
      const dx = (uv.getX(index) - x) / width;
      const dy = (uv.getY(index) - y) / length;
      depth += height * Math.exp(-(dx * dx + dy * dy));
    }
    positions.setZ(index, depth);
  }

  const material = new THREE.MeshBasicMaterial();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.visible = false;
  scene.add(mesh);
  let destroyed = false;
  const texture = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}danang-hue-map.jpg`, (loaded) => {
    if (destroyed) {
      loaded.dispose();
      return;
    }
    loaded.colorSpace = THREE.SRGBColorSpace;
    material.map = loaded;
    material.needsUpdate = true;
  });

  return {
    mesh,
    get ready() { return Boolean(material.map); },
    destroy() { destroyed = true; texture.dispose(); },
  };
}

export function makeLantern(scene) {
  const lantern = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({ color: 0x704251, roughness: 0.45, metalness: 0.32 });
  const amber = new THREE.MeshStandardMaterial({ color: 0xffcd83, emissive: 0xff863b, emissiveIntensity: 0.8, roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(8, 16, 12), amber);
  body.scale.set(0.89, 1.12, 0.89);
  lantern.add(body);

  const trim = new THREE.CylinderGeometry(4.4, 4.4, 2.5, 12);
  for (const y of [-8.5, 8.5]) {
    const cap = new THREE.Mesh(trim, brass);
    cap.position.y = y;
    lantern.add(cap);
  }
  const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.8, 5, 6), brass);
  tassel.position.y = -12.6;
  lantern.add(tassel);
  scene.add(lantern);
  return lantern;
}

export function makeTrail(scene) {
  const segments = stops.length - 1;
  const samples = 18;
  const geometry = new THREE.SphereGeometry(1, 8, 6);
  const material = new THREE.MeshBasicMaterial();
  const mesh = new THREE.InstancedMesh(geometry, material, segments * (samples - 1));
  mesh.frustumCulled = false;
  scene.add(mesh);

  const matrix = new THREE.Matrix4();
  const gold = new THREE.Color(0xffd895);
  const dusk = new THREE.Color(0xa992ae);

  return function layout(width, height, compact, unlocked) {
    let instance = 0;
    for (let index = 0; index < segments; index += 1) {
      const active = index < unlocked;
      for (let dot = 1; dot < samples; dot += 1) {
        const point = positionOnMap(index + dot / samples, compact);
        const size = active ? 2.1 : 1.3;
        matrix.makeScale(size, size, size);
        matrix.setPosition((point.x / 100 - 0.5) * width, (0.5 - point.y / 100) * height, 64);
        mesh.setMatrixAt(instance, matrix);
        mesh.setColorAt(instance, active ? gold : dusk);
        instance += 1;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
  };
}
