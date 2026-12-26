import type { Harmonic } from "./findHarmonics";

/**
 * Works out one sample of the copy: where the wave is at one moment in time.
 *
 * Each harmonic is a simple, smooth wave. Adding them all together, each at
 * its own strength, gives the more interesting wave of the instrument.
 */
export function mixHarmonics(harmonics: Harmonic[], time: number): number {
  let total = 0;

  for (const harmonic of harmonics) {
    // Where this harmonic's smooth wave is right now, from -1 to 1.
    const wave = Math.sin(2 * Math.PI * harmonic.frequency * time);
    total += harmonic.strength * wave;
  }

  return total;
}
