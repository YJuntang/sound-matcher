import { measureStrength } from "./measureStrength";

/**
 * An interface describes the shape of an object: which facts it holds, and
 * what type each one is. An object is a group of facts kept under one name.
 */
export interface Harmonic {
  /** 1 is the note itself, 2 is twice its pitch, and so on. */
  times: number;
  /** In hertz (Hz). */
  frequency: number;
  strength: number;
}

/** Measures the note itself and the higher notes hidden inside it. */
export function findHarmonics(
  samples: Float32Array,
  pitch: number,
  sampleRate: number,
): Harmonic[] {
  // [] is an empty list. Harmonic[] means "a list of Harmonic objects".
  const harmonics: Harmonic[] = [];

  // Count from 1 to 10.
  for (let times = 1; times <= 10; times++) {
    const frequency = pitch * times;

    const strength = measureStrength(samples, frequency, sampleRate);
    harmonics.push({ times, frequency, strength });
  }

  return harmonics;
}
