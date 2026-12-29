import { arrivalId } from "../../ui/waiting.ts";
import { useState } from "react";
import {
  AllPowers,
  EngageValues,
  MandateTaskValues,
  MostGovernorLevies,
  WithdrawValues,
  bandCost,
  command,
  enlist,
  payOff,
  govern,
  crown,
  answer,
  mandateOrder,
  mandateText,
  moveCourt,
  newMandate,
  relieve,
  supply,
  unseat,
  type Engage,
  type MandateTask,
  type Power,
  type Withdraw,
} from "@amarna/engine";
import { powerName, provinceName, shekels } from "../../ui/format.ts";
import { byName } from "../../ui/order-draft.ts";
import { map } from "./form.ts";
import type { OrdersContext } from "./use-orders.ts";

/**
 * The orders panel's Command at a distance (item 13): where the court is and moving it, commanders granted and taken back,
 * mandates, and governors. Each order goes into the season's other orders, as the rulebook's COMMAND AT A DISTANCE says.
 */
export function CommandSection({ c }: { c: OrdersContext }) {
  const { v, me, add, mine } = c;
  const [courtTo, setCourtTo] = useState("");
  const [grant, setGrant] = useState<Record<string, string>>({});
  const [m, setM] = useState<{ unit: string; task: MandateTask; target: string; power: string; engage: Engage; withdraw: Withdraw; until: number }>({
    unit: "",
    task: "guard",
    target: "",
    power: "",
    engage: "advantage",
    withdraw: "outnumbered",
    until: 0,
  });
  const [gov, setGov] = useState<{ province: string; person: string; levies: number }>({ province: "", person: "", levies: 1 });
  const [king, setKing] = useState<{ person: string; tribute: string; price: string; land: string }>({ person: "", tribute: "", price: "", land: "" });
  const [food, setFood] = useState<Record<string, number>>({});
  // Item 17++++a: the fee offered a band's chief, to serve or to leave, the player's own (a first figure from its men's cost).
  const [bandFee, setBandFee] = useState<Record<string, number>>({});
  const ready = v.court.filter((x) => x.ready);
  // Item 17++: who may be offered a kingship, and over what: a governor of ours over the provinces he governs, never the court's city.
  const governs = (id: string): string[] => v.governors.filter((g) => g.character === id && !g.relieving && g.from <= v.turn && g.province !== v.courtAt).map((g) => g.province);
  const crownable = [...new Set(v.governors.map((g) => g.character))].filter((id) => !v.crowning.includes(id) && governs(id).length > 0);
  const own = v.units.filter((u) => u.power === me).sort((a, b) => byName(a.province, b.province));
  const name = (id: string | null): string => v.court.find((x) => x.id === id)?.name ?? id ?? "";
  const lands = map().landProvinces.map((p) => p.id).sort(byName);
  return (
    <div className="section">
      <h3>Command at a distance</h3>
      <p className="muted">
        <small>
          Your court is in {provinceName(v.courtAt)}
          {v.courtTo !== null && <>, on the road to {provinceName(v.courtTo)}</>}
          {v.kingAt !== null && (
            <>
              ; you are in {provinceName(v.kingAt)}
              {v.kingTo !== null && <>, on the road to {provinceName(v.kingTo)}</>}, apart from it, and your orders go out from there
            </>
          )}
          . Orders for places your couriers cannot reach this season go out now and are carried out when they arrive. You may travel without your court, with your guard, to command near the front, at the risk of your life.
        </small>
      </p>
      <div className="row">
        <select value={courtTo} onChange={(e) => setCourtTo(e.target.value)}>
          <option value="">— the court, or you alone, to? —</option>
          {lands.map((p) => (
            <option key={p} value={p}>
              {provinceName(p)}
            </option>
          ))}
        </select>
        <button className="small" disabled={courtTo === ""} onClick={() => add(moveCourt(courtTo))}>
          Move the court
        </button>
        <button className="small" disabled={courtTo === ""} onClick={() => add(moveCourt(courtTo, true))}>
          Go alone
        </button>
      </div>
      {own.map((u) => (
        <div className="unitrow" key={u.province}>
          <span>
            {u.kind === "Army" ? "Army" : "Fleet"} {provinceName(u.province)}
            {u.commander !== null && <span className="muted"> · {u.commandFrom > v.turn ? `${name(u.commander)} on his way (turn ${u.commandFrom})` : `commanded by ${name(u.commander)}`}</span>}
            {u.mandate !== null && <span className="muted"> · mandate: {mandateText(u.mandate)}</span>}
          </span>
          <span className="row" style={{ gap: ".3rem" }}>
            {u.commander === null ? (
              <>
                <select value={grant[u.province] ?? ""} onChange={(e) => setGrant({ ...grant, [u.province]: e.target.value })}>
                  <option value="">— grant command to? —</option>
                  {ready.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </select>
                <button className="small" disabled={(grant[u.province] ?? "") === ""} onClick={() => add(command(u.province, grant[u.province]))}>
                  Grant
                </button>
              </>
            ) : (
              !u.relieving && (
                <button className="small" onClick={() => add(relieve(u.province))}>
                  Take back the command
                </button>
              )
            )}
            {u.mandate !== null && (
              <button className="small" onClick={() => add(mandateOrder(u.province, null))}>
                Clear mandate
              </button>
            )}
          </span>
          {u.kind === "Army" && (
            <span className="row" style={{ gap: ".3rem" }}>
              <span className="muted">
                <small>
                  Food: {u.buy ? "buys it" : "takes it"} where it stands (by leave); {u.chest > 0 ? `carries ${shekels(u.chest)} for it` : "carries no gold for it"}
                </small>
              </span>
              <input type="number" min={0} style={{ width: "5rem" }} value={food[u.province] ?? 0} onChange={(e) => setFood({ ...food, [u.province]: Math.max(0, Number(e.target.value) || 0) })} />
              <button className="small" onClick={() => add(supply(u.province, true, food[u.province] ?? 0))}>
                Buy food, send gold
              </button>
              <button className="small" onClick={() => add(supply(u.province, false))}>
                Take food
              </button>
            </span>
          )}
        </div>
      ))}
      {own.length > 0 && (
        <div className="row" style={{ flexWrap: "wrap", gap: ".3rem" }}>
          <select value={m.unit} onChange={(e) => setM({ ...m, unit: e.target.value })}>
            <option value="">— mandate for? —</option>
            {own.map((u) => (
              <option key={u.province} value={u.province}>
                {u.kind === "Army" ? "Army" : "Fleet"} {provinceName(u.province)}
              </option>
            ))}
          </select>
          <select value={m.task} onChange={(e) => setM({ ...m, task: e.target.value as MandateTask })}>
            {MandateTaskValues.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select value={m.target} onChange={(e) => setM({ ...m, target: e.target.value })}>
            <option value="">— where? —</option>
            {lands.map((p) => (
              <option key={p} value={p}>
                {provinceName(p)}
              </option>
            ))}
          </select>
          <select value={m.power} onChange={(e) => setM({ ...m, power: e.target.value })}>
            <option value="">— whose troops? —</option>
            {AllPowers.filter((p) => p !== me).map((p) => (
              <option key={p} value={p}>
                {powerName(p)}
              </option>
            ))}
          </select>
          <select value={m.engage} onChange={(e) => setM({ ...m, engage: e.target.value as Engage })}>
            {EngageValues.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
          <select value={m.withdraw} onChange={(e) => setM({ ...m, withdraw: e.target.value as Withdraw })}>
            {WithdrawValues.map((x) => (
              <option key={x} value={x}>
                {x === "never" ? "hold at all costs" : "fall back if outnumbered"}
              </option>
            ))}
          </select>
          <button
            className="small"
            disabled={m.unit === ""}
            onClick={() =>
              add(
                mandateOrder(
                  m.unit,
                  newMandate({ task: m.task, target: m.target === "" ? null : m.target, power: m.power === "" ? null : (m.power as Power), engage: m.engage, withdraw: m.withdraw, until: m.until > 0 ? m.until : null }),
                ),
              )
            }
          >
            Give the mandate
          </button>
        </div>
      )}
      {v.bands
        .filter((x) => own.some((u) => u.province === x.province && u.kind === "Army"))
        .map((x) => (
          <div className="row" key={`band-${x.province}`}>
            <small>
              {x.chief}'s {x.raiders !== "" ? `${x.raiders}, ${x.men} from beyond the map,` : `band of ${x.men}`} in {provinceName(x.province)}, where your army stands
            </small>
            <input type="number" min={1} style={{ width: "5rem" }} aria-label="Fee in shekels" value={bandFee[x.province] ?? bandCost(x.men) * 4 * 3} onChange={(e) => setBandFee({ ...bandFee, [x.province]: Math.max(1, Math.floor(Number(e.target.value)) || 1) })} />
            <button className="small" onClick={() => add(enlist(x.province, bandFee[x.province] ?? bandCost(x.men) * 4 * 3, 4))}>
              Offer it for four seasons' service
            </button>
            <button className="small" onClick={() => add(payOff(x.province, bandFee[x.province] ?? bandCost(x.men) * 4 * 3, 4))}>
              Offer it to leave your land for four seasons
            </button>
          </div>
        ))}
      <h4>Governors</h4>
      {v.governors.map((g) => (
        <div className="row" key={g.province}>
          <small>
            {provinceName(g.province)}: {name(g.character)}
            {g.seat !== g.province ? `, from his seat at ${provinceName(g.seat)}` : ""}
            {g.from > v.turn ? ` (from turn ${g.from})` : ""}, {g.levies === 0 ? "may raise no levies" : `has raised ${g.raised} of ${g.levies} levies`}
          </small>
          {!g.relieving && (
            <button className="small" onClick={() => add(unseat(g.province))}>
              Take back
            </button>
          )}
        </div>
      ))}
      <div className="row" style={{ gap: ".3rem" }}>
        <select value={gov.province} onChange={(e) => setGov({ ...gov, province: e.target.value })}>
          <option value="">— province? —</option>
          {mine
            .filter((p) => !map().get(p).isSea && !v.governors.some((g) => g.province === p))
            .sort(byName)
            .map((p) => (
              <option key={p} value={p}>
                {provinceName(p)}
              </option>
            ))}
        </select>
        <select value={gov.person} onChange={(e) => setGov({ ...gov, person: e.target.value })}>
          <option value="">— governor? —</option>
          {[...ready, ...v.known.filter((x) => x.status === "free" && x.where === "at your court")].map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
          {/* Item 17++: a governor of ours may take a province beside those he holds, from his seat. */}
          {[...new Set(v.governors.filter((g) => !g.relieving && (gov.province === "" || map().neighbors(g.province).includes(gov.province))).map((g) => g.character))].map((id) => (
            <option key={`gov-${id}`} value={id}>
              {name(id)} (governor, from his seat)
            </option>
          ))}
        </select>
        <select value={gov.levies} onChange={(e) => setGov({ ...gov, levies: Number(e.target.value) })}>
          {Array.from({ length: MostGovernorLevies + 1 }, (_, i) => i).map((i) => (
            <option key={i} value={i}>
              {i === 0 ? "no levies" : i === 1 ? "one levy" : `${i} levies`}
            </option>
          ))}
        </select>
        <button className="small" disabled={gov.province === "" || gov.person === ""} onClick={() => add(govern(gov.province, gov.person, gov.levies))}>
          Grant the governorship
        </button>
      </div>
      {/* Item 17++, part C: a governor made a vassal king under oath over the provinces he governs, for the tribute and price named. */}
      <div className="row" style={{ gap: ".3rem" }}>
        <select value={king.person} onChange={(e) => setKing({ ...king, person: e.target.value })}>
          <option value="">— make king? —</option>
          {/* A governor over the provinces he governs (never the court's city), or a person at court over a province of ours. */}
          {crownable.map((id) => (
            <option key={id} value={id}>
              {name(id)} (of {governs(id).map(provinceName).join(", ")})
            </option>
          ))}
          {ready
            .filter((x) => x.ours && !v.crowning.includes(x.id) && !crownable.includes(x.id))
            .map((x) => (
              <option key={`court-${x.id}`} value={x.id}>
                {x.name} (at your court)
              </option>
            ))}
        </select>
        {king.person !== "" && !crownable.includes(king.person) && (
          <select value={king.land} onChange={(e) => setKing({ ...king, land: e.target.value })}>
            <option value="">— of which land? —</option>
            {[...v.owner]
              .filter(([id, o]) => o === me && id !== v.courtAt && !v.governors.some((g) => g.province === id))
              .map(([id]) => id)
              .sort(byName)
              .map((id) => (
                <option key={id} value={id}>
                  {provinceName(id)}
                </option>
              ))}
          </select>
        )}
        <input type="number" min={0} placeholder="tribute a year" value={king.tribute} onChange={(e) => setKing({ ...king, tribute: e.target.value })} style={{ width: "7rem" }} />
        <input type="number" min={0} placeholder="price" value={king.price} onChange={(e) => setKing({ ...king, price: e.target.value })} style={{ width: "5rem" }} />
        <button
          className="small"
          disabled={king.person === "" || king.tribute === "" || (!crownable.includes(king.person) && king.land === "")}
          onClick={() =>
            add(
              crown(
                king.person,
                crownable.includes(king.person) ? governs(king.person) : [king.land],
                Math.max(0, Math.floor(Number(king.tribute))),
                Math.max(0, Math.floor(Number(king.price || 0))),
              ),
            )
          }
        >
          Grant the kingship
        </button>
      </div>
      {v.crowning.length > 0 && <small>A kingship offered, the answer not yet come: {v.crowning.map(name).join(", ")}.</small>}
      {/* Item 17++: provinces that look to you, declared for you by their people or ceded to you, taken up or refused. */}
      {v.declared.map((d, i) => (
        <div id={arrivalId("Declaration", i)} key={`decl-${d.province}`} className="row" style={{ gap: ".3rem" }}>
          <small>
            {provinceName(d.province)}: {d.from !== null ? `ceded to you by ${powerName(d.from)}` : "its people declare for you"}
            {d.takenUp ? "; taken up, it answers to you as the season turns if they still accept you." : ""}
          </small>
          {!d.takenUp && (
            <>
              <button className="small" onClick={() => add(answer(d.province, true))}>
                Take it up
              </button>
              <button className="small" onClick={() => add(answer(d.province, false))}>
                Refuse it
              </button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
