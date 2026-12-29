import { useState } from "react";

/** Apply edits to the draft that survives navigation. Redraw just this form on each keystroke. */
export function useDraftEdit<T extends object>(draft: T) {
  const [, redraw] = useState(0);
  return (patch: Partial<T>): void => {
    Object.assign(draft, patch);
    redraw((n) => n + 1);
  };
}
