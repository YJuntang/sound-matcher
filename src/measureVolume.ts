import { findPeak } from "./findPeak";

/** One volume reading every 0.02 seconds. */
export const VOLUME_STEP = 0.02;

/** Measures the volume over time: cut the sound into slices, find each peak. */
export function measureVolume(
  samples: Float32Array,
  sampleRate: number,
): number[] {
  const sliceLength = Math.round(sampleRate * VOLUME_STEP);
  const volumes: number[] = [];

  for (let start = 0; start < samples.length; start += sliceLength) {
    volumes.push(findPeak(samples.subarray(start, start + sliceLength)));
  }
  return volumes;
}

/** Describes the volume in words: when it is loudest, and how fast it fades. */
export function describeVolume(volumes: number[]): string {
  const loudest = Math.max(...volumes);
  if (!(loudest > 0)) return "Volume: silent.";

  const loudestAt = volumes.indexOf(loudest);
  const start = `Volume: loudest at ${(loudestAt * VOLUME_STEP).toFixed(2)} seconds`;

  const halfAt = volumes.findIndex((v, i) => i > loudestAt && v < loudest / 2);
  if (halfAt === -1) return `${start}.`;
  const fade = ((halfAt - loudestAt) * VOLUME_STEP).toFixed(2);
  return `${start}, down to half ${fade} seconds later.`;
}
