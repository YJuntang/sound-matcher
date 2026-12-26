# Sound Matcher

Load a recording of one note, see what it is made of, and hear a rebuilt copy next to the original. It runs entirely in the browser, so your sounds are never uploaded.

**[Try it live](https://yjuntang.github.io/sound-matcher/)**

![Sound Matcher showing a note's waveform, pitch and harmonics](docs/screenshot.jpg)

## How it works

1. **Load.** The browser decodes the file into samples, a long list of numbers.
2. **Find the pitch.** The wave is slid along itself until it lines up again. That distance is one repeat, and repeats per second is the pitch.
3. **Measure the harmonics.** The sound is compared with a pure wave at 1×, 2×, 3× and up to 10× the pitch, to see how strong each one is.
4. **Measure the volume.** The peak of every 0.02-second slice shows how the note starts and fades.
5. **Rebuild.** The harmonics are added together at their measured strengths, then shaped by the volume. The copy is matched to the original's loudness, so comparing them is fair.

The pitch detector was tested on 224 computer-made notes from 55 to 1500 Hz, with different harmonics, noise and fading. 223 were within 10 cents (a tenth of a semitone). The miss was a noisy 55 Hz note, about 12 cents off.

## Known limits

- **The copy can seem to ring longer than the original.** Both are the same length, but the harmonics are measured at one moment and then all fade together. In a real plucked note, the high ones fade first. In the example note, the copy's upper harmonics are almost three times too strong after 0.8 seconds.
- **It expects one note at a time.** For a sound with notes at 440 Hz and 660 Hz, it reports 220 Hz, the rate at which the two together repeat.
- **Breath, bow and hammer noise are missing**, because the copy is made only of harmonics.
- **Copies stop after 10 seconds**, and pitches outside 50 to 2000 Hz are not detected.

Next, I would measure the harmonics many times across the note, so each one can fade at its own speed.

## Run it

You need Node.js 22.12 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5182. `npm run build` checks the types and builds the site.

## How it was made

I was new to TypeScript and built this to learn. Claude, an AI assistant, planned the steps, set up the project and wrote the drawing, measuring and page code. With its hints, I wrote the core lines of `loadSound`, `findPeak`, `findRepeat`, `findHarmonics` and `mixHarmonics`.
