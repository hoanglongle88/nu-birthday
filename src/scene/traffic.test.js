import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { makeTrafficRig } from './traffic.js';

function rigFor(kind) {
  return makeTrafficRig(() => new Group(), (key, build) => {
    const group = build();
    group.name = key.split(':').at(-1);
    return group;
  }, kind);
}

test('Shiba plants a paw during stance, then lifts it while the other pair steps', () => {
  const { group, pose } = rigFor('shiba');
  const paws = group.children.filter(({ name }) => name === 'paw');
  const [opposite, paw] = paws;
  pose(0, false);
  const stanceZ = paw.position.z;
  const ground = paw.position.y;
  pose(0.1, false);
  assert(Math.abs(paw.position.z + 0.1 - stanceZ) < 1e-9);
  assert.equal(paw.position.y, ground);
  pose(0.8, false);
  assert(paw.position.y > ground);
  assert.equal(opposite.position.y, ground);
  pose(0.8, true);
  assert(paws.every(({ position }) => position.y === ground));
});

test('vehicle wheels roll by ground distance and keep their contact height', () => {
  for (const [kind, radius, count] of [['car', 0.25, 4], ['moto', 0.23, 2]]) {
    const { group, pose } = rigFor(kind);
    const wheels = group.children.filter(({ name }) => name === 'wheel');
    assert.equal(wheels.length, count);
    pose(0.5, false);
    assert(wheels.every((wheel) => wheel.rotation.x === 0.5 / radius && wheel.position.y === radius));
    pose(0.5, true);
    assert(wheels.every((wheel) => wheel.rotation.x === 0));
  }
});
