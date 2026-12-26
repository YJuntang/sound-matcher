import { COMPARE_LENGTH, compareShifted } from "./compareShifted";
import { findRepeat } from "./findRepeat";

const LOWEST_PITCH = 50;
const HIGHEST_PITCH = 2000;

export interface Pitch {
  /** Repeats per second, in hertz (Hz). */
  frequency: number;
  /** Length of one repeat, in samples. */
  repeat: number;
}

/** Finds the pitch of a single note, or undefined if there isn't a clear one. */
export function detectPitch(
  samples: Float32Array,
  sampleRate: number,
): Pitch | undefined {
  const shortest = Math.floor(sampleRate / HIGHEST_PITCH);
  const longest = Math.ceil(sampleRate / LOWEST_PITCH);
  if (samples.length < longest * 2) return undefined;

  const section = samples.subarray(0, COMPARE_LENGTH + longest);
  const best = findRepeat(section, shortest, longest);
  if (best === 0 || compareShifted(section, best) > 0.3) return undefined;

  const first = firstGoodRepeat(section, shortest, best);
  const repeat = betweenSamples(section, first);
  return { frequency: sampleRate / repeat, repeat };
}

/**
 * A wave that lines up after 1 repeat also lines up after 2, 3 and so on, and
 * one of those can win by a hair. So take the first shift that is nearly as good.
 */
function firstGoodRepeat(
  samples: Float32Array,
  shortest: number,
  best: number,
): number {
  const goodEnough = compareShifted(samples, best) + 0.03;

  for (let shift = shortest; shift < best; shift++) {
    const here = compareShifted(samples, shift);
    const isDip =
      here <= compareShifted(samples, shift - 1) &&
      here <= compareShifted(samples, shift + 1);
    if (isDip && here <= goodEnough) return shift;
  }
  return best;
}

/**
 * The true repeat usually falls between two whole samples. Fit a curve through
 * the best shift and its neighbours, and use the lowest point of the curve.
 */
function betweenSamples(samples: Float32Array, shift: number): number {
  const before = compareShifted(samples, shift - 1);
  const here = compareShifted(samples, shift);
  const after = compareShifted(samples, shift + 1);
  const bend = before - 2 * here + after;
  return bend > 0 ? shift + (before - after) / (2 * bend) : shift;
}
