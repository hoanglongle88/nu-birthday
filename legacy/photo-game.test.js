import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canHangPhoto, isAligned } from './photo-game.js';

test('timing measures the center of both pieces and tolerance scales with tile width', () => {
  const centerSlot = { left: 100, right: 200 };
  assert.equal(isAligned({ left: 102, right: 202 }, centerSlot), true);
  assert.equal(isAligned({ left: 150, right: 250 }, centerSlot), false);
  assert.equal(isAligned({ left: 150, right: 250 }, centerSlot, 0.60), true);
});

test('the photo can be dropped only inside the wire target', () => {
  const wire = { left: 20, right: 280, top: 26, bottom: 110 };
  assert.equal(canHangPhoto(140, 40, wire), true);
  assert.equal(canHangPhoto(140, 111, wire), false);
  assert.equal(canHangPhoto(15, 40, wire), false);
});
