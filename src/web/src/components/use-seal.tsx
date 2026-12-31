import { asSeenBy, type Power } from "@amarna/engine";
import { useLayoutEffect, useRef, useState } from "react";
import { player } from "../audio/player.ts";
import type { Session } from "../session/client.ts";
import { powerName } from "../ui/format.ts";
import type { Destination } from "../ui/waiting.ts";
import type { Form } from "./orders/form.ts";
import "./dispatch-check.css";

interface Unsent {
  form: Form;
  sleep: boolean;
  subject: string;
  section: string;
}

/** The pickers suggest clauses. Only added clauses and the ruler's own words make up the draft. */
function unsent(form: Form, sleep: boolean): Unsent | null {
  const letter = form.clauses.length || form.letter.trim();
  const tablet = form.tabletClauses.length || form.tabletText.trim();
  if (!letter && !tablet) return null;
  const subject = letter ? (tablet ? "Letter and tablet" : "Letter") : "Tablet";
  // Reserving this person for another order hides the letter until the player chooses again.
  const section = !form.envoy ? "orders-envoys" : letter ? "orders-letter" : "orders-tablet";
  return { form, sleep, subject, section };
}

function DispatchCheck({ check, power, back, discard }: {
  check: Unsent;
  power: Power;
  back: () => void;
  discard: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  const to = asSeenBy(power, () => powerName(check.form.sendTo as Power));
  return (
    <dialog className="card dispatch-check" ref={dialog} aria-labelledby="unsent-title" aria-describedby="unsent-detail"
      onCancel={back} onKeyDown={(event) => {
        event.stopPropagation();
        if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault();
      }}>
      <h2 id="unsent-title">{check.subject} for {to}</h2>
      <p id="unsent-detail">This draft isn’t in your queue. Sealing now will discard it and send your other orders.</p>
      <div className="row">
        <button className="primary" onClick={back}>{check.form.envoy ? "Back to Envoys" : "Choose an envoy"}</button>
        <button onClick={discard}>{check.sleep ? "Discard, seal and sleep" : "Discard and seal"}</button>
      </div>
    </dialog>
  );
}

/** Both seal buttons and the shortcut use the same live question, whichever panel is open. */
export function useSeal(s: Session, jump: (to: Destination) => void) {
  const ask = s.pendingOrders;
  const [check, setCheck] = useState<Unsent | null>(null);
  if (check && ask?.draft?.fields.form !== check.form) setCheck(null);
  const submit = (sleep: boolean): void => {
    if (!ask?.draft || s.pendingOrders !== ask) return;
    if (s.submitOrders(ask.key, { ...ask.draft.build(), stayAwake: !sleep })) player.play("seal");
  };
  const seal = (sleep: boolean): void => {
    if (!ask?.draft || s.pendingOrders !== ask || check) return;
    const draft = unsent(ask.draft.fields.form, sleep);
    if (draft) setCheck(draft);
    else submit(sleep);
  };
  const decide = (discard: boolean): void => {
    setCheck(null);
    if (!check || s.pendingOrders !== ask || ask?.draft?.fields.form !== check.form) return;
    if (discard) submit(check.sleep);
    else jump({ tab: "orders", section: check.section, at: null });
  };
  const prompt = check && ask &&
    <DispatchCheck check={check} power={ask.view.power} back={() => decide(false)} discard={() => decide(true)} />;
  return { seal, prompt };
}
