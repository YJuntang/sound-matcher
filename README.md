# Sound Matcher

Load a recording of one note, see what it is made of, hear a rebuilt copy next to the original, and play tunes with it on a piano keyboard. It runs entirely in the browser, so your sounds are never uploaded.

**[Try it live](https://yjuntang.github.io/sound-matcher/)**

![Sound Matcher showing a note's harmonics, its rebuilt copy and a piano keyboard that plays it](docs/screenshot.jpg)

## How it works

1. **Load.** The browser decodes the file into samples, a long list of numbers.
2. **Find the pitch.** The wave is slid along itself until it lines up again. That distance is one repeat, and repeats per second is the pitch.
3. **Measure the harmonics.** The sound is compared with a pure wave at 1×, 2×, 3× and up to 10× the pitch, to see how strong each one is. This is repeated every 0.02 seconds, because each harmonic fades at its own speed.
4. **Measure the volume.** The peak of every 0.02-second slice shows how the note starts and fades.
5. **Rebuild.** The harmonics are added together, sliding from each set of measurements to the next, then shaped by the volume. The copy is matched to the original's loudness, so comparing them is fair.
6. **Play it.** Each piano key moves every harmonic to a new pitch and rebuilds the sound. Speeding up a recording would also make it shorter, but here every key lasts as long as the original. The keys use equal temperament: 12 equal steps, doubling the pitch each octave.

The pitch detector was tested on 224 computer-made notes from 55 to 1500 Hz, with different harmonics, noise and fading. 223 were within 10 cents (a tenth of a semitone). The miss was a noisy 55 Hz note, about 12 cents off.

## A problem I heard and fixed

In the first version, the copy seemed to ring longer than the original, even though both were the same length. The harmonics were measured only once, so they all faded together. In a plucked note, the high ones fade first. After 0.8 seconds, the copy's upper harmonics were almost three times too strong.

Measuring them all the way through the note fixed it. At the same moment in the example note, they are now within about 2% of the original.

## Known limits

- **It expects one note at a time.** For a sound with notes at 440 Hz and 660 Hz, it reports 220 Hz, the rate at which the two together repeat.
- **Breath, bow and hammer noise are missing**, because the copy is made only of harmonics.
- **Copies stop after 10 seconds**, and pitches outside 50 to 2000 Hz are not detected.

Next, I would measure the noise left over after removing the harmonics, and add it to the copy.

## Run it

You need Node.js 22.12 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5182. `npm run build` checks the types and builds the site.

## How it was made

I was new to TypeScript and built this to learn. Claude, an AI assistant, planned the steps, set up the project and wrote the drawing, measuring, keyboard and page code. With its hints, I wrote the core lines of `loadSound`, `findPeak`, `findRepeat`, `findHarmonics`, `mixHarmonics`, `takeSnapshots` and `keyPitch`.
