/** Starts a note, and returns a function that lets it go. */
export function playKey(sound: AudioBuffer, context: AudioContext): () => void {
  void context.resume();

  const source = context.createBufferSource();
  source.buffer = sound;

  // Quieter than normal, so several notes can play at once without distorting.
  const volume = context.createGain();
  volume.gain.setValueAtTime(0, context.currentTime);
  volume.gain.linearRampToValueAtTime(0.4, context.currentTime + 0.004);

  source.connect(volume).connect(context.destination);
  source.start();

  return () => {
    // Fade out quickly instead of stopping dead, which would click.
    volume.gain.setTargetAtTime(0, context.currentTime, 0.08);
    source.stop(context.currentTime + 0.6);
  };
}
