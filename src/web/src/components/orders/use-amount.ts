import { useState, type ChangeEvent } from "react";
import { clamp, num } from "./form.ts";

/** A blank or leading digit such as the 5 in 57% belongs only to the focused input.
 * The request always carries the whole amount that Add will use, even before blur. */
export function useAmount(value: number, edit: (n: number) => void, min = 0, max?: number) {
  const [prefix, setPrefix] = useState<string | null>(null);
  return {
    type: "number",
    min,
    max,
    value: prefix ?? value,
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      const text = e.target.value;
      const n = num(text);
      setPrefix(text === "" || (n >= 0 && n < min) ? text : null);
      edit(clamp(n, min, max ?? Infinity));
    },
    onBlur: () => setPrefix(null),
  };
}
