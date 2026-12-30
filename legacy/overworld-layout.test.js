import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialGame, gameReducer } from './game.js';
import { positionOnMap, stepAlongTrail, verticalStops } from './overworld-layout.js';

test('the phone trail places all twelve stops from bottom to top', () => {
  assert.equal(verticalStops.length, 12);
  assert(verticalStops.every((stop, index) =>
    stop.x > 0 && stop.x < 100 && stop.y > 2 && stop.y < 98 &&
    (index === 0 || stop.y < verticalStops[index - 1].y)));
  assert.deepEqual(positionOnMap(11, true), verticalStops[11]);
  const midway = positionOnMap(4.5, true);
  assert(midway.y < verticalStops[4].y && midway.y > verticalStops[5].y);
});

test('walking clamps to the open trail and enters only its next stage', () => {
  assert.equal(stepAlongTrail(0.02, -1, 40, 4), 0);
  assert.equal(stepAlongTrail(3.99, 1, 40, 4), 4);
  const map = gameReducer(initialGame(4), { type: 'start' });
  assert.equal(gameReducer(map, { type: 'walk', index: 5 }), map);
  assert.deepEqual(gameReducer(map, { type: 'walk', index: 4 }), { phase: 'challenge', selected: 4, unlocked: 4 });
});
