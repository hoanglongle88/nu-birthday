import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceRunner, hazardZ, initialRun, isOncomingHazard, jumpHeight, laneWidth,
  makeRunnerLevels, runnerAction, runnerLevels, upcomingTrial,
} from './runner.js';

function stepFor(run, seconds, course) {
  for (let elapsed = 0; elapsed < seconds; elapsed += 0.01) run = advanceRunner(run, 0.01, course);
  return run;
}

function courseWith(kind, lane = 0) {
  return [{ length: 12, track: [{ distance: 3.8, objects: [{ lane, kind }] }] }];
}

const photoCounts = [4, 0, 2, 3, 1, 8, 0, 1, 0, 7, 0, 5];
const photos = new Map(photoCounts.map((count, index) => [index + 1,
  Array.from({ length: count }, (_, photo) => ({ name: `${photo}.jpg`, url: `/${index + 1}/${photo}.jpg` })),
]));
const course = makeRunnerLevels(photos);

test('the twelve levels use one collectible per photo, including empty and larger months', () => {
  assert.equal(course.length, 12);
  assert.deepEqual(course.map(({ loot }) => loot.length), photoCounts);
  const loot = course.flatMap((chapter) => chapter.loot);
  assert.equal(new Set(loot.map(({ id }) => id)).size, 31);
  for (const chapter of course) {
    assert.deepEqual(chapter.loot.map(({ photo }) => photo), photos.get(chapter.month));
    assert.equal(chapter.trials.length, chapter.month <= 6 ? 3 : 4);
    assert(chapter.track.every(({ distance }, index, track) =>
      distance > 0 && distance < chapter.length && (index === 0 || track[index - 1].distance < distance)));
    assert.equal(chapter.track.flatMap(({ objects }) => objects).filter(({ id }) => id !== undefined).length, chapter.loot.length);
  }
  assert(runnerLevels.every(({ loot }) => loot.length === 0));
});

test('each photo extends only its own stage by 18 meters and moves the finish line', () => {
  for (const month of [1, 5, 12]) {
    const base = runnerLevels[month - 1];
    for (const count of [1, 14, 100]) {
      const album = Array.from({ length: count }, (_, index) => ({ name: `${index}.jpg`, url: `/${index}.jpg` }));
      const route = makeRunnerLevels(new Map([[month, album]]));
      const chapter = route[month - 1];
      assert(Math.abs(chapter.length - (base.length + count * 18)) < 1e-8);
      assert.equal(chapter.loot.length, count);
      assert.equal(chapter.trials.length, base.trials.length);
      assert(route.every(({ length }, index) => index === month - 1 || length === runnerLevels[index].length));

      const start = runnerAction(initialRun({ checkpoint: month - 1 }, false, route), 'start');
      const atOldFinish = { ...start, distance: base.length, nextRow: chapter.track.length };
      assert.equal(advanceRunner(atOldFinish, 0.01, route).phase, 'running');
      const atNewFinish = { ...atOldFinish, distance: chapter.length - 0.01 };
      const end = advanceRunner(atNewFinish, 0.01, route);
      assert.equal(end.distance, chapter.length);
      assert.equal(end.phase, 'review');
      assert.equal(runnerAction(end, 'continue', undefined, route).phase, month === 12 ? 'finished' : 'crossing');
    }
  }
});

test('runner starts, changes lanes and clamps to the outside lane', () => {
  let run = runnerAction(initialRun(), 'start');
  for (let index = 0; index < 4; index += 1) run = runnerAction(run, 'left');
  assert.equal(run.lane, -1);
  assert(stepFor(run, 0.6).x < -laneWidth + 0.005);
});

test('jump clears driftwood, slide clears an arch, and hitting it costs a heart', () => {
  const start = runnerAction(initialRun(), 'start');
  const log = courseWith('log');
  const arch = courseWith('arch');
  const inAir = stepFor(runnerAction(start, 'jump'), 0.38, log);
  assert(jumpHeight(inAir) > 0.48);
  assert.equal(stepFor(inAir, 0.2, log).lives, 3);
  assert.equal(stepFor(runnerAction(start, 'slide'), 0.59, arch).lives, 3);
  assert.equal(stepFor(start, 0.59, arch).lives, 2);
});

