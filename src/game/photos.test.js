import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupPhotosByMonth } from './photos.js';

test('photos are grouped by month and sorted by numeric filename order', () => {
  const result = groupPhotosByMonth({
    '../assets/months/01/10.jpg': '/ten',
    '../assets/months/12/01.png': '/december',
    '../assets/months/01/2.JPEG': '/two',
    '../assets/months/01/1.webp': '/one',
    '../assets/months/13/1.png': '/invalid-month',
    '../assets/months/01/readme.txt': '/not-a-photo',
    '../assets/months/01/nested/1.png': '/nested',
  });

  assert.deepEqual(result.get(1).map(({ url }) => url), ['/one', '/two', '/ten']);
  assert.deepEqual(result.get(12).map(({ url }) => url), ['/december']);
  assert.equal(result.size, 2);
});
