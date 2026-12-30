import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Merge fixed scenery by material once, then share each kit across its repeats.
export function createKitCache() {
  const kits = new Map();

  return {
    kit(key, build) {
      if (!kits.has(key)) {
        const source = build();
        source.updateMatrixWorld(true);
        const pieces = new Map();
        source.traverse((part) => {
          if (!part.isMesh) return;
          const geometry = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone();
          geometry.applyMatrix4(part.matrixWorld);
          const matching = pieces.get(part.material) ?? [];
          matching.push(geometry);
          pieces.set(part.material, matching);
        });
        const kit = new THREE.Group();
        for (const [material, geometries] of pieces) {
          kit.add(new THREE.Mesh(mergeGeometries(geometries), material));
          geometries.forEach((geometry) => geometry.dispose());
        }
        kits.set(key, kit);
      }
      return kits.get(key).clone();
    },
    values() {
      return kits.values();
    },
  };
}
