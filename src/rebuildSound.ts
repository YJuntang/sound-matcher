import type { Harmonic } from "./findHarmonics";
import { findPeak } from "./findPeak";
import { VOLUME_STEP, measureVolume } from "./measureVolume";
import { mixHarmonics } from "./mixHarmonics";
import { SNAPSHOT_STEP } from "./takeSnapshots";

/** Builds a copy of a sound from snapshots of its harmonics and its volume. */
export function rebuildSound(
  original: Float32Array,
  snapshots: Harmonic[][],
  sampleRate: number,
): Float32Array<ArrayBuffer> {
  const copy = new Float32Array(original.length);
  if (snapshots.length === 0) return copy;

  // 1. Mix the harmonics, sliding smoothly from each snapshot to the next.
  for (let i = 0; i < copy.length; i++) {
    const time = i / sampleRate;
    const { index, next, between } = findPlace(time / SNAPSHOT_STEP, snapshots.length);
    copy[i] =
      mixHarmonics(snapshots[index], time) * (1 - between) +
      mixHarmonics(snapshots[next], time) * between;
  }

  // 2. Correct the volume. Snapshots blur sudden changes, such as the start of
  //    a note, and the volume readings are sharper.
  const wanted = measureVolume(original, sampleRate);
  const current = measureVolume(copy, sampleRate);
  for (let i = 0; i < copy.length; i++) {
    const time = i / sampleRate;
    const now = volumeAt(current, time);
    copy[i] *= now > 0.0001 ? volumeAt(wanted, time) / now : 0;
  }

  // 3. Match the overall loudness, because the louder of two sounds tends to
  //    seem better. Stay below 1, the loudest a sample can be.
  const copyLoudness = averageLoudness(copy);
  if (copyLoudness === 0) return copy;
  const match = averageLoudness(original) / copyLoudness;
  const limit = 0.99 / findPeak(copy);
  const gain = Math.min(match, limit);
  return copy.map((sample) => sample * gain);
}

/** Finds the two readings a position falls between, and how far along it is. */
function findPlace(position: number, count: number) {
  const index = Math.min(Math.floor(position), count - 1);
  const next = Math.min(index + 1, count - 1);
  return { index, next, between: position - Math.floor(position) };
}

/** The volume at any moment, sliding smoothly from one reading to the next. */
function volumeAt(volumes: number[], time: number): number {
  // Each reading belongs to the middle of its slice.
  const position = Math.max(0, time / VOLUME_STEP - 0.5);
  const { index, next, between } = findPlace(position, volumes.length);
  return volumes[index] * (1 - between) + volumes[next] * between;
}

function averageLoudness(samples: Float32Array): number {
  let total = 0;
  for (const sample of samples) total += sample ** 2;
  return Math.sqrt(total / samples.length);
}
