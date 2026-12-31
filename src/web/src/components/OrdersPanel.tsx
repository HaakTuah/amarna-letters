import {
  AllPowers,
  authenticate,
  forge,
  journeyGroups,
  waitingNews,
  type GameState,
  type JourneyGroup,
  type Order,
  type SeatView,
} from "@amarna/engine";
import { useRef } from "react";
import { describeOrder, powerName, provinceName, shekels, when } from "../ui/format.ts";
import { useFirstOrders } from "./orders/use-first-orders.tsx";
import { OrderDraft } from "../ui/order-draft.ts";
import { num } from "./orders/form.ts";
import { useOrders } from "./orders/use-orders.ts";
import { TroopsSection } from "./orders/TroopsSection.tsx";
import { CommandSection } from "./orders/CommandSection.tsx";
import { LettersSection } from "./orders/LettersSection.tsx";
import { TreasurySection } from "./orders/TreasurySection.tsx";
import { arrivalId, peopleNotices, showDestination, type Destination } from "../ui/waiting.ts";
import { QueuedEnvoy } from "./orders/QueuedEnvoy.tsx";
import { EnvoysSection } from "./orders/EnvoysSection.tsx";
import { CourtSection } from "./orders/CourtSection.tsx";
import { CouncilSection } from "./orders/CouncilSection.tsx";

/**
 * Every court's journey in the orders (item 17++++), grouped by its length as the model's request groups it
 * (`journeyGroups`, shared): a few courts one by one; a long list, forty-six courts for any seat, as the most common length
 * once ("1 season to every court but these") and the others by name.
 */
export function travelTimes(lines: readonly string[]): string {
  const { most, others, odd } = journeyGroups(lines);
  const seasons = (n: number): string => `${n} ${n === 1 ? "season" : "seasons"}`;
  const named = (g: JourneyGroup): string => `${g.courts.map(powerName).join(", ")}: ${seasons(g.seasons)}`;
  if (most === null) return odd.join("; ");
  if (lines.length <= 8)
    return [...[most, ...others].sort((a, b) => a.seasons - b.seasons).flatMap((g) => g.courts.map((c) => `${powerName(c)}: ${seasons(g.seasons)}`)), ...odd].join("; ");
  return [`${seasons(most.seasons)} to every court${others.length === 0 ? ` (${most.courts.length})` : " but these"}`, ...others.map(named), ...odd].join("; ");
}

function fleetWarning(draft: OrderDraft, order: Order) {
  if (order.type !== "ship") return null;
  const at = draft.fleetFor(order.from, order.fleet);
  if (at === null || (draft.units.get(at)?.kind === "default" && draft.otherFor(at).length === 1)) return null;
  return <>. <strong>The fleet in {provinceName(at)} has more than one order. To sail, choose Ship cargo under Troops and remove the other orders using this fleet.</strong></>;
}

function OrderDetails({ v }: { v: SeatView }) {
  return (
    <>
      <p className="muted">
        Treasury {shekels(v.gold)} · gold in since your last orders {shekels(v.income)} · troops' pay {shekels(v.upkeep)}
        {v.worksUpkeep > 0 ? ` · works ${shekels(v.worksUpkeep)}` : ""} · your servants' fees about {shekels(v.fees)} a season, {shekels(v.feesDue)} more to fall due as their errands are done
        {v.debts.length > 0 ? ` · debts ${shekels(v.debts.reduce((a, d) => a + d.left, 0))}` : ""}. Growth so far: {v.startStrength > 0 ? (v.strength / v.startStrength).toFixed(2) : "-"}.
      </p>
      <p className="muted">
        <small>
          Tap one of your units on the map, then a destination, to move it. Tap the unit again to hold. Envoys take, each way: {travelTimes(v.travelTimes)}.
        </small>
      </p>
    </>
  );
}