test('all twelve stages can be cleared with every image and all oncoming challenges', () => {
  let run = runnerAction(initialRun(null, false, course), 'start');
  const stages = new Set();
  const reviews = new Set();
  let trialsCleared = 0;
  for (let frame = 0; frame < 24000 && run.phase !== 'finished'; frame += 1) {
    assert.notEqual(run.phase, 'failed');
    stages.add(run.stage);
    const row = course[run.stage].track[run.nextRow];
    const pastRow = course[run.stage].track[run.nextRow - 1];
    if (row && run.phase === 'running') {
      const pickup = row.objects.find(({ id }) => id !== undefined);
      const safe = row.trial?.lane ?? pickup?.lane
        ?? [-1, 0, 1].find((lane) => !row.objects.some((object) => object.lane === lane));
      const trafficStillPassing = pastRow && run.distance - pastRow.distance < 2
        && pastRow.objects.some(({ kind }) => isOncomingHazard(kind));
      if (!trafficStillPassing && safe < run.lane) run = runnerAction(run, 'left');
      if (!trafficStillPassing && safe > run.lane) run = runnerAction(run, 'right');
      if (row.trial && row.distance - run.distance < 4.1) run = runnerAction(run, row.trial.kind);
    }
    const previous = run;
    run = advanceRunner(run, 1 / 60, course);
    if (run.trialsWon > previous.trialsWon) trialsCleared += 1;
    if (run.phase === 'review') {
      reviews.add(run.stage);
      run = runnerAction(run, 'continue', undefined, course);
    }
  }
  assert.equal(stages.size, 12);
  assert.equal(reviews.size, 12);
  assert.equal(run.phase, 'finished');
  assert.equal(run.checkpoint, 12);
  assert.equal(run.lives, 3);
  assert.equal(trialsCleared, 42);
  assert.deepEqual(run.collected, course.flatMap(({ loot }) => loot.map(({ id }) => id)));
});

test('each stage includes oncoming traffic, a dog and one viable lane per challenge', () => {
  for (const chapter of runnerLevels) {
    const hazards = chapter.track.flatMap(({ objects }) => objects);
    assert.deepEqual(new Set(hazards.filter(({ kind }) => isOncomingHazard(kind)).map(({ kind }) => kind)),
      new Set(['shiba', 'car', 'moto']));
    for (const { trial, objects } of chapter.track.filter((row) => row.trial)) {
      assert.equal(new Set(objects.map(({ lane }) => lane)).size, trial.kind === 'dodge' ? 2 : 3);
      const openLane = objects.find(({ lane }) => lane === trial.lane);
      assert.equal(openLane?.kind, { jump: 'log', slide: 'arch' }[trial.kind]);
    }
  }
});

test('moving hazards approach faster than scenery, and timing uses the visible front', () => {
  const encounter = 10;
  for (const kind of ['shiba', 'car', 'moto']) {
    const atContact = hazardZ(kind, 10, encounter);
    assert(atContact < 0);
    assert(atContact - hazardZ(kind, 9, encounter) > 1);
    assert.equal(Math.round(hazardZ('rock', 9, encounter)), -1);
  }
  assert(hazardZ('moto', 10, encounter) - hazardZ('moto', 9, encounter)
    > hazardZ('car', 10, encounter) - hazardZ('car', 9, encounter));
});

test('jumping into traffic costs one heart, and entering its lane as it passes also counts', () => {
  const start = runnerAction(initialRun(), 'start');
  const car = courseWith('car');
  const airHit = stepFor(runnerAction(start, 'jump'), 0.6, car);
  assert.equal(airHit.lives, 2);
  const safeStart = { ...start, x: laneWidth, lane: 1 };
  const besideCar = stepFor(safeStart, 0.42, car);
  assert.equal(besideCar.nextRow, 1);
  assert.equal(besideCar.lives, 3);
  assert.equal(stepFor(runnerAction(besideCar, 'left'), 0.23, car).lives, 2);
  assert.equal(stepFor(runnerAction(stepFor(besideCar, 0.24, car), 'left'), 0.23, car).lives, 3);
});

