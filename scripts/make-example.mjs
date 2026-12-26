// Writes public/example-note.wav: a plucked-sounding 220 Hz note (A3).
// We know exactly what is in it, so later steps can check their answers.
import { writeFileSync } from "node:fs";

const sampleRate = 44100;
const seconds = 2;
const pitch = 220;
const harmonics = [1, 0.5, 0.35, 0.2, 0.12, 0.06];

const count = sampleRate * seconds;
const wav = Buffer.alloc(44 + count * 2);

// WAV header: mono, 16-bit.
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + count * 2, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(sampleRate, 24);
wav.writeUInt32LE(sampleRate * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(count * 2, 40);

for (let i = 0; i < count; i++) {
  const t = i / sampleRate;
  let value = 0;
  harmonics.forEach((strength, index) => {
    const n = index + 1;
    // Higher harmonics fade faster, as on a real string.
    value += strength * Math.exp(-t * (1.5 + n * 0.8)) * Math.sin(2 * Math.PI * pitch * n * t);
  });
  const fadeIn = Math.min(1, t / 0.005);
  const fadeOut = Math.min(1, (seconds - t) / 0.05);
  wav.writeInt16LE(Math.round(value * fadeIn * fadeOut * 0.4 * 32767), 44 + i * 2);
}

writeFileSync(new URL("../public/example-note.wav", import.meta.url), wav);
