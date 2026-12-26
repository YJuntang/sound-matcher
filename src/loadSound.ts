/**
 * Turns a sound file into samples: a long list of numbers that we can play
 * and measure.
 */
export async function loadSound(
  file: File,
  context: AudioContext,
): Promise<AudioBuffer> {
  const bytes = await file.arrayBuffer();
  return await context.decodeAudioData(bytes);
}
