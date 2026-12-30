import { test } from 'node:test';
import assert from 'node:assert/strict';
import { challenges, gameReducer, initialGame } from './game.js';
import { stops } from './journey.js';

test('the twelve stages each require play before recording a new memory', () => {
  let game = gameReducer(initialGame(0), { type: 'start' });
  for (const [index, stop] of stops.entries()) {
    assert.ok(challenges[stop.id]?.game);
    if (index > 0) {
      const travelling = gameReducer(game, { type: 'visit', index });
      assert.equal(travelling.phase, 'travel');
      assert.equal(gameReducer(travelling, { type: 'arrive', index: index - 1 }), travelling);
      game = gameReducer(travelling, { type: 'arrive', index });
    }
    assert.deepEqual(game, { phase: 'challenge', selected: index, unlocked: index });
    game = gameReducer(game, { type: 'collect' });
    assert.deepEqual(game, { phase: index === 11 ? 'memory' : 'map', selected: index, unlocked: index + 1 });
  }
});

test('leaving a challenge keeps it locked and allows resuming the same stage', () => {
  const first = gameReducer(initialGame(0), { type: 'start' });
  const map = gameReducer(first, { type: 'close' });
  assert.deepEqual(map, { phase: 'map', selected: 0, unlocked: 0 });
  assert.equal(gameReducer(map, { type: 'visit', index: 5 }), map);
  assert.deepEqual(gameReducer(map, { type: 'visit', index: 0 }), first);
});

test('saved progress allows reviewing memories and replaying the game', () => {
  const map = gameReducer(initialGame(12), { type: 'start' });
  assert.deepEqual(map, { phase: 'map', selected: 11, unlocked: 12 });
  assert.equal(gameReducer(map, { type: 'visit', index: 12 }), map);
  const first = gameReducer(map, { type: 'visit', index: 0 });
  assert.deepEqual(first, { phase: 'memory', selected: 0, unlocked: 12 });
  const replay = gameReducer(first, { type: 'replay' });
  assert.deepEqual(replay, { ...first, phase: 'challenge' });
  assert.equal(gameReducer(replay, { type: 'collect' }).unlocked, 12);
  assert.deepEqual(initialGame(NaN), initialGame(0));
});
