import { asSeenBy, authorityText, Greeting, renderClauses, type DispatchOrder, type SeatView } from "@amarna/engine";
import { powerName, provinceName, shekels } from "../../ui/format.ts";
import { HeldCopy } from "./HeldCopy.tsx";

/** Read the order that will be submitted, independent of the form for the next envoy. */
export function QueuedEnvoy({ order, view }: { order: DispatchOrder; view: SeatView }) {
  const { envoy, to, letter, clauses, authority, proposal, mandate, gold } = order;
  const name = view.court.find(c => c.id === envoy)?.name ?? "Envoy";
  return asSeenBy(view.power, () => {
    const greeting = Greeting.render(view.power, to, order.greeting ?? null);
    const words = renderClauses(clauses ?? [], view.power, to);
    const claimant = order.checkClaim && view.known.find(c => c.id === order.checkClaim);
    const debt = order.collect && view.debtsHeld.find(d => d.id === order.collect);
    return (
      <details className="queued-envoy">
        <summary>
          <strong>Draft · {name} to {powerName(to)}</strong>
          <span>{gold > 0 ? `Carry ${shekels(gold)}` : "No gold to carry"}</span>
          {!proposal && <span>No proposed tablet, oath or vassal treaty</span>}
          <span className="preview">“{words || letter}”</span>
        </summary>
        {gold > 0 && <p>{order.purityPercent}% purity · {order.noInventory ? "no inventory" : "with inventory"}</p>}
        <p><strong>Greeting</strong> {greeting || "(no greeting)"}</p>
        {words && <p><strong>Letter clauses</strong> “{words}”</p>}
        {letter && <p><strong>Your message</strong> “{letter}”</p>}
        {mandate && <p><strong>Mandate</strong> “{mandate}”</p>}
        {authority && <p><strong>Authority</strong> {authority.show && "Show credentials. "}{authorityText(authority, provinceName)}</p>}
        {proposal && <>
          <strong>Proposed tablet</strong>
          {proposal.text && <p>“{proposal.text}”</p>}
          {proposal.clauses.length ? <p>“{renderClauses(proposal.clauses, view.power, to)}”</p> : null}
          {proposal.allianceOath && <p>Sworn alliance</p>}
          {proposal.vassal && <p>{powerName(proposal.vassal)} as vassal</p>}
        </>}
        {order.copies?.map(id => (
          <p key={id}><strong>Evidence</strong> · <HeldCopy view={view} index={view.tablets.findIndex(t => t.copyId === id)} /></p>
        ))}
        {order.checkClaim && <p>Check the claim{claimant && ` of ${claimant.name}`} to serve {powerName(to)}.</p>}
        {order.collect && <p>Present the debt tablet{debt && ` for ${shekels(debt.left)}`}.</p>}
      </details>
    );
  });
}
