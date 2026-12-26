import { compareShifted } from "./compareShifted";

/**
 * Finds how many samples it takes for the wave to repeat.
 *
 * Imagine tracing the wave on see-through paper and sliding the copy along.
 * When you have slid it by exactly one repeat, the two waves line up again.
 * So we try many slides ("shifts") and remember the one that lines up best.
 */
export function findRepeat(
  samples: Float32Array,
  shortest: number,
  longest: number,
): number {
  // Infinity is bigger than every number, so the first shift always beats it.
  let smallest = Infinity;
  let bestShift = 0;

  // A counting loop: shift starts at `shortest` and goes up by 1 (that's ++)
  // each time, until it reaches `longest`.
  for (let shift = shortest; shift <= longest; shift++) {
    // How badly do the waves line up? 0 means perfectly.
    const difference = compareShifted(samples, shift);

    // A better match than any so far, so remember it.
    if (difference < smallest) {
      smallest = difference;
      bestShift = shift;
    }
  }

  return bestShift;
}
