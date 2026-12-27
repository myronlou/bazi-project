// Prefer real instants, including the two occurrences of a repeated civil hour.
// Older responses have wall clock strings in a single zone with mixed precision.
export function instant(period, edge) {
  return period[edge + 'Ms'] ?? Date.parse(period[edge].replace(' ', 'T') + 'Z');
}

export function cycleAt(cycles, time) {
  return cycles.find(d => instant(d, 'start') <= time && time < instant(d, 'end'));
}

export function periodsOf(year) {
  if (!year.change) return [year];
  const { change, ...early } = year;
  const { start, startMs } = change.cycle;
  return [{ ...early, end: start, endMs: startMs }, { ...change, start, startMs }];
}
