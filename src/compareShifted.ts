/** How many samples we compare at each shift. */
export const COMPARE_LENGTH = 2048;

/**
 * Compares the wave with a copy of itself, shifted along by `shift` samples.
 * Returns 0 when they line up perfectly, and about 1 when they are unrelated.
 */
export function compareShifted(samples: Float32Array, shift: number): number {
  const count = Math.min(COMPARE_LENGTH, samples.length - shift);
  let difference = 0;
  let loudness = 0;

  for (let i = 0; i < count; i++) {
    const a = samples[i];
    const b = samples[i + shift];
    difference += (a - b) ** 2;
    loudness += a ** 2 + b ** 2;
  }

  // Dividing by the loudness makes quiet and loud sounds score the same.
  return loudness > 0 ? difference / loudness : 1;
}
