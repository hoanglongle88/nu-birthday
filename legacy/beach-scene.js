import * as THREE from 'three';
import { createCat } from './cat.js';

const surfFragment = /* glsl */ `
  varying vec2 vUv;
  uniform float uReach;
  uniform float uClock;
  void main() {
    float down = 1.0 - vUv.y;
    float edge = 0.466 + 0.184 * uReach
      + sin(vUv.x * 9.0 + uClock * 1.2) * 0.015
      + sin(vUv.x * 22.0 - uClock * 0.7) * 0.005;
    float distance = edge - down;
    float wet = smoothstep(-0.012, 0.009, distance) * (1.0 - smoothstep(0.026, 0.10, distance));
    float foam = (1.0 - smoothstep(0.0, 0.008, abs(distance)))
      * (0.68 + 0.26 * sin(vUv.x * 83.0 + uClock * 2.4));
    float sparkle = (1.0 - smoothstep(0.0, 0.002, abs(distance - 0.018)))
      * (0.18 + 0.14 * sin(vUv.x * 53.0 - uClock * 2.4));
    vec3 water = mix(vec3(0.24, 0.57, 0.61), vec3(0.91, 0.96, 0.91), clamp(foam + sparkle, 0.0, 1.0));
    gl_FragColor = vec4(water, max(wet * 0.23, foam * 0.78 + sparkle * 0.32));
  }
`;

export function createBeachScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 600);
  camera.position.z = 250;
  scene.add(new THREE.HemisphereLight(0xffe2cb, 0x7672af, 2.05));
  const key = new THREE.DirectionalLight(0xffbf93, 2.7);
  key.position.set(-5, 8, 7);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9acaff, 2.3);
  rim.position.set(4, 2, -7);
  scene.add(rim);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uReach: { value: 0 }, uClock: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: surfFragment,
    }),
  );
  scene.add(floor);

  const player = new THREE.Group();
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1, 25),
    new THREE.MeshBasicMaterial({ color: 0x30232e, opacity: 0.36, transparent: true, depthWrite: false }),
  );
  shadow.scale.set(28, 7, 1);
  shadow.position.set(0, -2, 4);
  const cat = createCat();
  cat.object.rotation.x = 0.16;
  player.add(shadow, cat.object);
  scene.add(player);

  let width = 1;
  let height = 1;
  const deviceLimit = renderer.getContext().getParameter(renderer.getContext().MAX_RENDERBUFFER_SIZE);

  function layout() {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5, deviceLimit / Math.max(width, height)));
    renderer.setSize(width, height, false);
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.updateProjectionMatrix();
    floor.scale.set(width, height, 1);
    cat.object.scale.setScalar(Math.min(55, Math.max(35, width / 8.7)));
  }

  const resize = new ResizeObserver(layout);
  resize.observe(canvas);
  layout();

  return {
    draw(time, surf, position, gait, facing, digging) {
      floor.material.uniforms.uReach.value = surf;
      floor.material.uniforms.uClock.value = time / 1000;
      player.position.set((position - 0.5) * width, (0.5 - (digging ? 0.777 : 0.747)) * height, 15);
      player.rotation.z = digging ? Math.sin(time / 154) * 0.045 : 0;
      cat.pose(time, gait, facing);
      renderer.render(scene, camera);
    },
    destroy() {
      resize.disconnect();
      const resources = new Set();
      scene.traverse((object) => {
        if (object.geometry) resources.add(object.geometry);
        if (object.material) resources.add(object.material);
      });
      resources.forEach((resource) => resource.dispose());
      renderer.dispose();
    },
  };
}
