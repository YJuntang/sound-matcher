import { findHarmonics, type Harmonic } from "./findHarmonics";

/** We take one snapshot of the harmonics every 0.02 seconds. */
export const SNAPSHOT_STEP = 0.02;

/**
 * Measures the harmonics again and again through the whole note, like taking
 * photos of a sunset. Each snapshot is a list of harmonics, so the result is a
 * list of lists: Harmonic[][].
 */
export function takeSnapshots(
  samples: Float32Array,
  pitch: number,
  sampleRate: number,
): Harmonic[][] {
  const snapshots: Harmonic[][] = [];
  const duration = samples.length / sampleRate;

  for (let time = 0; time < duration; time += SNAPSHOT_STEP) {
    // A short piece of the sound around this moment.
    const slice = sliceAround(samples, time, pitch, sampleRate);
    snapshots.push(findHarmonics(slice, pitch, sampleRate));
  }

  return snapshots;
}

function sliceAround(
  samples: Float32Array,
  time: number,
  pitch: number,
  sampleRate: number,
): Float32Array {
  // At least 4 repeats, or neighbouring harmonics blur into each other.
  const length = Math.max(2048, Math.ceil((4 * sampleRate) / pitch));
  const latestStart = Math.max(0, samples.length - length);
  const wantedStart = Math.round(time * sampleRate - length / 2);
  const start = Math.min(Math.max(0, wantedStart), latestStart);
  return samples.subarray(start, start + length);
}
