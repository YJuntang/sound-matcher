let current: AudioBufferSourceNode | undefined;

/** Plays a sound from the start, stopping the previous one first. */
export async function playSound(
  sound: AudioBuffer,
  context: AudioContext,
): Promise<void> {
  // Browsers keep audio paused until the user clicks something.
  await context.resume();

  current?.stop();

  // A source node can only play once, so we make a new one each time.
  current = context.createBufferSource();
  current.buffer = sound;
  current.connect(context.destination);
  current.start();
}
