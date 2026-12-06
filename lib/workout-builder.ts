export function builderGoal(available: number, requested = Infinity) {
  return Math.max(0, Math.min(10, available, requested));
}