test('a challenge displays its only safe lane and timing, then subtracts a heart for a mistake', () => {
  const chapter = course[0];
  const trial = chapter.trials[0];
  const start = runnerAction(initialRun(null, false, course), 'start');
  const prepare = {
    ...start, distance: trial.distance - 4,
    nextRow: chapter.track.findIndex(({ distance }) => distance === trial.distance),
    lane: trial.lane, x: trial.lane * laneWidth,
  };
  assert.equal(upcomingTrial(start, course), null);
  assert.equal(upcomingTrial(prepare, course), trial);
  assert.equal(stepFor(prepare, 0.6, course).lives, 2);
  const pass = stepFor(runnerAction(prepare, trial.kind), 0.6, course);
  assert.equal(pass.lives, 3);
  assert.equal(pass.trialsWon, 1);
  assert.equal(upcomingTrial(pass, course), null);
});

test('missing a pickup is allowed, and replaying a pickup cannot count it twice', () => {
  const course = [{ length: 5, track: [{ distance: 2.8, objects: [{ id: 1, lane: 1, kind: 'shell' }] }] }];
  const start = runnerAction(initialRun(), 'start');
  const missed = stepFor(start, 0.6, course);
  assert.equal(missed.phase, 'review');
  assert.deepEqual(missed.collected, []);
  const collected = stepFor(runnerAction(start, 'right'), 0.6, course);
  assert.deepEqual(collected.collected, [1]);
  const finished = runnerAction(collected, 'continue', undefined, course);
  const replay = stepFor(runnerAction(runnerAction(finished, 'start', 0), 'right'), 0.6, course);
  assert.deepEqual(replay.collected, [1]);
});

test('retry keeps checkpoint items, storage is sanitized and preview ends on stage one', () => {
  const start = { ...runnerAction(initialRun({ checkpoint: 2, collected: ['1/0.jpg', '1/0.jpg', '3/removed.jpg', 1] }, false, course), 'start'), lives: 1 };
  const rock = courseWith('rock')[0];
  const failed = stepFor(start, 0.6, [rock, rock, rock]);
  assert.equal(failed.phase, 'failed');
  const retry = runnerAction(failed, 'start');
  assert.equal(retry.stage, 2);
  assert.equal(retry.distance, 0);
  assert.deepEqual(retry.collected, ['1/0.jpg']);
  assert.equal(retry.lives, 3);
  const preview = runnerAction(initialRun({ checkpoint: 12, collected: [2] }, true), 'start');
  const end = stepFor(preview, 0.6, [{ length: 5, track: [] }, { length: 5, track: [] }]);
  assert.equal(end.phase, 'review');
  assert.equal(runnerAction(end, 'continue').phase, 'finished');
  assert.equal(end.stage, 0);
  assert.deepEqual(end.collected, []);
});

test('a completed stage waits for confirmation, then crosses and swaps scenery', () => {
  const start = { ...runnerAction(initialRun(), 'start'), distance: runnerLevels[0].length - 0.01, nextRow: runnerLevels[0].track.length };
  const review = advanceRunner(start, 0.03);
  assert.equal(review.phase, 'review');
  assert.equal(review.stage, 0);
  assert.equal(review.checkpoint, 1);
  assert.equal(stepFor(review, 3), review);
  assert.equal(runnerAction(review, 'start', 1), review);
  const crossing = runnerAction(review, 'continue');
  assert.equal(crossing.phase, 'crossing');
  assert.equal(crossing.stage, 0);
  assert.equal(crossing.checkpoint, 1);
  const chapterTwo = stepFor(crossing, 0.5);
  assert.equal(chapterTwo.phase, 'checkpoint');
  assert.equal(chapterTwo.stage, 1);
  assert.equal(chapterTwo.distance, 0);
});

test('saved reviews reopen at the correct finish line, including the final month', () => {
  const saved = { checkpoint: 12, reviewStage: 11, collected: ['12/0.jpg'] };
  const review = initialRun(saved, false, course);
  assert.equal(review.phase, 'review');
  assert.equal(review.stage, 11);
  assert.equal(review.distance, course[11].length);
  assert.deepEqual(review.collected, ['12/0.jpg']);
  assert.equal(runnerAction(review, 'continue', undefined, course).phase, 'finished');
  assert.equal(initialRun({ ...saved, checkpoint: 2 }, false, course).phase, 'ready');
  assert.equal(initialRun(saved, true, course).phase, 'ready');
});
