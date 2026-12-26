// Connects the page to the functions that do the work.
import { detectPitch } from "./detectPitch";
import { drawWaveform } from "./drawWaveform";
import { drawZoom } from "./drawZoom";
import { findHarmonics } from "./findHarmonics";
import { findPeak } from "./findPeak";
import { createKeyboard, KEYS } from "./keyboard";
import { keyPitch } from "./keyPitch";
import { buildKeySound, type Instrument } from "./keySound";
import { loadSound } from "./loadSound";
import { describeVolume, measureVolume } from "./measureVolume";
import { playKey } from "./playKey";
import { playSound } from "./playSound";
import { rebuildSound } from "./rebuildSound";
import { showHarmonics } from "./showHarmonics";
import { takeSnapshots } from "./takeSnapshots";

// The <...> tells TypeScript which kind of element to expect.
// The ! says "this element definitely exists" (it's in index.html).
const fileInput = document.querySelector<HTMLInputElement>("#file")!;
const exampleButton = document.querySelector<HTMLButtonElement>("#example")!;
const playButton = document.querySelector<HTMLButtonElement>("#play")!;
const statusText = document.querySelector<HTMLParagraphElement>("#status")!;
const wave = document.querySelector<HTMLElement>("#wave")!;
const canvas = document.querySelector<HTMLCanvasElement>("#waveform")!;
const peakText = document.querySelector<HTMLElement>("#peak")!;
const zoom = document.querySelector<HTMLElement>("#zoom")!;
const zoomCanvas = document.querySelector<HTMLCanvasElement>("#zoomed")!;
const pitchText = document.querySelector<HTMLParagraphElement>("#pitch")!;
const harmonicsSection = document.querySelector<HTMLElement>("#harmonics")!;
const harmonicsNote = document.querySelector<HTMLElement>("#harmonics-note")!;
const harmonicsList = document.querySelector<HTMLElement>("#harmonics-list")!;
const copySection = document.querySelector<HTMLElement>("#copy")!;
const copyNote = document.querySelector<HTMLElement>("#copy-note")!;
const copyCanvas = document.querySelector<HTMLCanvasElement>("#copy-waveform")!;
const playOriginalButton = document.querySelector<HTMLButtonElement>("#play-original")!;
const playCopyButton = document.querySelector<HTMLButtonElement>("#play-copy")!;
const keyboardSection = document.querySelector<HTMLElement>("#keyboard")!;
const keyboardNote = document.querySelector<HTMLElement>("#keyboard-note")!;
const keysContainer = document.querySelector<HTMLElement>("#keys")!;

const context = new AudioContext();

// `|` means "or": there is either a sound, or nothing loaded yet.
let sound: AudioBuffer | undefined;
let copy: AudioBuffer | undefined;
let instrument: Instrument | undefined;
// Sounds already built for each key, so each one is only built once.
const keySounds = new Map<number, AudioBuffer>();

function showStatus(message: string, isError = false): void {
  statusText.textContent = message;
  statusText.classList.toggle("error", isError);
}

function showWaveform(sound: AudioBuffer): void {
  // Stereo sounds have two lists of samples. We draw the first one.
  const samples = sound.getChannelData(0);
  const peak = findPeak(samples);

  wave.hidden = false;
  const volumes = measureVolume(samples, sound.sampleRate);
  drawWaveform(canvas, samples, peak, volumes);
  peakText.textContent = `Biggest sample: ${peak.toFixed(2)}. ${describeVolume(volumes)}`;
}

/** Shows the pitch and harmonics, and returns the pitch if there is one. */
function showPitch(sound: AudioBuffer): number | undefined {
  const samples = sound.getChannelData(0);
  const { sampleRate } = sound;

  // Notes are messy right at the start, so begin just after the loudest moment.
  const peak = findPeak(samples);
  const loudest = samples.findIndex((sample) => Math.abs(sample) === peak);
  const latestStart = Math.max(0, samples.length - Math.round(sampleRate * 0.1));
  const start = Math.min(loudest + Math.round(sampleRate * 0.05), latestStart);
  const steady = samples.subarray(start);

  const pitch = detectPitch(steady, sampleRate);

  zoom.hidden = false;
  drawZoom(zoomCanvas, steady.subarray(0, Math.round(sampleRate * 0.025)), pitch?.repeat);
  pitchText.textContent = pitch
    ? `Pitch: ${pitch.frequency.toFixed(1)} Hz`
    : "Pitch: not found";

  if (!pitch) return undefined;
  // A short stretch is enough, and the note barely changes during it.
  const stretch = steady.subarray(0, 4096);
  const harmonics = findHarmonics(stretch, pitch.frequency, sampleRate);
  harmonicsSection.hidden = false;
  harmonicsNote.textContent = harmonics.length
    ? "Each bar is compared with the strongest one."
    : "None found.";
  showHarmonics(harmonicsList, harmonics);
  return pitch.frequency;
}

