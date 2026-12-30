import { stops } from './journey.js';

export const laneWidth = 1.76;
const jumpDuration = 0.82;
const slideDuration = 0.79;
const routeSize = stops.length;

const patterns = [
  [[0, 'log'], [-1, 'rock'], [1, 'arch']],
  [[1, 'rock'], [0, 'arch'], [-1, 'log']],
  [[-1, 'log'], [1, 'arch'], [0, 'rock']],
  [[0, 'arch'], [1, 'rock'], [-1, 'arch']],
];
const trialOrder = ['jump', 'slide', 'dodge'];
const itemKinds = ['shell', 'ticket', 'lantern'];
const lanes = [-1, 0, 1];
const hazardFor = { jump: 'log', slide: 'arch' };
const photoSpacing = 18;
const oncoming = {
  shiba: { speed: 0.33, front: 0.79, rear: 0.68 },
  car: { speed: 0.78, front: 1.16, rear: 1.08 },
  moto: { speed: 0.98, front: 0.85, rear: 0.85 },
};

export function isOncomingHazard(kind) {
  return Object.hasOwn(oncoming, kind);
}

export function hazardZ(kind, playerDistance, encounterDistance) {
  const traffic = oncoming[kind];
  const delta = playerDistance - encounterDistance;
  return traffic ? delta * (1 + traffic.speed) - traffic.front : delta;
}

export function makeRunnerLevels(photosByMonth = new Map()) {
  return stops.map((stop, stage) => {
    const region = stage < 5 ? 'coast' : stage < 7 ? 'pass' : 'hue';
    const photos = photosByMonth.get(stop.month) ?? [];
    const pattern = patterns[stage % patterns.length];
    const order = trialOrder.map((_, index) => trialOrder[(stage + index) % trialOrder.length]);
    if (stage >= 6) order.push('dodge');
    const core = order.flatMap((trialKind, index) => {
      const [lane, kind] = pattern[index % pattern.length];
      const targetLane = lanes[(stage * 2 + index + 1) % lanes.length];
      const sideHazards = trialKind === 'dodge'
        ? (index === 3 ? ['shiba', 'moto'] : ['car', 'moto'])
        : (stage >= 4 ? ['rock', index % 2 ? 'shiba' : 'moto'] : ['rock', 'rock']);
      if ((stage + index) % 2) sideHazards.reverse();
      const trial = {
        id: `${stop.month}-${index + 1}`, number: index + 1, kind: trialKind, lane: targetLane,
        warning: index === 3 ? 'Shiba và xe máy' : trialKind === 'dodge' ? 'Xe ngược chiều' : null,
      };
      const blocked = lanes.filter((current) => current !== targetLane)
        .map((current, side) => ({ lane: current, kind: sideHazards[side] }));
      const targetHazard = hazardFor[trialKind];
      const approach = index === 0 ? 'shiba' : index === 3 ? 'car' : stage >= 4 && index === 1 ? 'moto' : kind;
      return [
        { objects: [{ lane, kind: approach }] },
        {
          trial,
          objects: targetHazard ? [...blocked, { lane: targetLane, kind: targetHazard }] : blocked,
        },
      ];
    });

    // Spread photos between the obstacle sets and leave enough time to change lanes.
    const slots = [];
    for (let gap = 0, used = 0; gap <= core.length; gap += 1) {
      const target = Math.ceil((gap + 1) * photos.length / (core.length + 1));
      while (used < target) {
        const photo = photos[used];
        const id = `${stop.month}/${photo.name ?? photo.url}`;
        const lane = lanes[(stage + used * 2 + 1) % lanes.length];
        slots.push({ pickup: { id, lane, kind: itemKinds[(stage + used) % itemKinds.length], photo } });
        used += 1;
      }
      if (core[gap]) slots.push(core[gap]);
    }

    let distance = 0;
    let previousObstacle;
    const loot = [];
    const trials = [];
    const trialSpacing = stage < 4 ? 17 : stage < 8 ? 15 : 13.8;
    const track = slots.map((slot) => {
      // Each photo adds its own stretch without using space reserved for obstacles.
      if (slot.pickup) {
        distance += photoSpacing;
        const item = { ...slot.pickup, distance };
        loot.push(item);
        return { distance, objects: [item] };
      }
      distance += !previousObstacle ? 14 : slot.trial || previousObstacle.trial ? trialSpacing : 11.6;
      previousObstacle = slot;
      const trial = slot.trial ? { ...slot.trial, distance } : undefined;
      if (trial) trials.push(trial);
      return { distance, trial, objects: slot.objects };
    });

    return { ...stop, region, length: distance + 14, loot, trials, track };
  });
}

export const runnerLevels = makeRunnerLevels();

export function upcomingTrial(run, course) {
  if (run.phase !== 'running') return null;
  const notice = run.stage < 4 ? 20 : run.stage < 8 ? 18 : 17;
  return course[run.stage].trials.find(({ distance, kind }) =>
    distance > run.distance && distance - run.distance <= notice + (kind === 'dodge' ? 4 : 0)) ?? null;
}

function cleanProgress(saved, preview, course) {
  if (preview) return { checkpoint: 0, collected: [] };
  const checkpoint = Number.isInteger(saved?.checkpoint) ? Math.max(0, Math.min(routeSize, saved.checkpoint)) : 0;
  const source = Array.isArray(saved?.collected) ? saved.collected : [];
  const ids = new Set(course.flatMap(({ loot }) => loot.map(({ id }) => id)));
  const collected = [...new Set(source.filter((id) => ids.has(id)))];
  return { checkpoint, collected };
}

