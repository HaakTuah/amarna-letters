import { asSeenBy } from "@amarna/engine";
import { useId, useState } from "react";
import { powerName } from "../ui/format.ts";
import { withKey, useKeys } from "../ui/keys.ts";
import { shown } from "../ui/names.ts";
import type { OrderDraft } from "../ui/order-draft.ts";
import { destination, requestView, waitingRows, type Destination, type WaitingView } from "../ui/waiting.ts";
import { QueuedOrders } from "./QueuedOrders.tsx";

const seal = "Seal the orders for this season";
const sleep = "Seal and sleep until something concerns me";

/** The count is news since the last seal, not a task list. Visiting a row never changes an order. */
export function SealBar({ ask, draft, canSleep, jump, submit }: {
  ask: WaitingView;
  draft?: OrderDraft | null;
  canSleep: boolean;
  jump: (to: Destination) => void;
  submit: (sleep: boolean) => void;
}) {
  const rows = waitingRows(ask);
  const description = useId();
  const [current, setCurrent] = useState(-1);
  const n = rows.length;
  const next = n ? (current + 1) % n : 0;
  const visit = () => {
    if (!n) return;
    setCurrent(next);
    jump(destination(rows[next]));
  };
  useKeys({ nextWaiting: visit });
  const { power } = requestView(ask);
  const audience = "court" in ask;
  const returning = audience && n === 1;
  const caption = returning ? `Return to audience · ${n} answer due` : `${n ? "Next · " : ""}${n} new matter${n === 1 ? "" : "s"}`;
  const count = returning ? caption : caption + " since the last seal";
  const label = n ? `${count} · ${shown(rows[next].text)}` : count;
  const position = audience ? "This audience" : current < 0 ? "First" : `${current + 1} of ${n}`;
  return (
    <section className="seal-bar" aria-label="What waits">
      <div className="seal-status">
        <p id={description} aria-live="polite">
          {n === 0
            ? `Seal sends ${asSeenBy(power, () => powerName(power))}’s orders and ends your turn.`
            : <><strong>{position}</strong> · {shown(rows[Math.max(0, current)].text)}</>}
        </p>
        <span role="status"><QueuedOrders ask={ask} draft={draft} jump={jump} /></span>
      </div>
      <div>
        <button disabled={!n} onClick={visit} aria-label={label} title={n ? withKey(label, "nextWaiting") : label}>
          {caption}
        </button>
        {!audience && <>
          {canSleep && (
            <button aria-label={sleep} title="Standing and scheduled orders act until something wakes you or you choose to wake" onClick={() => submit(true)}>
              Seal and sleep
            </button>
          )}
          <button className="primary" aria-label={seal} aria-describedby={n === 0 ? description : undefined} title={withKey(seal, "endSeason")} onClick={() => submit(false)}>Seal</button>
        </>}
      </div>
    </section>
  );
}
