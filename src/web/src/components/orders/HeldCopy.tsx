import { asSeenBy, Greeting, type SeatView } from "@amarna/engine";
import { powerName } from "../../ui/format.ts";

/** Keep the archive order even when two copies bear the same seals, date and words. */
export function HeldCopy({ view, index, brief }: { view: SeatView; index: number; brief?: boolean }) {
  const t = view.tablets[index];
  if (!t) return <>Tablet</>;
  // A tablet's name can include its opening words, even when the copy is unread.
  const seals = asSeenBy(view.power, () => t.seals.map(powerName).join(", "));
  return (
    <span>
      <strong>Copy {index + 1}</strong>
      {seals && ` · Seals of ${seals}`}{t.sealedTurn !== null && ` · turn ${t.sealedTurn}`}
      <br />
      {t.unread ? "Unread" : brief ? Greeting.cap(t.text, 70) : t.text}
    </span>
  );
}
