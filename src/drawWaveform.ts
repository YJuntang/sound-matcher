/**
 * Draws samples as a wave, stretched so the peak nearly fills the height.
 *
 * There are far more samples than pixels, so each pixel column covers a group
 * of samples and gets one vertical line from the group's lowest to its highest.
 * The volume over time is drawn on top as a line.
 */
export function drawWaveform(
  canvas: HTMLCanvasElement,
  samples: Float32Array,
  peak: number,
  volumes: number[],
): void {
  const pen = canvas.getContext("2d")!;
  const { width, height } = canvas;
  const middle = height / 2;
  // With a peak of 0 there is nothing to stretch, so draw a flat line.
  const scale = peak > 0 ? (middle * 0.95) / peak : 0;

  pen.clearRect(0, 0, width, height);
  pen.fillStyle = getComputedStyle(canvas).color;

  for (let x = 0; x < width; x++) {
    const start = Math.floor((x * samples.length) / width);
    const end = Math.floor(((x + 1) * samples.length) / width);

    let low = 0;
    let high = 0;
    for (let i = start; i < end; i++) {
      low = Math.min(low, samples[i]);
      high = Math.max(high, samples[i]);
    }

    // On a canvas, y = 0 is the top, so high values need a smaller y.
    const top = middle - high * scale;
    const bottom = middle - low * scale;
    pen.fillRect(x, top, 1, Math.max(2, bottom - top));
  }

  pen.strokeStyle = getComputedStyle(document.body).color;
  pen.lineWidth = 4;
  pen.lineJoin = "round";
  pen.beginPath();
  volumes.forEach((volume, i) => {
    pen.lineTo(((i + 0.5) * width) / volumes.length, middle - volume * scale);
  });
  pen.stroke();
}
