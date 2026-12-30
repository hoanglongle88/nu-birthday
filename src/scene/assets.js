import { Box3, Group, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const props = {
  palm: ['tree_palmDetailedTall', 3.65],
  canopy: ['tree_detailed_dark', 3.3],
  pine: ['tree_pineTallB', 4.1],
  boulder: ['rock_largeD', 1.4],
  crag: ['rock_tallA', 2.35],
  shrub: ['plant_bushDetailed', 0.7],
  duneGrass: ['grass_leafsLarge', 0.5],
  purpleFlowers: ['flower_purpleB', 0.57],
  reeds: ['plant_flatTall', 0.95],
  yellowFlowers: ['flower_yellowB', 0.54],
};

// Match the kit's saturated default colors to the runner lighting.
const palette = {
  grass: 0x789655,
  leafsGreen: 0x578257,
  leafsDark: 0x456953,
  woodBark: 0x876354,
  woodBarkDark: 0x6f5549,
  dirt: 0x8b8188,
};

export async function loadRunnerAssets() {
  const loader = new GLTFLoader();
  const assets = new Map();
  await Promise.allSettled(Object.entries(props).map(async ([key, [file, height]]) => {
    const { scene } = await loader.loadAsync(`${import.meta.env.BASE_URL}models/kenney-nature/${file}.glb`);
    scene.traverse(({ material }) => {
      const color = palette[material?.name];
      if (color !== undefined) material.color.setHex(color);
    });
    const bounds = new Box3().setFromObject(scene);
    const center = bounds.getCenter(new Vector3());
    const scale = height / (bounds.max.y - bounds.min.y);
    scene.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
    scene.scale.multiplyScalar(scale);
    const prop = new Group();
    prop.add(scene);
    assets.set(key, prop);
  }));
  return assets;
}
