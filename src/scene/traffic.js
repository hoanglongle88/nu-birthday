import { Group } from 'three';

const strideLength = 1.0;
const stanceFraction = 0.62;
const pawHeight = 0.075;
const hipHeight = 0.36;

export function makeTrafficRig(mesh, batch, kind) {
  const group = new Group();
  const piece = (name, x, y, z, build) => {
    const part = batch(`traffic:${kind}:${name}`, () => {
      const source = new Group();
      build((...args) => mesh(source, ...args));
      return source;
    });
    part.position.set(x, y, z);
    group.add(part);
    return part;
  };

  if (kind === 'shiba') {
    const body = piece('body', 0, 0, 0, (part) => {
      part('sphere', 'shibaCoat', 0, 0.44, -0.09, 0.34, 0.30, 0.56);
      part('sphere', 'shibaWhite', 0, 0.37, 0.22, 0.27, 0.22, 0.34);
      part('sphere', 'shibaCoat', 0, 0.71, 0.36, 0.34, 0.32, 0.30);
      part('sphere', 'shibaWhite', 0, 0.59, 0.56, 0.27, 0.16, 0.22);
      part('sphere', 'asphalt', 0, 0.65, 0.75, 0.082, 0.053, 0.047);
      for (const side of [-1, 1]) {
        part('ear', 'shibaCoat', side * 0.20, 0.98, 0.31, 0.18, 0.32, 0.17).rotation.z = side * -0.16;
        part('ear', 'rose', side * 0.20, 0.98, 0.39, 0.095, 0.21, 0.05).rotation.z = side * -0.16;
        part('sphere', 'asphalt', side * 0.14, 0.75, 0.61, 0.046, 0.045, 0.025);
        part('sphere', 'shibaWhite', side * 0.15, 0.76, 0.63, 0.012, 0.012, 0.009);
      }
      part('box', 'sea', 0, 0.47, 0.43, 0.46, 0.065, 0.23);
      part('sphere', 'bronze', 0, 0.42, 0.57, 0.065, 0.065, 0.025);
      part('curl', 'shibaCoat', 0.05, 0.69, -0.43, 1, 1, 1).rotation.y = Math.PI / 2;
    });

    const legs = [-1, 1].flatMap((side) => [-0.38, 0.29].map((z) => ({
      z,
      offset: side * z > 0 ? 0.5 : 0,
      leg: piece('leg', side * 0.22, hipHeight, z, (part) => part('sphere', 'shibaCoat', 0, 0, 0, 0.098, 0.5, 0.092)),
      paw: piece('paw', side * 0.22, pawHeight, z, (part) => part('sphere', 'shibaWhite', 0, 0, 0, 0.105, pawHeight, 0.13)),
    })));

    return {
      group,
      pose(travel, reduced) {
        const cycle = reduced ? 0 : travel / strideLength;
        const bob = reduced ? 0 : 0.019 * (1 - Math.cos(cycle * Math.PI * 4)) / 2;
        body.position.y = bob;
        body.rotation.x = reduced ? 0 : Math.sin(cycle * Math.PI * 2) * 0.035;
        for (const { leg, paw, z, offset } of legs) {
          const step = cycle + offset - Math.floor(cycle + offset);
          // The paw moves backwards at ground speed during stance and lifts on the return.
          const swing = Math.max(0, (step - stanceFraction) / (1 - stanceFraction));
          const reach = strideLength * stanceFraction / 2;
          const shift = reduced ? 0 : step < stanceFraction
            ? reach - step * strideLength
            : -reach * Math.cos(swing * Math.PI);
          const lift = reduced ? 0 : Math.sin(swing * Math.PI) * 0.115;
          paw.position.set(paw.position.x, pawHeight + lift, z + shift);
          const rise = hipHeight + bob - paw.position.y;
          leg.position.set(leg.position.x, paw.position.y + rise / 2, z + shift / 2);
          leg.rotation.x = Math.atan2(-shift, rise);
          leg.scale.y = Math.hypot(shift, rise) + 0.07;
        }
      },
    };
  }

  const isCar = kind === 'car';
  const body = piece('body', 0, 0, 0, (part) => {
    if (isCar) {
      part('rounded', 'carPaint', 0, 0.42, 0, 1.38, 0.58, 2.15);
      part('rounded', 'carPaint', 0, 0.67, 0.68, 1.25, 0.24, 0.83);
      part('rounded', 'windows', 0, 0.83, -0.23, 1.09, 0.58, 1.16);
      part('rounded', 'carPaint', 0, 1.10, -0.27, 1.09, 0.11, 1.05);
      part('rounded', 'asphalt', 0, 0.42, 1.07, 0.60, 0.15, 0.10);
      part('rounded', 'masonry', 0, 0.25, 1.09, 1.28, 0.12, 0.12);
      for (const side of [-1, 1]) {
        part('rounded', 'headlamp', side * 0.45, 0.61, 1.07, 0.29, 0.16, 0.12);
        part('rounded', 'carPaint', side * 0.64, 0.77, 0.14, 0.20, 0.13, 0.22);
        part('box', 'carPaint', side * 0.55, 0.86, -0.26, 0.035, 0.48, 0.08);
      }
      return;
    }

    part('rounded', 'motoPaint', 0, 0.39, -0.09, 0.44, 0.27, 0.90);
    part('rounded', 'motoPaint', 0, 0.58, 0.49, 0.41, 0.49, 0.36).rotation.x = -0.20;
    part('rounded', 'headlamp', 0, 0.72, 0.68, 0.28, 0.16, 0.14);
    part('rod', 'asphalt', 0, 0.85, 0.4, 0.65, 0.51, 0.65).rotation.z = Math.PI / 2;
    part('rounded', 'asphalt', 0, 0.63, -0.28, 0.31, 0.13, 0.58);
    part('sphere', 'rider', 0, 0.93, -0.13, 0.22, 0.27, 0.22).rotation.x = 0.36;
    part('sphere', 'helmet', 0, 1.20, 0.01, 0.18, 0.18, 0.18);
    part('sphere', 'windows', 0, 1.20, 0.14, 0.16, 0.091, 0.08);
    for (const side of [-1, 1]) {
      part('sphere', 'asphalt', side * 0.15, 0.65, 0, 0.085, 0.22, 0.09).rotation.x = -0.24;
      part('sphere', 'rider', side * 0.19, 0.87, 0.19, 0.066, 0.23, 0.07).rotation.x = -0.95;
    }
  });

  const radius = isCar ? 0.25 : 0.23;
  const width = isCar ? 0.22 : 0.15;
  const offset = isCar ? [-0.63, 0.63] : [0];
  const axles = isCar ? [-0.72, 0.69] : [-0.56, 0.60];
  const wheels = offset.flatMap((x) => axles.map((z) => piece('wheel', x, radius, z, (part) => {
    part('tire', 'asphalt', 0, 0, 0, radius, width, radius).rotation.z = Math.PI / 2;
    part('tire', 'windows', 0, 0, 0, radius * 0.69, width + 0.01, radius * 0.69).rotation.z = Math.PI / 2;
    for (const spin of [0, Math.PI / 3, Math.PI * 2 / 3]) {
      part('box', 'masonry', 0, 0, 0, width + 0.018, radius * 1.25, 0.025).rotation.x = spin;
    }
  })));

  return {
    group,
    pose(travel, reduced) {
      for (const wheel of wheels) wheel.rotation.x = reduced ? 0 : travel / radius;
      const suspension = reduced ? 0 : Math.sin(travel * 6);
      body.position.y = suspension * (isCar ? 0.01 : 0.016);
      body.rotation.x = suspension * 0.012;
    },
  };
}