function showCopy(sound: AudioBuffer, pitch: number): void {
  const { sampleRate } = sound;
  // Long recordings would take too long to rebuild, so stop after 10 seconds.
  const original = sound.getChannelData(0).subarray(0, sampleRate * 10);
  const snapshots = takeSnapshots(original, pitch, sampleRate);
  const samples = rebuildSound(original, snapshots, sampleRate);
  const peak = findPeak(samples);

  copy = context.createBuffer(1, samples.length, sampleRate);
  copy.copyToChannel(samples, 0);

  copySection.hidden = false;
  playCopyButton.disabled = peak === 0;
  copyNote.textContent = peak
    ? `Built only from the volume and ${snapshots.length} snapshots of the harmonics.`
    : "Silent: no snapshots of the harmonics yet.";
  drawWaveform(copyCanvas, samples, peak, measureVolume(samples, sampleRate));

  instrument = { original, snapshots, pitch, sampleRate };
  keyboardSection.hidden = false;
  keyboardNote.textContent = "Click the keys, or press the letters on your computer keyboard.";
}

/** Finds the C at the start of the octave that holds this pitch. */
function findLowestC(pitch: number): { frequency: number; octave: number } {
  const middleC = 261.63;
  const stepsAway = Math.round(12 * Math.log2(pitch / middleC));
  const octavesAway = Math.floor(stepsAway / 12);
  return { frequency: middleC * 2 ** octavesAway, octave: 4 + octavesAway };
}

function pressKey(step: number): (() => void) | undefined {
  if (!instrument) return undefined;

  const lowest = findLowestC(instrument.pitch);
  const pitch = keyPitch(lowest.frequency, step);
  if (!(pitch > 0)) {
    keyboardNote.textContent = "This key has no pitch.";
    return undefined;
  }

  let keySound = keySounds.get(step);
  if (!keySound) {
    const samples = buildKeySound(instrument, pitch);
    keySound = context.createBuffer(1, samples.length, instrument.sampleRate);
    keySound.copyToChannel(samples, 0);
    keySounds.set(step, keySound);
  }

  const octave = lowest.octave + (step === 12 ? 1 : 0);
  keyboardNote.textContent = `${KEYS[step].name}${octave}: ${pitch.toFixed(1)} Hz`;
  return playKey(keySound, context);
}

async function openFile(file: File): Promise<void> {
  sound = undefined;
  playButton.disabled = true;
  wave.hidden = true;
  zoom.hidden = true;
  harmonicsSection.hidden = true;
  copySection.hidden = true;
  copy = undefined;
  keyboardSection.hidden = true;
  instrument = undefined;
  keySounds.clear();
  showStatus(`Loading ${file.name}…`);

  try {
    sound = await loadSound(file, context);
    playButton.disabled = false;
    showStatus(
      `${file.name}: ${sound.duration.toFixed(2)} seconds, ` +
        `${sound.sampleRate} samples per second, ` +
        `${sound.numberOfChannels} channel(s).`,
    );
    showWaveform(sound);
    const pitch = showPitch(sound);
    if (pitch) showCopy(sound, pitch);
  } catch (error) {
    console.error(error);
    const reason = error instanceof Error ? error.message : String(error);
    showStatus(`Couldn't load ${file.name}. ${reason}`, true);
  }
}

fileInput.addEventListener("change", () => {
  const file = fileInput.files?.[0];
  if (file) void openFile(file);
});

exampleButton.addEventListener("click", async () => {
  const response = await fetch(`${import.meta.env.BASE_URL}example-note.wav`);
  void openFile(new File([await response.blob()], "example-note.wav"));
});

for (const button of [playButton, playOriginalButton]) {
  button.addEventListener("click", () => {
    if (sound) void playSound(sound, context);
  });
}

playCopyButton.addEventListener("click", () => {
  if (copy) void playSound(copy, context);
});

createKeyboard(keysContainer, pressKey);
