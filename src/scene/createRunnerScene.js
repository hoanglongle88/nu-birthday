import * as THREE from 'three';
import { createCat } from './cat.js';
import { hazardZ, isOncomingHazard, jumpHeight, laneWidth, upcomingTrial } from '../game/runner.js';
import { roadMaterials, runnerWorlds } from '../game/runner-world.js';
import { loadRunnerAssets } from './assets.js';
import { createKitCache } from './kit.js';
import { createContactShadowMaterial, createGeometries, createMaterials } from './materials.js';
import { createScenery } from './scenery.js';
import { groundFragment } from './terrain.js';
import { makeTrafficRig } from './traffic.js';

export async function createRunnerScene(canvas, levels) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const assets = await loadRunnerAssets();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(51, 1, 0.1, 175);
  scene.add(new THREE.HemisphereLight(0xffdec6, 0x8c779f, 2.0));
  const sunlight = new THREE.DirectionalLight(0xffc19f, 2.4);
  sunlight.position.set(-5, 7, -4);
  scene.add(sunlight);
  const bounce = new THREE.DirectionalLight(0x9fc8ff, 1.75);
  bounce.position.set(5, 4, 5);
  scene.add(bounce);
  scene.fog = new THREE.FogExp2(0xc794a2, 0.014);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 179), new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uDistance: { value: 0 }, uClock: { value: 0 }, uMaterial: { value: 0 }, uBank: { value: 0 },
      uRoad: { value: new THREE.Color() }, uVerge: { value: new THREE.Color() },
      uWater: { value: new THREE.Color() }, uFog: { value: new THREE.Color() },
    },
    vertexShader: 'varying vec2 vGround; void main() { vGround = (modelMatrix * vec4(position, 1.0)).xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: groundFragment,
  }));
  ground.rotateX(-Math.PI / 2);
  ground.position.set(0, -0.04, -70);
  scene.add(ground);

  const materials = createMaterials();
  const geometries = createGeometries();
  const contactShadow = createContactShadowMaterial();

  function mesh(parent, shape, material, x, y, z, sx = 1, sy = 1, sz = 1) {
    const item = new THREE.Mesh(geometries[shape], materials[material]);
    item.position.set(x, y, z);
    item.scale.set(sx, sy, sz);
    parent.add(item);
    return item;
  }

  const { obstacle, roadside, makeLandmark } = createScenery(mesh);
  const kits = createKitCache();

  function trackObject(kind, collectible) {
    if (!isOncomingHazard(kind)) {
      return { group: kits.kit(`obstacle:${kind}`, () => obstacle(kind, collectible)) };
    }
    const rig = makeTrafficRig(mesh, (key, build) => kits.kit(key, build), kind);
    const contact = new THREE.Mesh(geometries.shadow, contactShadow);
    contact.rotation.x = -Math.PI / 2;
    contact.position.y = 0.013;
    contact.scale.set(kind === 'car' ? 0.96 : 0.51, kind === 'car' ? 1.43 : 1.0, 1);
    rig.group.add(contact);
    return rig;
  }

  let activeStage = -1;
  let marks = [];
  let cursor = 0;
  let lastDistance = 0;
  let objects = [];
  let scenery = [];
  let landmark;

  function clearTrack() {
    for (const { group } of objects) scene.remove(group);
    objects = [];
    cursor = 0;
    lastDistance = 0;
  }

  function roadsideDecor(type, variant, decor, side, railing) {
    const replacesScenery = ['palms', 'forest', 'cliff'].includes(type) && assets.has(decor[0]);
    const group = replacesScenery ? new THREE.Group() : roadside(type, variant);
    decor.forEach((key, index) => {
      const prop = assets.get(key)?.clone(true);
      if (!prop) return;
      const offset = replacesScenery && index === 0 ? 0 : 0.35 + index * 0.68;
      prop.position.set(side * (offset + (railing ? 0.3 : 0)), railing && type !== 'wall' ? 0.06 : 0, index * -2.1);
      prop.rotation.y = variant * 1.64 + side * 0.72 + index;
      prop.scale.setScalar(0.82 + (variant % 3) * 0.10);
      group.add(prop);
    });
    return group;
  }

  function setStage(index) {
    clearTrack();
    for (const { group } of scenery) scene.remove(group);
    if (landmark) scene.remove(landmark);
    const chapter = levels[index];
    const world = runnerWorlds[index];
    marks = chapter.track.flatMap((row) => row.objects.map((object) => ({ ...object, distance: row.distance })));
    scenery = [-1, 1].flatMap((side, edge) => {
      const type = side === -1 ? world.left : world.right;
      const decor = world.decor[edge];
      const railing = ['goldRail', 'pinkRail', 'woodRail', 'wall'].includes(type);
      const spacing = railing ? 5.42 : 11.2;
      const x = side * (railing ? 3.18 : type === 'city' || type === 'palace' ? 5.0 : 3.75);
      const count = railing ? 15 : 8;
      return Array.from({ length: count }, (_, repeat) => {
        const variant = repeat % (type === 'city' ? 4 : 3);
        const detail = !railing || repeat % 3 === 0 ? decor : [];
        const group = kits.kit(`${type}:${side}:${variant}:${detail.join(',')}`,
          () => roadsideDecor(type, variant, detail, side, railing));
        scene.add(group);
        return { group, x, frequency: count * spacing, offset: repeat * spacing + (side === -1 && !railing ? 3.0 : 0) };
      });
    });
    landmark = kits.kit(world.landmark, () => makeLandmark(world.landmark));
    scene.add(landmark);
    activeStage = index;
    const uniforms = ground.material.uniforms;
    uniforms.uBank.value = world.bank;
    uniforms.uMaterial.value = roadMaterials[world.surface];
    uniforms.uRoad.value.setStyle(world.road).convertLinearToSRGB();
    uniforms.uVerge.value.setStyle(world.verge).convertLinearToSRGB();
    uniforms.uWater.value.setStyle(world.water).convertLinearToSRGB();
    uniforms.uFog.value.setStyle(world.fog).convertLinearToSRGB();
    scene.fog.color.setStyle(world.fog);
  }

  const gate = new THREE.Group();
  for (const side of [-1, 1]) {
    mesh(gate, 'rod', 'wood', side * 2.6, 1.65, 0, 2.1, 3.3, 2.1);
    mesh(gate, 'sphere', 'cream', side * 2.6, 3.42, 0, 0.26, 0.25, 0.26);
  }
  mesh(gate, 'box', 'wood', 0, 3.08, 0, 5.3, 0.19, 0.26);
  for (let marker = 0; marker < 9; marker += 1) {
    mesh(gate, 'sphere', 'cream', marker * 0.58 - 2.32, 2.94 - Math.sin(marker / 8 * Math.PI) * 0.27, 0.13, 0.12, 0.12, 0.11);
  }
  scene.add(gate);

  const guide = new THREE.Group();
  const guideMaterial = new THREE.MeshBasicMaterial({ color: 0xffde92 });
  for (let index = 0; index < 3; index += 1) {
    for (const side of [-1, 1]) {
      const stripe = new THREE.Mesh(geometries.box, guideMaterial);
      stripe.scale.set(0.62, 0.022, 0.10);
      stripe.position.set(side * 0.24, 0.016, index * 0.67);
      stripe.rotation.y = side * -0.48;
      guide.add(stripe);
    }
  }
  scene.add(guide);

  const cat = createCat();
  const runner = new THREE.Group();
  cat.object.scale.setScalar(0.76);
  runner.add(cat.object);
  scene.add(runner);
  const shadow = new THREE.Mesh(geometries.shadow,
    new THREE.MeshBasicMaterial({ color: 0x332233, opacity: 0.29, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(0.56, 0.42, 1);
  scene.add(shadow);

  const densityLimit = renderer.getContext().getParameter(renderer.getContext().MAX_RENDERBUFFER_SIZE);
  function layout() {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5, densityLimit / Math.max(width, height)));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(layout);
  observer.observe(canvas);
  layout();

  return {
    draw(run, time, reduced) {
      const active = run.phase === 'running';
      const ready = run.phase === 'ready' || run.phase === 'checkpoint';
      if (activeStage !== run.stage) setStage(run.stage);
      const chapter = levels[run.stage];
      if (run.distance < lastDistance) clearTrack();
      lastDistance = run.distance;
      // Keep GPU objects only for the visible stretch, regardless of album size.
      const behindCamera = 10;
      while (marks[cursor]?.distance <= run.distance + 78) {
        const mark = marks[cursor++];
        if (hazardZ(mark.kind, run.distance, mark.distance) >= behindCamera
          || (mark.id !== undefined && run.collected.includes(mark.id))) continue;
        const object = trackObject(mark.kind, mark.id !== undefined);
        scene.add(object.group);
        objects.push({ ...mark, ...object });
      }
      objects = objects.filter(({ group, distance, id, kind }) => {
        if (hazardZ(kind, run.distance, distance) < behindCamera && (id === undefined || !run.collected.includes(id))) return true;
        scene.remove(group);
        return false;
      });
      const cue = upcomingTrial(run, levels);
      guide.visible = Boolean(cue);
      if (cue) guide.position.set(cue.lane * laneWidth, 0, run.distance - cue.distance + 1.2);
      ground.material.uniforms.uDistance.value = run.distance;
      ground.material.uniforms.uClock.value = reduced ? 0 : time / 1000;
      for (const { group, lane, id, distance, kind, pose } of objects) {
        const z = hazardZ(kind, run.distance, distance);
        group.position.set(lane * laneWidth, 0, z);
        // Wheel and paw motion follows travel along the ground, excluding the camera's motion.
        pose?.(z - (run.distance - distance), reduced);
        if (id !== undefined) {
          group.rotation.y = reduced ? 0 : run.distance * 0.16 + lane;
          group.position.y = reduced ? 0 : Math.sin(run.distance * 0.38 + lane) * 0.11;
        }
      }
      for (const { group, offset, frequency, x } of scenery) {
        const offsetZ = ((offset - run.distance) % frequency + frequency) % frequency;
        group.position.set(x, 0, 3 - offsetZ);
      }
      const markSide = runnerWorlds[run.stage].bank === -1 ? 1 : -1;
      const markZ = run.distance - chapter.length * 0.56;
      landmark.visible = markZ < 6;
      landmark.position.set(markSide * 5.65, 0, markZ);
      gate.position.z = run.distance - chapter.length;
      runner.visible = reduced || run.shield <= 0 || Math.floor(run.shield * 23) % 2 === 0;
      runner.position.set(run.x, jumpHeight(run), ready ? -2.9 : 0);
      runner.scale.set(1, run.slide > 0 ? 0.55 : 1, 1);
      cat.pose(time, active && !reduced && run.jump === 0 && run.slide === 0 ? 0.82 : 0, 1);
      cat.object.rotation.y = ready ? 0.42 : Math.PI - (run.lane * laneWidth - run.x) * 0.28;
      shadow.position.set(run.x, 0, ready ? -2.72 : 0.18);
      shadow.material.opacity = 0.31 - jumpHeight(run) * 0.10;
      camera.position.set(run.x * 0.58, ready ? 4.4 : 4.5, 8.85);
      camera.lookAt(run.x * 0.58, 0.78, -12.5);
      renderer.render(scene, camera);
    },
    destroy() {
      observer.disconnect();
      const resources = new Set([contactShadow, ...Object.values(materials), ...Object.values(geometries)]);
      scene.traverse((item) => {
        if (item.material) resources.add(item.material);
        if (item.geometry) resources.add(item.geometry);
      });
      for (const model of [...kits.values(), ...assets.values()]) model.traverse((item) => {
        if (item.geometry) resources.add(item.geometry);
        if (item.material) resources.add(item.material);
      });
      resources.forEach((item) => item.dispose());
      renderer.dispose();
    },
  };
}
