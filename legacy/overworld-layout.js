import { routePoint, stops } from './journey.js';

const verticalX = [54, 34, 56, 72, 51, 35, 58, 69, 51, 32, 49, 66];

export const verticalStops = stops.map((stop, index) => ({
  ...stop,
  x: verticalX[index],
  y: 91.5 - index * 7.6 - (index >= 5 ? 1.7 : 0) - (index >= 7 ? 1.7 : 0),
}));

export const chapters = [
  { name: 'Đà Nẵng', detail: 'Tháng 1–5', bottom: 1.4, theme: 'coast' },
  { name: 'Hải Vân · Lăng Cô', detail: 'Tháng 6–7', bottom: 40.9, theme: 'pass' },
  { name: 'Huế', detail: 'Tháng 8–12', bottom: 57.9, theme: 'citadel' },
];

export function positionOnMap(position, compact) {
  const trail = compact ? verticalStops : stops;
  const index = Math.floor(position);
  if (index === position) return trail[index];
  return routePoint(trail[index], trail[index + 1], position - index, compact);
}

export function stepAlongTrail(position, direction, delta, maximum) {
  return Math.max(0, Math.min(maximum, position + direction * delta * 0.0016));
}
