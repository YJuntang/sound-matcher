import { findPeak } from "./findPeak";

/**
 * Draws a short stretch of samples as a line, so single repeats are visible.
 * If we know the length of one repeat, dashed lines mark where each one starts.
 */
export function drawZoom(
  canvas: HTMLCanvasElement,
  samples: Float32Array,
  repeat?: number,
): void {
  const pen = canvas.getContext("2d")!;
  const { width, height } = canvas;
  const middle = height / 2;
  const peak = findPeak(samples);
  const scale = peak > 0 ? (middle * 0.95) / peak : 0;
  const xOf = (index: number) => (index * width) / samples.length;

  pen.clearRect(0, 0, width, height);
  pen.strokeStyle = getComputedStyle(canvas).color;

  if (repeat) {
    pen.lineWidth = 2;
    pen.setLineDash([8, 8]);
    for (let start = repeat; start < samples.length; start += repeat) {
      pen.beginPath();
      pen.moveTo(xOf(start), 0);
      pen.lineTo(xOf(start), height);
      pen.stroke();
    }
    pen.setLineDash([]);
  }

  pen.lineWidth = 4;
  pen.beginPath();
  samples.forEach((sample, i) => pen.lineTo(xOf(i), middle - sample * scale));
  pen.stroke();
}
