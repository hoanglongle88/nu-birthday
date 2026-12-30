// Compare centers so timing tolerance scales with the board width.
export function isAligned(moving, target, tolerance = 0.46) {
  const movingCenter = (moving.left + moving.right) / 2;
  const targetCenter = (target.left + target.right) / 2;
  return Math.abs(movingCenter - targetCenter) <= (target.right - target.left) * tolerance;
}

export function canHangPhoto(x, y, bounds) {
  return x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom;
}
