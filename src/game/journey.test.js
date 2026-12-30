import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextPhoto, stops } from './journey.js';

test('playlist advances and loops with a safe empty state', () => {
  assert.equal(nextPhoto(0, 3), 1);
  assert.equal(nextPhoto(2, 3), 0);
  assert.equal(nextPhoto(0, 0), 0);
});

test('every month carries a short note for the review screen', () => {
  assert.equal(stops.length, 12);
  assert(stops.every(({ note }) => typeof note === 'string' && note.length > 10));
});

test('the year contains twelve sequential months and keeps the original photo keys', () => {
  assert.deepEqual(stops.map(({ month }) => month), Array.from({ length: 12 }, (_, index) => index + 1));
  assert.equal(new Set(stops.map(({ id }) => id)).size, 12);
  assert.deepEqual([0, 3, 6, 9, 11].map((index) => stops[index].id), [
    'start', 'dates', 'trips', 'little', 'birthday',
  ]);
});
