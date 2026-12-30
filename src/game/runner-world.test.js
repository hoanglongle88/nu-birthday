import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { roadMaterials, runnerWorlds } from './runner-world.js';
import { runnerLevels } from './runner.js';

test('each of the 12 runner chapters has its own environment and landmark', () => {
  assert.equal(runnerWorlds.length, runnerLevels.length);
  assert.equal(new Set(runnerWorlds.map(({ id }) => id)).size, 12);
  assert.equal(new Set(runnerWorlds.map(({ landmark }) => landmark)).size, 12);
  assert(runnerWorlds.every(({ surface }) => Object.hasOwn(roadMaterials, surface)));
  assert.equal(runnerWorlds[2].bank, 2);
  assert.equal(runnerWorlds[5].bank, 0);
});

test('every chapter maps to a local WebP named for its location', () => {
  for (const { id, artwork } of runnerWorlds) {
    assert.equal(artwork, `locations/${id}.webp`);
    const bytes = readFileSync(new URL(`../../public/${artwork}`, import.meta.url));
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', artwork);
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', artwork);
  }
});
