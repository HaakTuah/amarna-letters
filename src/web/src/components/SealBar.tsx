import { useState } from "react";
import type { HumanAsk } from "../session/client.ts";
import { withKey, useKeys } from "../ui/keys.ts";
import { shown } from "../ui/names.ts";
import { destination, waitingRows, type Destination } from "../ui/waiting.ts";

const seal = "Seal the orders for this season";
const sleep = "Seal and sleep until something concerns me";

/** The count is news since the last seal, not a task list. Visiting a row never changes an order. */
export function SealBar({ ask, canSleep, jump, submit }: {
  ask: HumanAsk;
  canSleep: boolean;
  jump: (to: Destination) => void;
  submit: (sleep: boolean) => void;
}) {
  const rows = waitingRows(ask);
  const [current, setCurrent] = useState(-1);
  const n = rows.length;
  const next = n ? (current + 1) % n : 0;
  const visit = () => {
    if (!n) return;
    setCurrent(next);
    jump(destination(rows[next]));
  };
  useKeys({ nextWaiting: visit });
  const label = n ? `Next of ${n} waiting · ${shown(rows[next].text)}` : "0 waiting";
  return (
    <section className="seal-bar" aria-label="What waits">
      <p aria-live="polite">
        {n === 0 ? "Seal to send orders and end your turn." : <><strong>{current < 0 ? "First" : `${current + 1} of ${n}`}</strong> · {shown(rows[current < 0 ? 0 : current].text)}</>}
      </p>
      <div>
        <button disabled={!n} onClick={visit} aria-label={label} title={withKey(label, "nextWaiting")}>
          {n ? `Next · ${n} waiting` : "0 waiting"}
        </button>
        {ask.orders !== null && <>
          {canSleep && (
            <button aria-label={sleep} title="Standing and scheduled orders act until something wakes you or you choose to wake" onClick={() => submit(true)}>
              Seal and sleep
            </button>
          )}
          <button className="primary" aria-label={seal} title={withKey(seal, "endSeason")} onClick={() => submit(false)}>Seal</button>
        </>}
      </div>
    </section>
  );
}
