import type { Harmonic } from "./findHarmonics";
import { findPeak } from "./findPeak";
import { VOLUME_STEP } from "./measureVolume";
import { mixHarmonics } from "./mixHarmonics";

/** Long recordings would take too long to rebuild, so stop after this. */
const MAX_SECONDS = 10;

/** Builds a copy of a sound from its harmonics and its volume over time. */
export function rebuildSound(
  original: Float32Array,
  harmonics: Harmonic[],
  volumes: number[],
  sampleRate: number,
): Float32Array<ArrayBuffer> {
  const length = Math.min(original.length, sampleRate * MAX_SECONDS);
  const copy = new Float32Array(length);

  // 1. Mix the harmonics into a steady tone.
  for (let i = 0; i < length; i++) {
    copy[i] = mixHarmonics(harmonics, i / sampleRate);
  }

  // 2. Shape the tone, so it gets louder and quieter like the original.
  for (let i = 0; i < length; i++) {
    copy[i] *= volumeAt(volumes, i / sampleRate);
  }

  // 3. Match the overall loudness, because the louder of two sounds tends to
  //    seem better. Stay below 1, the loudest a sample can be.
  const copyLoudness = averageLoudness(copy);
  if (copyLoudness === 0) return copy;
  const match = averageLoudness(original.subarray(0, length)) / copyLoudness;
  const limit = 0.99 / findPeak(copy);
  const gain = Math.min(match, limit);
  return copy.map((sample) => sample * gain);
}

/** The volume at any moment, sliding smoothly from one reading to the next. */
function volumeAt(volumes: number[], time: number): number {
  // Each reading belongs to the middle of its slice.
  const position = Math.max(0, time / VOLUME_STEP - 0.5);
  const index = Math.min(Math.floor(position), volumes.length - 1);
  const next = Math.min(index + 1, volumes.length - 1);
  const between = position - Math.floor(position);
  return volumes[index] * (1 - between) + volumes[next] * between;
}

function averageLoudness(samples: Float32Array): number {
  let total = 0;
  for (const sample of samples) total += sample ** 2;
  return Math.sqrt(total / samples.length);
}
