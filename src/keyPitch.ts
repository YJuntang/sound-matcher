/**
 * Works out the pitch of one piano key, in hertz (Hz).
 *
 *   lowest   the pitch of the first key on our keyboard
 *   step     how many keys up from there: 0 is the first key, 12 is the last
 *
 * Going up 12 keys is one octave, and one octave doubles the pitch.
 */
export function keyPitch(lowest: number, step: number): number {
  const doublings = step / 12;
  return lowest * 2 ** doublings;
}
