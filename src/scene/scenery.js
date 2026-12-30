import * as THREE from 'three';

// Builders for track obstacles, roadside repeats and finish-line landmarks.
// `mesh(parent, shape, material, x, y, z, sx, sy, sz)` comes from the scene,
// which owns the shared geometries and materials.
export function createScenery(mesh) {
  function obstacle(kind, collectible) {
    const group = new THREE.Group();
    if (kind === 'log') {
      const log = mesh(group, 'trunk', 'wood', 0, 0.22, 0);
      log.rotation.z = Math.PI / 2;
      for (const side of [-1, 1]) mesh(group, 'sphere', 'tip', side * 0.62, 0.22, 0, 0.065, 0.17, 0.17);
      mesh(group, 'trunk', 'wood', -0.15, 0.34, 0.05, 0.68, 0.38, 0.74).rotation.z = 0.63;
    } else if (kind === 'rock') {
      mesh(group, 'rock', 'rock', -0.15, 0.70, 0.07, 0.65, 1.14, 0.54).rotation.z = 0.12;
      mesh(group, 'rock', 'tip', 0.38, 0.30, -0.07, 0.45, 0.47, 0.33);
      mesh(group, 'sphere', 'sea', -0.38, 0.43, 0.22, 0.19, 0.11, 0.18);
    } else if (kind === 'arch') {
      for (const side of [-1, 1]) {
        mesh(group, 'rod', 'wood', side * 0.78, 0.80, 0, 1.15, 1.60, 1.15);
        mesh(group, 'sphere', 'cream', side * 0.78, 1.57, 0, 0.13, 0.13, 0.13);
      }
      mesh(group, 'box', 'sea', 0, 1.27, 0, 1.61, 0.42, 0.26);
      mesh(group, 'box', 'tip', 0, 1.53, 0, 1.72, 0.12, 0.30);
      mesh(group, 'sphere', 'cream', 0, 1.26, 0.16, 0.11, 0.11, 0.05);
    } else if (collectible) {
      if (kind === 'lantern') {
        mesh(group, 'sphere', 'pink', 0, 0.72, 0, 0.25, 0.29, 0.22);
        mesh(group, 'box', 'cream', 0, 0.96, 0, 0.24, 0.08, 0.20);
      } else if (kind === 'ticket') {
        const card = mesh(group, 'box', 'sea', 0, 0.72, 0, 0.53, 0.33, 0.085);
        card.rotation.z = -0.28;
        mesh(group, 'sphere', 'cream', 0.05, 0.72, 0.07, 0.10, 0.08, 0.026);
      } else {
        const shell = mesh(group, 'sphere', 'cream', 0, 0.71, 0, 0.29, 0.27, 0.10);
        shell.rotation.z = 0.24;
      }
      const ring = mesh(group, 'ring', 'cream', 0, 0.70, 0, 0.83, 0.83, 0.83);
      ring.rotation.y = 0.12;
    }
    return group;
  }

  function lamp(group, floating = false) {
    if (!floating) mesh(group, 'rod', 'wood', 0, 1.05, 0, 1, 2.1, 1);
    const y = floating ? 0.25 : 2.13;
    mesh(group, 'sphere', 'cream', 0, y, 0, 0.17, 0.23, 0.17);
    mesh(group, 'box', 'bronze', 0, y + 0.24, 0, 0.39, 0.09, 0.38);
  }

  function pavilion(group, height = 1.8, material = 'tile') {
    for (const x of [-0.97, 0.97]) {
      for (const z of [-0.55, 0.55]) mesh(group, 'box', 'wood', x, height / 2, z, 0.18, height, 0.18);
    }
    mesh(group, 'box', 'masonry', 0, 0.11, 0, 2.45, 0.22, 1.68);
    mesh(group, 'box', 'bronze', 0, height, 0, 2.6, 0.14, 1.78);
    mesh(group, 'roof', material, 0, height + 0.30, 0, 1.92, 0.64, 1.39).rotation.y = Math.PI / 4;
    mesh(group, 'sphere', 'cream', 0, height - 0.33, 0, 0.19, 0.22, 0.15);
  }

  function roadside(kind, variant) {
    const group = new THREE.Group();
    switch (kind) {
      case 'palms': {
        const trunk = mesh(group, 'rod', 'wood', 0.10, 1.42, 0, 1.6, 2.85, 1.6);
        trunk.rotation.z = 0.13;
        for (let branch = 0; branch < 5; branch += 1) {
          const angle = branch * 1.26;
          const leaf = mesh(group, 'sphere', branch % 2 ? 'foliage' : 'foliageLight',
            Math.sin(angle) * 0.62, 2.91, Math.cos(angle) * 0.62, 0.30, 0.15, 0.90);
          leaf.rotation.y = angle;
        }
        break;
      }
      case 'forest':
        mesh(group, 'rod', 'wood', 0, 0.86, 0, 1.7, 1.75, 1.7);
        mesh(group, 'pine', 'foliage', 0, 1.55, 0, 0.88, 1.68, 0.80);
        mesh(group, 'pine', 'foliageLight', 0.03, 2.37, 0, 0.70, 1.57, 0.72);
        mesh(group, 'rock', 'foliage', 0.67, 0.32, 0.27, 0.52, 0.45, 0.43);
        break;
      case 'cliff':
        mesh(group, 'rock', 'masonry', 0, 0.94, 0, 1.00, 1.66, 0.86);
        mesh(group, 'rock', 'rock', 0.63, 0.58, 0.29, 0.79, 1.04, 1);
        mesh(group, 'sphere', 'foliage', 0.39, 1.34, 0.06, 0.44, 0.22, 0.43);
        break;
      case 'city': {
        const height = 2.6 + variant * 0.38;
        mesh(group, 'box', 'masonry', 0, height / 2, 0, 1.45, height, 1.20);
        for (const y of [0.75, 1.42, 2.08]) {
          mesh(group, 'box', 'cream', -0.39, y, 0.61, 0.19, 0.24, 0.02);
          mesh(group, 'box', 'cream', 0.39, y, 0.61, 0.19, 0.24, 0.02);
        }
        break;
      }
      case 'goldRail':
      case 'pinkRail':
      case 'woodRail': {
        const material = kind === 'goldRail' ? 'bronze' : kind === 'pinkRail' ? 'pink' : 'wood';
        mesh(group, 'box', material, 0, 0.51, -2.64, 0.13, 0.13, 5.46);
        mesh(group, 'box', material, 0, 0.12, -2.64, 0.19, 0.14, 5.46);
        for (const z of [0, -2.68, -5.36]) mesh(group, 'rod', material, 0, 0.34, z, 1.24, 0.74, 1.24);
        if (kind !== 'woodRail') mesh(group, 'sphere', 'cream', 0, 0.78, 0, 0.10, 0.12, 0.10);
        break;
      }
      case 'wall':
        mesh(group, 'box', 'masonry', 0, 0.46, -2.62, 0.37, 0.91, 5.4);
        mesh(group, 'box', 'tip', 0, 0.96, -2.62, 0.55, 0.12, 5.4);
        break;
      case 'palace':
        pavilion(group, 1.65);
        break;
      case 'lanterns':
        lamp(group);
        mesh(group, 'sphere', 'pink', 0.34, 1.66, 0, 0.14, 0.23, 0.14);
        break;
      default:
        lamp(group);
    }
    return group;
  }

  function makeLandmark(kind) {
    const group = new THREE.Group();
    switch (kind) {
      case 'lighthouse':
        mesh(group, 'rod', 'masonry', 0, 2.1, 0, 6.5, 4.2, 6.5);
        mesh(group, 'sphere', 'cream', 0, 4.34, 0, 0.41, 0.34, 0.41);
        mesh(group, 'roof', 'tile', 0, 4.79, 0, 0.74, 0.57, 0.74);
        break;
      case 'dragon':
        for (let segment = 0; segment < 8; segment += 1) {
          mesh(group, 'sphere', 'bronze', 0, 1.62 + Math.sin(segment * 0.62) * 0.59, segment * -0.83, 0.24, 0.28, 0.64);
        }
        mesh(group, 'rock', 'bronze', 0.22, 2.35, 0.3, 0.46, 0.52, 0.66);
        mesh(group, 'sphere', 'cream', 0.22, 2.43, 0.83, 0.11, 0.12, 0.13);
        break;
      case 'skyline':
        for (let tower = 0; tower < 3; tower += 1) {
          const z = tower * -3;
          const height = 3.8 + tower * 0.5;
          mesh(group, 'box', 'masonry', -tower * 0.65, height / 2, z, 2.5, height, 2.2);
          for (let row = 1; row < 5; row += 1) mesh(group, 'box', 'cream', -tower * 0.65, height * row / 6, z + 1.11, 0.45, 0.12, 0.025);
        }
        break;
      case 'cave':
        mesh(group, 'rock', 'rock', 0, 1.6, 0, 2.2, 3.05, 2.1);
        mesh(group, 'sphere', 'wood', 0.05, 0.48, 1.42, 0.89, 0.94, 0.37);
        lamp(group, true);
        break;
      case 'passGate':
      case 'royalGate':
        pavilion(group, kind === 'royalGate' ? 3.1 : 2.5, kind === 'royalGate' ? 'bronze' : 'tile');
        mesh(group, 'box', 'masonry', 1.76, 1.1, 0, 1.19, 2.2, 1.4);
        mesh(group, 'box', 'masonry', -1.76, 1.1, 0, 1.19, 2.2, 1.4);
        break;
      case 'stilts':
        pavilion(group, 2.2, 'tip');
        mesh(group, 'box', 'wood', 0, 0.72, 0, 2.38, 0.14, 1.59);
        break;
      case 'steelArch':
        for (let segment = 0; segment < 8; segment += 1) {
          const z = -segment * 0.72;
          mesh(group, 'rod', 'pink', 0, 0.65, z, 1, 1.3, 1);
          const truss = mesh(group, 'rod', 'pink', 0, 1.7 + 0.85 * Math.sin(segment / 7 * Math.PI), z, 1.5, 0.91, 1.5);
          truss.rotation.x = 1.13 + 0.97 * segment / 7;
        }
        break;
      case 'pier':
        mesh(group, 'box', 'wood', -0.45, 0.19, 0, 2.8, 0.23, 1.15);
        for (const x of [-1.6, 0.7]) {
          const post = new THREE.Group(); post.position.x = x; group.add(post); lamp(post, true);
        }
        break;
      case 'pagoda':
        for (let floor = 0; floor < 7; floor += 1) {
          const scale = 1 - floor * 0.085;
          mesh(group, 'box', 'tile', 0, 0.47 + floor * 0.61, 0, 1.9 * scale, 0.55, 1.29 * scale);
          mesh(group, 'roof', 'bronze', 0, 0.77 + floor * 0.61, 0, 1.49 * scale, 0.31, 1.19 * scale).rotation.y = Math.PI / 4;
        }
        break;
      case 'pavilion':
        pavilion(group, 3.15, 'bronze');
        mesh(group, 'box', 'masonry', 0, 0.38, 0, 3.08, 0.39, 1.99);
        break;
      default:
        pavilion(group, 1.5, 'tip');
    }
    return group;
  }

  return { obstacle, roadside, makeLandmark };
}