// Keep both buttons in the Tab order. Enter on either one must stay with navigation, even after a return.
function useArchiveLinks(copies: number, opening: boolean) {
  const from = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const enabled = !opening && copies > 0;
  const title = <h3 id={enabled ? "orders-archive" : undefined}>Your archive</h3>;
  if (!enabled) return { title };

  const visit = (button: HTMLButtonElement | null) => {
    button?.focus({ preventScroll: true });
    button?.closest(".section")?.scrollIntoView({ block: "start", inline: "nearest" });
    button?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  const target = { minHeight: "max(44px, 2.75rem)", whiteSpace: "normal", scrollMargin: ".35rem" };
  return {
    shortcut: (
      <button type="button" id="orders-archive-link" ref={from} aria-controls="orders-archive" style={target} onClick={() => visit(back.current)}>
        Your archive · {copies} tablet {copies === 1 ? "copy" : "copies"}
      </button>
    ),
    title: (
      <div className="row">
        {title}
        <button type="button" className="link" ref={back} aria-controls="orders-archive-link" aria-describedby="orders-archive"
          style={target} onClick={() => visit(from.current)}>
          Back to orders
        </button>
      </div>
    ),
  };
}

/** A human seat's orders for one season: units, treasury, envoys, court and tablets. */
export function OrdersPanel({ draft, state, onChanged, jump }: {
  draft: OrderDraft;
  state: GameState;
  onChanged: () => void;
  jump?: (to: Destination) => void;
}) {
  const units = draft.other.length ? 0 : draft.queuedUnits().length;
  const c = useOrders(draft, state, onChanged);
  const { v, me, f, set, ready, reserved, add, price, toggle } = c;
  const first = useFirstOrders(c, units + draft.other.length > 0);
  const archive = useArchiveLinks(v.tablets.length, Boolean(first.summary));
  const report = jump && !first.summary ? peopleNotices(v)[0] : undefined;

  const details = <OrderDetails v={v} />;
  return (
    <div className="orders">
      <div className="section">
        {first.heading}
        {archive.shortcut}
        {jump && report && (
          <button type="button" className="movement-report" onClick={() =>
            jump({ tab: "inbox", at: null, section: arrivalId("News", waitingNews(v).indexOf(report)) })}>
            People reports in Inbox
          </button>
        )}
        {first.summary ? <details>{first.summary}{details}</details> : details}
      </div>
      {first.before("Council")}
      <CouncilSection c={c} />
      {first.before("Troops")}
      <TroopsSection c={c} jump={jump} />
      <CommandSection c={c} />
      <LettersSection c={c} />
      {first.before("Treasury")}
      <TreasurySection c={c} />
      {first.before("Envoys")}
      <EnvoysSection c={c} />
      {first.before("Court")}
      <CourtSection c={c} />

      <div className="section">
        {archive.title}
        <p className="muted">
          Every tablet you hold lies in your archive at your capital: a spy at your court may copy from it, and whoever takes your capital gains copies of
          it all.
        </p>
        {v.tablets.length === 0 && <p className="muted">You hold no tablets.</p>}
        {v.tablets.map((t) => (
          <div className="item" key={t.copyId}>
            <div className="tablet">{t.text}</div>
            <small>
              Seals: {t.seals.map(powerName).join(", ")}
              {t.sealedTurn !== null && t.sealedTurn > 0 ? ` · sealed ${when(t.sealedTurn, me)}` : ""} · {t.source}
              {t.authResult !== null ? ` · examined: ${t.authResult}` : ""}
              {t.byHand !== null ? ` · sealed for ${powerName(t.byHandOf!)} by the hand of ${t.byHand}${t.within === null ? "" : t.within ? ", within his authority" : ", beyond his authority"}` : ""}
              {t.repudiatedTurn !== null ? ` · repudiated ${when(t.repudiatedTurn, me)}` : ""}
            </small>
            <div className="row">
              <button className="small" onClick={() => add(authenticate(t.copyId, f.authSpend))}>
                Have it examined
              </button>{" "}
              <label>
                spend <input type="number" min="10" value={f.authSpend} onChange={(e) => set({ authSpend: num(e.target.value) })} />
              </label>
            </div>
          </div>
        ))}
        <details>
          <summary>
            <small>Commission a forgery</small>
          </summary>
          <div className="field">
            <span>Forger (needs real skill; you will not know theirs until they try)</span>
            <select value={f.forgeWho} onChange={(e) => set({ forgeWho: e.target.value })}>
              <option value="">— choose —</option>
              {ready
                .filter((c) => !reserved.has(c.id))
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </div>
          <textarea value={f.forgeText} onChange={(e) => set({ forgeText: e.target.value })} placeholder="The text of the false tablet" />
          <div className="row">
            {AllPowers.map((p) => (
              <label key={p}>
                <input type="checkbox" checked={f.forgeSeals.includes(p)} onChange={(e) => set({ forgeSeals: toggle(f.forgeSeals, p, e.target.checked) })} />{" "}
                {powerName(p)}
              </label>
            ))}
          </div>
          <button
            className="small"
            disabled={f.forgeWho === "" || f.forgeText.trim() === "" || f.forgeSeals.length === 0}
            onClick={() => add(forge(f.forgeWho, f.forgeText, [...f.forgeSeals]))}
          >
            Add ({shekels(price("forgery"))})
          </button>
        </details>
      </div>

      <div className="section">
        <h3 id="orders-other-title">This season's other orders</h3>
        <div id="orders-other" role="group" aria-labelledby="orders-other-title">
          {draft.other.length === 0 && (
            <p className="muted">{units ? `No other orders. ${units} unit ${units === 1 ? "order" : "orders"} queued.` : "None yet."}</p>
          )}
          {draft.other.map((o, i) => (
            <div className="row" key={o.type === "dispatch" ? `envoy-${o.envoy}` : i}>
              {o.type === "dispatch" ? <QueuedEnvoy order={o} view={v} /> : <small>{describeOrder(o, v)}{fleetWarning(draft, o)}</small>}
              <button className="small" onClick={() => {
                draft.other.splice(i, 1);
                onChanged();
                showDestination("orders-other");
              }}>
                Remove
              </button>
            </div>
          ))}
        </div>
        <div className="field" style={{ marginTop: ".6rem" }}>
          <span>Private notes (only you see these)</span>
          <textarea
            defaultValue={draft.notes}
            onChange={(e) => {
              draft.notes = e.target.value;
            }}
          />
        </div>
      </div>
    </div>
  );
}
