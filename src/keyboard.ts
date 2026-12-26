/** The 13 keys from one C to the next, and the computer key that plays each. */
export const KEYS = [
  { name: "C", computerKey: "a" },
  { name: "C♯", computerKey: "w" },
  { name: "D", computerKey: "s" },
  { name: "D♯", computerKey: "e" },
  { name: "E", computerKey: "d" },
  { name: "F", computerKey: "f" },
  { name: "F♯", computerKey: "t" },
  { name: "G", computerKey: "g" },
  { name: "G♯", computerKey: "y" },
  { name: "A", computerKey: "h" },
  { name: "A♯", computerKey: "u" },
  { name: "B", computerKey: "j" },
  { name: "C", computerKey: "k" },
];

/**
 * Creates the piano keys. `press` is called with the key's number (0 to 12)
 * and gives back a function to call when the key is let go.
 */
export function createKeyboard(
  container: HTMLElement,
  press: (step: number) => (() => void) | undefined,
): void {
  const held = new Map<number, (() => void) | undefined>();

  function down(step: number): void {
    if (held.has(step)) return;
    held.set(step, press(step));
    buttons[step].classList.add("held");
  }

  function up(step: number): void {
    held.get(step)?.();
    held.delete(step);
    buttons[step].classList.remove("held");
  }

  const buttons = KEYS.map(({ name, computerKey }, step) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = name.includes("♯") ? "key black" : "key white";
    button.setAttribute("aria-label", step === 12 ? "High C" : name);
    button.textContent = computerKey.toUpperCase();

    button.addEventListener("pointerdown", (event) => {
      if (event.button === 0) down(step);
    });
    for (const type of ["pointerup", "pointerleave", "pointercancel"]) {
      button.addEventListener(type, () => up(step));
    }
    // Enter, Space and screen readers send a click without a pointer.
    button.addEventListener("click", (event) => {
      if (event.detail !== 0) return;
      down(step);
      setTimeout(() => up(step), 400);
    });
    return button;
  });
  container.replaceChildren(...buttons);

  const stepFor = (event: KeyboardEvent) =>
    KEYS.findIndex((key) => key.computerKey === event.key.toLowerCase());

  window.addEventListener("keydown", (event) => {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    const step = stepFor(event);
    if (step !== -1) down(step);
  });
  window.addEventListener("keyup", (event) => {
    const step = stepFor(event);
    if (step !== -1) up(step);
  });
  // If you switch windows while holding a key, we never hear it being let go.
  window.addEventListener("blur", () => [...held.keys()].forEach(up));
}