function resetLeg(state, stage, phase) {
  return {
    ...state, stage, phase, lastPhase: null, distance: 0, lane: 0, x: 0,
    jump: 0, slide: 0, shield: 0, lives: 3, nextRow: 0, trialsWon: 0, transition: phase === 'checkpoint' ? 1.15 : 0,
  };
}

export function initialRun(saved, preview = false, course = runnerLevels) {
  const progress = cleanProgress(saved, preview, course);
  const reviewStage = saved?.reviewStage;
  if (!preview && Number.isInteger(reviewStage) && reviewStage >= 0
    && reviewStage < progress.checkpoint && reviewStage < course.length) {
    const run = resetLeg({ ...progress, preview, latest: null }, reviewStage, 'review');
    return { ...run, distance: course[reviewStage].length };
  }
  const stage = Math.min(routeSize - 1, progress.checkpoint);
  return resetLeg({ ...progress, preview, latest: null }, stage, progress.checkpoint === routeSize ? 'finished' : 'ready');
}

export function runnerAction(state, action, index = state.stage, course = runnerLevels) {
  if (state.phase === 'review') {
    if (action !== 'continue') return state;
    if (state.preview || state.stage === course.length - 1) return { ...state, phase: 'finished' };
    return { ...state, phase: 'crossing', transition: 0.46 };
  }
  if (action === 'start') {
    if (state.phase === 'running' || state.phase === 'checkpoint' || state.phase === 'crossing') return state;
    const limit = state.preview ? 0 : Math.min(state.checkpoint, routeSize - 1);
    if (!Number.isInteger(index) || index < 0 || index > limit) return state;
    return resetLeg({ ...state, latest: null }, index, 'running');
  }
  if (action === 'pause' && (state.phase === 'running' || state.phase === 'checkpoint' || state.phase === 'crossing')) {
    return { ...state, phase: 'paused', lastPhase: state.phase };
  }
  if (action === 'resume' && state.phase === 'paused') return { ...state, phase: state.lastPhase, lastPhase: null };
  if (state.phase !== 'running') return state;

  if (action === 'left' || action === 'right') {
    const lane = Math.max(-1, Math.min(1, state.lane + (action === 'left' ? -1 : 1)));
    return { ...state, lane };
  }
  if (action === 'jump' && state.jump === 0 && state.slide === 0) return { ...state, jump: jumpDuration };
  if (action === 'slide' && state.jump === 0 && state.slide === 0) return { ...state, slide: slideDuration };
  return state;
}

export function jumpHeight(run) {
  return run.jump > 0 ? 1.5 * Math.sin(Math.PI * run.jump / jumpDuration) : 0;
}

function clears(run, obstacle) {
  if (obstacle.kind === 'log') return jumpHeight(run) > 0.48;
  if (obstacle.kind === 'arch') return run.slide > 0;
  return false;
}

function takeHit(run) {
  if (run.shield > 0) return;
  run.lives -= 1;
  run.shield = 0.95;
  if (run.lives === 0) run.phase = 'failed';
}

export function advanceRunner(state, seconds, course = runnerLevels) {
  if (!['running', 'crossing', 'checkpoint'].includes(state.phase)) return state;
  const time = Math.max(0, Math.min(seconds, 0.047));
  if (state.phase === 'crossing') {
    const transition = Math.max(0, state.transition - time);
    if (transition === 0) return resetLeg(state, state.stage + 1, 'checkpoint');
    return { ...state, transition };
  }
  if (state.phase === 'checkpoint') {
    const transition = Math.max(0, state.transition - time);
    return { ...state, transition, phase: transition === 0 ? 'running' : 'checkpoint' };
  }

  const chapter = course[state.stage];
  const pace = 9.2 + 0.17 * state.stage + 2.2 * state.distance / chapter.length;
  const next = {
    ...state,
    distance: Math.min(chapter.length, state.distance + pace * time * (state.shield > 0.55 ? 0.69 : 1)),
    x: state.x + (state.lane * laneWidth - state.x) * Math.min(1, time * 14),
    jump: Math.max(0, state.jump - time),
    slide: Math.max(0, state.slide - time),
    shield: Math.max(0, state.shield - time),
  };
  const lane = Math.round(next.x / laneWidth);

  while (next.nextRow < chapter.track.length && chapter.track[next.nextRow].distance <= next.distance) {
    const row = chapter.track[next.nextRow++];
    const hit = row.objects.find((item) => item.lane === lane);
    if (hit?.id !== undefined) {
      if (!next.collected.includes(hit.id)) {
        next.collected = [...next.collected, hit.id];
        next.latest = hit.id;
      }
      continue;
    }
    const safe = !hit || clears(next, hit);
    if (row.trial && safe) next.trialsWon += 1;
    if (!safe) takeHit(next);
    if (next.phase === 'failed') return next;
  }

  // Changing lanes as a vehicle goes by can still hit its rear.
  const passed = chapter.track[next.nextRow - 1];
  const passing = passed?.objects.find((item) => item.lane === lane && oncoming[item.kind]);
  if (passing && hazardZ(passing.kind, next.distance, passed.distance) < oncoming[passing.kind].rear) {
    takeHit(next);
    if (next.phase === 'failed') return next;
  }

  if (next.distance < chapter.length) return next;
  const checkpoint = state.preview ? next.checkpoint : Math.max(next.checkpoint, state.stage + 1);
  return { ...next, checkpoint, phase: 'review' };
}
