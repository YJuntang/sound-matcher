import type { Harmonic } from "./findHarmonics";
import { findPeak } from "./findPeak";
import { rebuildSound } from "./rebuildSound";

/** Everything needed to play a loaded sound at any pitch. */
export interface Instrument {
  original: Float32Array;
  snapshots: Harmonic[][];
  pitch: number;
  sampleRate: number;
}

/**
 * Rebuilds the sound at a new pitch by moving every harmonic up or down.
 * Unlike speeding up a recording, this keeps the note the same length.
 */
export function buildKeySound(
  instrument: Instrument,
  newPitch: number,
): Float32Array<ArrayBuffer> {
  const { original, snapshots, pitch, sampleRate } = instrument;
  const ratio = newPitch / pitch;

  const moved = snapshots.map((harmonics) =>
    harmonics
      .map((harmonic) => ({ ...harmonic, frequency: harmonic.frequency * ratio }))
      // A sound can't hold frequencies above half its sample rate.
      .filter((harmonic) => harmonic.frequency < sampleRate / 2),
  );

  const sound = rebuildSound(original, moved, sampleRate);
  return sound.slice(findStart(sound));
}

/** Skips silence at the beginning, so a key sounds as soon as it is pressed. */
function findStart(samples: Float32Array): number {
  const loudEnough = findPeak(samples) * 0.05;
  const start = samples.findIndex((sample) => Math.abs(sample) > loudEnough);
  return Math.max(0, start);
}
