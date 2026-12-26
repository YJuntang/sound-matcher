/**
 * Finds the biggest number in a list of samples.
 * We use it to decide how tall to draw the wave.
 *
 * It works like looking for the tallest person in a queue: remember the
 * tallest so far, look at each person once, and update when someone is taller.
 */
export function findPeak(samples: Float32Array): number {
  // `let` is like `const`, but the value is allowed to change later.
  let biggest = 0;

  // A loop: do everything inside the { } once for each sample.
  for (const sample of samples) {
    // Samples can be negative. Math.abs drops the minus sign: -0.5 becomes 0.5.
    const size = Math.abs(sample);

    if (size > biggest) {
      biggest = size;
    }
  }

  return biggest;
}
