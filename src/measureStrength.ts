/**
 * Measures how much of one frequency is in a sound.
 *
 * It compares the sound with a pure wave at that frequency. The more they move
 * together, the higher the result.
 */
export function measureStrength(
  samples: Float32Array,
  frequency: number,
  sampleRate: number,
): number {
  // A recording can't hold frequencies above half its sample rate.
  if (frequency <= 0 || frequency >= sampleRate / 2) return 0;

  let withSine = 0;
  let withCosine = 0;
  let totalFade = 0;

  for (let i = 0; i < samples.length; i++) {
    // Fade in and out, so the cut-off ends don't add frequencies of their own.
    const fade = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / samples.length);
    const angle = (2 * Math.PI * frequency * i) / sampleRate;
    withSine += samples[i] * fade * Math.sin(angle);
    withCosine += samples[i] * fade * Math.cos(angle);
    totalFade += fade;
  }

  // Using both sine and cosine means it doesn't matter where the wave starts.
  return totalFade > 0 ? (2 * Math.hypot(withSine, withCosine)) / totalFade : 0;
}
