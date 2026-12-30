import * as THREE from 'three';

export function createCat() {
  const cat = new THREE.Group();
  const material = (color, roughness = 0.8) => new THREE.MeshStandardMaterial({ color, roughness });
  const fur = material(0x171420);
  const face = material(0x211b29);
  const ear = material(0x563745);
  const iris = material(0xffb827, 0.35);
  const pupil = material(0x08060d, 0.3);
  const shine = new THREE.MeshBasicMaterial({ color: 0xfff0de });
  const bib = material(0xffcf43);
  const beak = material(0xf77919);
  const cheek = material(0xffbb9e);
  const sphere = new THREE.SphereGeometry(1, 24, 16);

  function oval(parent, color, position, scale) {
    const part = new THREE.Mesh(sphere, color);
    part.position.set(...position);
    part.scale.set(...scale);
    parent.add(part);
    return part;
  }

  oval(cat, fur, [0, 0.60, -0.21], [0.52, 0.46, 0.73]);
  const head = new THREE.Group();
  head.position.set(0, 1.16, 0.30);
  cat.add(head);
  oval(head, fur, [0, 0, 0], [0.65, 0.49, 0.48]);
  oval(head, face, [0, -0.15, 0.35], [0.37, 0.22, 0.19]);

  for (const side of [-1, 1]) {
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.56, 24), fur);
    outer.position.set(side * 0.44, 0.38, -0.01);
    outer.rotation.z = -side * 0.30;
    outer.scale.z = 0.58;
    head.add(outer);
    const inner = oval(head, ear, [side * 0.45, 0.40, 0.11], [0.11, 0.17, 0.03]);
    inner.rotation.z = -side * 0.28;
    oval(head, iris, [side * 0.255, 0.005, 0.427], [0.158, 0.175, 0.054]);
    oval(head, pupil, [side * 0.248, 0.011, 0.471], [0.108, 0.134, 0.025]);
    oval(head, shine, [side * 0.248 - 0.032, 0.059, 0.493], [0.034, 0.034, 0.012]);
  }
  oval(head, pupil, [0, -0.16, 0.539], [0.075, 0.052, 0.035]);

  oval(cat, bib, [0, 0.64, 0.485], [0.38, 0.245, 0.13]);
  oval(cat, beak, [0, 0.625, 0.614], [0.091, 0.045, 0.025]);
  for (const side of [-1, 1]) {
    oval(cat, pupil, [side * 0.075, 0.69, 0.61], [0.022, 0.025, 0.015]);
    oval(cat, cheek, [side * 0.165, 0.607, 0.603], [0.052, 0.043, 0.017]);
  }

  const legs = [];
  for (const x of [-0.29, 0.29]) {
    for (const z of [-0.57, 0.22]) {
      const leg = new THREE.Group();
      leg.position.set(x, 0.48, z);
      cat.add(leg);
      oval(leg, fur, [0, -0.18, 0], [0.13, 0.25, 0.14]);
      oval(leg, face, [0, -0.36, 0.025], [0.15, 0.103, 0.18]);
      legs.push(leg);
    }
  }

  const tail = new THREE.Group();
  tail.position.set(0, 0.64, -0.77);
  cat.add(tail);
  const curve = new THREE.CatmullRomCurve3([
    [0, 0, 0], [-0.13, 0.12, -0.34], [-0.16, 0.48, -0.53], [0.01, 0.79, -0.56],
  ].map((point) => new THREE.Vector3(...point)));
  const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.095, 10, false), fur);
  tail.add(tailMesh);
  oval(tail, fur, [0.01, 0.79, -0.56], [0.094, 0.10, 0.094]);

  return {
    object: cat,
    pose(time, amount, direction) {
      const swing = time * 0.024;
      cat.rotation.y = direction * (0.4 + amount * 0.68);
      cat.position.y = Math.abs(Math.sin(swing)) * 0.15 * amount;
      head.rotation.x = Math.sin(swing) * amount * 0.07;
      tail.rotation.y = amount * Math.sin(swing * 0.65) * 0.3;
      for (const [index, leg] of legs.entries()) {
        leg.rotation.x = Math.sin(swing + (index === 0 || index === 3 ? 0 : Math.PI)) * amount * 0.7;
      }
    },
  };
}
