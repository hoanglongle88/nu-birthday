import * as THREE from 'three';
import { createCat } from './cat.js';
import { stops } from './journey.js';
import { positionOnMap, stepAlongTrail } from './overworld-layout.js';
import { makeLantern, makeTerrain, makeTrail } from './terrain.js';

export function createOverworld(parent, live) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  const canvas = renderer.domElement;
  parent.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 2400);
  camera.position.set(0, 0, 1250);
  scene.add(new THREE.HemisphereLight(0xfef2fd, 0x80719d, 2.15));
  const key = new THREE.DirectionalLight(0xffdbb0, 2.15);
  key.position.set(4, 7, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xa1a6ff, 2.4);
  rim.position.set(-3, 3, -3);
  scene.add(rim);

  const terrain = makeTerrain(scene);
  const layoutTrail = makeTrail(scene);
  const lantern = makeLantern(scene);
  const player = new THREE.Group();
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1, 24),
    new THREE.MeshBasicMaterial({ color: 0x1a1526, transparent: true, opacity: 0.35, depthWrite: false }),
  );
  shadow.scale.set(20, 4.2, 1);
  shadow.position.set(0, -1, -9);
  const cat = createCat();
  player.add(shadow, cat.object);
  scene.add(player);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const keys = new Set();
  const limit = renderer.getContext().getParameter(renderer.getContext().MAX_RENDERBUFFER_SIZE);
  let width = 1;
  let height = 1;
  let compact = live.current.compact;
  let position = live.current.selected;
  let target = position;
  let walkingToTarget = false;
  let readyTexture = false;
  let unlocked = live.current.unlocked;
  let dirty = true;
  let lastTime;
  let gait = 0;
  let facing = 1;
  let parallaxX = 0;
  let parallaxY = 0;
  let aimX = 0;
  let aimY = 0;

  function layout() {
    width = Math.max(parent.clientWidth, 1);
    height = Math.max(parent.clientHeight, 1);
    const density = Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.65, limit / Math.max(width, height));
    renderer.setPixelRatio(density);
    renderer.setSize(width, height, false);
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.updateProjectionMatrix();
    terrain.mesh.scale.set(width + 7, height + 7, 1);
    terrain.mesh.visible = !compact;
    cat.object.scale.setScalar(compact ? 18 : width < 680 ? 22 : 28);
    cat.object.rotation.x = 0.14;
    layoutTrail(width, height, compact, unlocked);
    dirty = true;
  }

  const movementKeys = new Set(['arrowleft', 'arrowright', 'a', 'd']);

  function press(event) {
    const code = event.key.toLowerCase();
    if (compact || !live.current.interactive || !movementKeys.has(code) || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.target instanceof HTMLElement && event.target.closest('input,textarea,[contenteditable]')) return;
    event.preventDefault();
    keys.add(code);
  }

  function release(event) { keys.delete(event.key.toLowerCase()); }
  function clearKeys() { keys.clear(); }
  function pointAt(event) {
    if (compact || reducedMotion.matches) return;
    const region = parent.getBoundingClientRect();
    aimX = ((event.clientX - region.left) / width - 0.5) * 2;
    aimY = ((event.clientY - region.top) / height - 0.5) * 2;
  }
  function centerView() { aimX = 0; aimY = 0; }

  function frame(time) {
    const state = live.current;
    const delta = Math.min(time - (lastTime ?? time), 45);
    lastTime = time;

    if (compact !== state.compact) {
      compact = state.compact;
      clearKeys();
      centerView();
      layout();
    }
    if (unlocked !== state.unlocked) {
      unlocked = state.unlocked;
      layoutTrail(width, height, compact, unlocked);
      dirty = true;
    }
    if (readyTexture !== terrain.ready) {
      readyTexture = terrain.ready;
      dirty = true;
    }
    terrain.mesh.visible = readyTexture && !compact;

    if (target !== state.selected) {
      target = state.selected;
      walkingToTarget = true;
      dirty = true;
    }

    const previous = position;
    const still = reducedMotion.matches;
    if (walkingToTarget) {
      const remaining = target - position;
      const step = still ? Math.abs(remaining) : Math.min(Math.abs(remaining), delta * 0.0019);
      position += Math.sign(remaining) * step;
      if (Math.abs(position - target) < 0.001) {
        position = target;
        walkingToTarget = false;
        state.arrive(target);
      }
    } else if (state.interactive) {
      const left = Number(keys.has('arrowleft') || keys.has('a'));
      const right = Number(keys.has('arrowright') || keys.has('d'));
      const direction = state.direction || right - left;
      if (direction !== 0) position = stepAlongTrail(position, direction, delta, Math.min(unlocked, stops.length - 1));
      if (direction > 0 && position === unlocked) state.walk(unlocked);
    } else {
      clearKeys();
    }

    const moving = position !== previous;
    const desiredGait = moving && !still ? 1 : 0;
    if (gait !== desiredGait || moving) dirty = true;
    gait = desiredGait;

    if (still || compact) centerView();
    if (Math.abs(aimX - parallaxX) + Math.abs(aimY - parallaxY) > 0.008) {
      parallaxX += (aimX - parallaxX) * 0.085;
      parallaxY += (aimY - parallaxY) * 0.085;
      terrain.mesh.rotation.set(parallaxY * 0.014, parallaxX * 0.016, 0);
      dirty = true;
    }

    if (!dirty) return;
    const point = positionOnMap(position, compact);
    const from = positionOnMap(previous, compact);
    if (Math.abs(point.x - from.x) > 0.003) facing = Math.sign(point.x - from.x);
    player.position.set((point.x / 100 - 0.5) * width, (0.5 - point.y / 100) * height + 20, 118);
    cat.pose(time, gait, facing);

    lantern.visible = unlocked < stops.length;
    if (lantern.visible) {
      const next = positionOnMap(unlocked, compact);
      lantern.position.set((next.x / 100 - 0.5) * width + 22, (0.5 - next.y / 100) * height + 25, 105);
      lantern.rotation.y = parallaxX * 0.6;
      lantern.scale.setScalar(compact ? 0.75 : 1);
    }
    renderer.render(scene, camera);
    dirty = false;
  }

  const resize = new ResizeObserver(layout);
  resize.observe(parent);
  const inputSurface = parent.parentElement;
  inputSurface.addEventListener('pointermove', pointAt);
  inputSurface.addEventListener('pointerleave', centerView);
  window.addEventListener('keydown', press);
  window.addEventListener('keyup', release);
  window.addEventListener('blur', clearKeys);
  layout();
  renderer.setAnimationLoop(frame);
  live.current.ready();

  return {
    destroy() {
      resize.disconnect();
      inputSurface.removeEventListener('pointermove', pointAt);
      inputSurface.removeEventListener('pointerleave', centerView);
      window.removeEventListener('keydown', press);
      window.removeEventListener('keyup', release);
      window.removeEventListener('blur', clearKeys);
      renderer.setAnimationLoop(null);
      terrain.destroy();
      const resources = new Set();
      scene.traverse((object) => {
        if (object.geometry) resources.add(object.geometry);
        if (object.material) resources.add(object.material);
      });
      resources.forEach((resource) => resource.dispose());
      renderer.dispose();
      canvas.remove();
    },
  };
}
