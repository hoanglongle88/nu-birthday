import { test } from 'node:test';
import assert from 'node:assert/strict';
import { beachStops, shellNear, surfAt, walkBeach } from './beach-layout.js';

test('the beach uses one to three month photos and a fallback if January is empty', () => {
  assert.deepEqual(beachStops([], '/beach.webp'), [{ url: '/beach.webp', illustration: true, x: 0.72 }]);
  const photos = [1, 2, 3, 4].map((index) => ({ url: `/${index}.jpg` }));
  assert.deepEqual(beachStops(photos, '/beach.webp').map(({ url }) => url), ['/1.jpg', '/2.jpg', '/3.jpg']);
  assert.equal(beachStops(photos.slice(0, 1), '').length, 1);
});

test('tides allow digging at low water and pause use of timing with reduced motion', () => {
  assert.equal(surfAt(0).digging, true);
  assert.equal(surfAt(2550).digging, false);
  assert.equal(surfAt(5100).digging, true);
  assert.equal(surfAt(2550, true).digging, true);
});

test('walking is bounded, and found shells cannot be dug twice', () => {
  assert.equal(walkBeach(0.80, 1.3, 500), 0.89);
  assert.equal(walkBeach(0.20, -0.5, 500), 0.11);
  const stops = beachStops([{ url: '/one.jpg' }, { url: '/two.jpg' }], '');
  assert.equal(shellNear(stops, 0.24, []), 0);
  assert.equal(shellNear(stops, 0.24, [0]), -1);
  assert.equal(shellNear(stops, 0.74, [0]), 1);
});
