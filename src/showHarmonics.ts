import type { Harmonic } from "./findHarmonics";

/** Shows one bar per harmonic. The strongest one fills the whole width. */
export function showHarmonics(list: HTMLElement, harmonics: Harmonic[]): void {
  const strongest = Math.max(0, ...harmonics.map((h) => h.strength));

  const rows = harmonics.map((harmonic) => {
    const share = strongest > 0 ? harmonic.strength / strongest : 0;
    const percent = `${Math.round(share * 100)}%`;

    const row = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = `${harmonic.times}× (${Math.round(harmonic.frequency)} Hz)`;
    const track = document.createElement("span");
    track.className = "track";
    const bar = document.createElement("span");
    bar.className = "bar";
    bar.style.width = `${share * 100}%`;
    track.append(bar);
    const value = document.createElement("span");
    value.className = "value";
    value.textContent = percent;

    row.append(name, track, value);
    return row;
  });

  list.replaceChildren(...rows);
}
