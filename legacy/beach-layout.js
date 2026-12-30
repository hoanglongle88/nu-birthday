const shellLocations = { 1: [0.72], 2: [0.25, 0.75], 3: [0.18, 0.50, 0.82] };

export function beachStops(playlist, fallback) {
  const photos = playlist.length ? playlist.slice(0, 3) : [{ url: fallback, illustration: true }];
  return photos.map((photo, index) => ({ ...photo, x: shellLocations[photos.length][index] }));
}

export function surfAt(elapsed, reducedMotion = false) {
  if (reducedMotion) return { reach: 0.21, digging: true };
  const reach = (1 - Math.cos(elapsed / 5100 * Math.PI * 2)) / 2;
  return { reach, digging: reach < 0.69 };
}

export function walkBeach(position, target, elapsed) {
  const clamped = Math.max(0.11, Math.min(0.89, target));
  const offset = clamped - position;
  return position + Math.sign(offset) * Math.min(Math.abs(offset), elapsed * 0.0013);
}

export function shellNear(stops, position, found) {
  return stops.findIndex((stop, index) => !found.includes(index) && Math.abs(stop.x - position) <= 0.071);
}
