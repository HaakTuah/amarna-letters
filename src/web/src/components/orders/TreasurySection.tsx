import {
  assay,
  caravan,
  feed,
  send,
  harbourOf,
  priceForTen,
  ship,
  toll,
  trade,
  TradeData,
  purchase,
  sell,
  demand,
  census,
  welcome,
  deport,
  expel,
  returnRunaways,
  cede,
  build,
  PoliceMenPerLevel,
  WorkKindValues,
  WorksData,
  workLevelText,
  workName,
  type WorkKind,
  giftUnit,
  raise,
  sally,
  raze,
  type Order,
  type Power,
  type SeatView,
  type UnitKind,
} from "@amarna/engine";
import { censusDate } from "../../ui/census-date.ts";
import { about, counted, powerName, provinceName, shekels, thousands, when } from "../../ui/format.ts";
import { otherRealmName } from "../../ui/names.ts";
import { byName } from "../../ui/order-draft.ts";
import { map } from "./form.ts";
import type { OrdersContext } from "./use-orders.ts";

// Changing origin removes that province from the destination menu.
const destination = (from: string, to: string): string => from === to ? "" : to;

const canTransfer = (what: string, to: string): boolean => what !== "" && to !== "";

function peoplePlaces(v: SeatView, action: string): string[] {
  return v.provinces.filter((x) => {
    if (action === "deport") return map().get(x.province).home !== v.power;
    if (action === "expel") return v.sieges.some((s) => s.province === x.province);
    if (action === "returnRunaways") return x.runaways.size > 0;
    return x.loose > 0;
  }).map((x) => x.province);
}

function peopleOrder(v: SeatView, peopleAction: string, previous: string) {
  const peopleAt = peoplePlaces(v, peopleAction).includes(previous) ? previous : "";
  return { peopleAction, peopleAt, peopleTo: "" };
}

const peopleTarget = { minHeight: 44 };

function peopleLabel(action: string) {
  if (action === "welcome") return { title: "People · Welcome", add: "Add welcome" };
  if (action === "returnRunaways") return { title: "People · Return runaways", add: "Add return" };
  return { title: "People", add: action === "deport" ? "Add deportation" : "Add expulsion" };
}

function returnTo(king: string) {
  const name = powerName(king as Power);
  const other = otherRealmName(king as Power);
  return other ? `${name} (${other})` : name;
}

function peopleCensus(v: SeatView, x: SeatView["provinces"][number]) {
  if (x.counted === null) return "never counted";
  const age = v.turn - x.counted;
  const date = censusDate(x.counted, v.turn, v.power, "in ");
  const count = (n: number) => n === 0 ? "0" : counted(n, age);
  return `counted ${date}${x.counted < 1 ? " · very rough estimate" : ""} · ${count(x.loose)} loose, ${count(x.settled)} settled`;
}

function peopleFacts({ v, f }: OrdersContext) {
  const x = v.provinces.find((p) => p.province === f.peopleAt);
  if (!x) return null;
  const place = provinceName(x.province);
  const land = (
    <span className="muted">
      {place} · {peopleCensus(v, x)}. Land capacity is {thousands(x.room)} in all. Free space now is unknown.
    </span>
  );
  const n = x.runaways.tryGet(f.peopleTo);
  const date = x.reported === null ? "this season" : x.reported === 0 ? "at the start" : `in ${when(x.reported, v.power)}`;
  return (
    <div role="status" style={{ width: "100%", overflowWrap: "anywhere" }}>
      {f.peopleAction === "welcome" && (
        <div>Settle loose people across the province, including runaways, as space allows when the order arrives.</div>
      )}
      {f.peopleAction === "returnRunaways" ? (
        <>
          {n === undefined ? (
            <div>Choose among the runaways reported in {place} {date}.</div>
          ) : (
            <div><strong>{thousands(n)} {n === 1 ? "runaway" : "runaways"} from {returnTo(f.peopleTo)}</strong> reported in {place} {date} as still loose. Crossings are counted separately. This count sets no limit.</div>
          )}
          <div>A treaty alone sends no one back. Your order covers all this ruler’s runaways still loose here when it arrives. Of those sent by road, fewer may reach home.</div>
          <details><summary style={{ ...peopleTarget, lineHeight: "2.75rem" }}>Census and land</summary>{land}</details>
        </>
      ) : land}
    </div>
  );
}

function tradeOrder({ draft, f }: OrdersContext): Order | null {
  if (f.tradeFrom === "" || f.tradeTo === "") return null;
  const grain = Math.max(0, Math.floor(Number(f.tradeGrain) || 0));
  const gold = f.tradeAction === "shipDeliver" ? 0 : Math.max(0, Math.floor(Number(f.tradeGold) || 0));
  if (f.tradeAction === "trade" || f.tradeAction === "smuggle") return trade(f.tradeFrom, f.tradeTo, grain, gold, f.tradeAction === "smuggle");
  const fleet = draft.fleetFor(f.tradeFrom);
  return fleet === null ? null : ship(fleet, f.tradeFrom, f.tradeTo, grain, gold, f.tradeAction === "shipTrade");
}

/** The orders panel's Treasury and land. */
export function TreasurySection({ c }: { c: OrdersContext }) {
  const { draft, v, me, f, set, others, add, price, sallying } = c;
  const cargo = tradeOrder(c);
  // What an army of yours in another's land could raze there, as your eyes see it standing (item 15).
  const razing = v.units
    .filter((u) => {
      const holder = v.owner.getOrDefault(u.province, null);
      return u.power === me && u.kind === "Army" && holder !== null && holder !== me;
    })
    .flatMap((u) =>
      v.worksSeen
        .filter((w) => w.province === u.province && w.level > 0 && (["Roads", "Stations", "Harbour", "Water"] as string[]).includes(w.kind))
        .map((w) => ({ key: `${u.province}|${w.kind}`, unit: u.province, kind: w.kind, label: `In ${provinceName(u.province)}: a level of its ${workName(w.kind)} (level ${w.level})` })),
    )
    .sort((a, b) => a.label.localeCompare(b.label));
  return (
    <>
    <div className="section" id="orders-treasury">
      <h3>Treasury and land</h3>
      <div className="row">
        <select value={f.raiseAt} onChange={(e) => set({ raiseAt: e.target.value })}>
          <option value="">Raise troops in…</option>
          {map()
            .homeOf(me)
            .filter((p) => v.owner.tryGet(p.id) === me && v.units.every((u) => u.province !== p.id))
            .map((p) => (
              <option key={p.id} value={p.id}>
                {provinceName(p.id)}
              </option>
            ))}
        </select>
        <select value={f.raiseKind} onChange={(e) => set({ raiseKind: e.target.value })}>
          <option value="Army">army ({shekels(price("army"))})</option>
          <option value="Fleet">fleet ({shekels(price("fleet"))})</option>
        </select>
        <input type="number" min={1} max={100} placeholder="share %" title="Leave it empty for a full unit, or give a share of the men of fighting age at home (a province hides more of them the older its count)." value={f.raiseShare} onChange={(e) => set({ raiseShare: e.target.value })} style={{ width: "5rem" }} />
        <button
          className="small"
          disabled={f.raiseAt === "" || (f.raiseShare !== "" && !(Number(f.raiseShare) >= 1 && Number(f.raiseShare) <= 100))}
          onClick={() => add(raise(f.raiseAt, f.raiseKind as UnitKind, null, f.raiseShare === "" ? null : Math.floor(Number(f.raiseShare))))}
        >
          Add
        </button>
      </div>
      {/* Building (item 15): walls, roads, relay stations, a harbour, police or water works, the level to keep in a province
          of ours, paid in gold or by corvée. It stands until changed; above what stands a project raises it over the seasons. */}
      <div className="row" style={{ marginTop: ".4rem" }}>
        <select value={f.buildAt} onChange={(e) => set({ buildAt: e.target.value })}>
          <option value="">Build or keep in…</option>
          {[...v.owner]
            .filter(([, o]) => o === me)
            .map(([id]) => id)
            .sort(byName)
            .map((id) => (
              <option key={id} value={id}>
                {provinceName(id)}
              </option>
            ))}
        </select>
        <select value={f.buildKind} onChange={(e) => set({ buildKind: e.target.value })}>
          {WorkKindValues.map((k) => {
            const w = v.works.find((x) => x.kind === k && x.province === f.buildAt);
            return (
              <option key={k} value={k}>
                {workName(k)} (now {workLevelText(k, w?.level ?? 0)})
              </option>
            );
          })}
        </select>
        <input type="number" min={0} max={WorksData[f.buildKind as WorkKind].most * (f.buildKind === "Policing" ? PoliceMenPerLevel : 1)} style={{ width: "5em" }} value={f.buildLevel} onChange={(e) => set({ buildLevel: Number(e.target.value) })} title={f.buildKind === "Policing" ? "men" : "level to keep"} />
        <label>
          <input type="checkbox" checked={f.buildLabour} onChange={(e) => set({ buildLabour: e.target.checked })} /> by corvée
        </label>
        {f.buildLabour && (
          <input
            type="number"
            min={1}
            max={100}
            style={{ width: "6em" }}
            placeholder="share %"
            value={f.buildShare}
            onChange={(e) => set({ buildShare: e.target.value })}
            title="a share of the men of fighting age at home, in percent; empty for the men the work needs"
          />
        )}
        <button
          className="small"
          disabled={f.buildAt === ""}
          onClick={() => add(build(f.buildAt, f.buildKind as WorkKind, f.buildKind === "Policing" ? Math.round(f.buildLevel / PoliceMenPerLevel) : f.buildLevel, f.buildLabour, f.buildLabour && f.buildShare !== "" ? Math.min(100, Math.max(1, Math.floor(Number(f.buildShare)))) : null))}
        >
          Add
        </button>
      </div>
      {f.buildAt !== "" && (
        <p className="muted">
          <small>
            {v.works
              .filter((w) => w.province === f.buildAt)
              .map((w) => `${workName(w.kind)} ${workLevelText(w.kind, w.level)}${w.keep > w.level ? `, building to ${workLevelText(w.kind, w.keep)} (${w.progress} of ${w.seasons} seasons)` : w.keep < w.level ? `, kept at ${workLevelText(w.kind, w.keep)}` : ""}${w.labour ? " by corvée" : " in gold"}`)
              .join("; ") || "Nothing stands here."}
          </small>
        </p>
      )}
      {/* Grain (item 9+a): sell or buy at a province's own market, hand it to its town, or send a caravan with it. */}
      <div className="row" style={{ marginTop: ".4rem" }}>
        <select value={f.grainAction} onChange={(e) => set({ grainAction: e.target.value })}>
          <option value="sell">Sell grain</option>
          <option value="purchase">Buy grain</option>
          <option value="feed">Feed the town</option>
          <option value="feedOwn">Feed the town in your own name</option>
          <option value="caravan">Send a caravan</option>
          <option value="share">Ask a share of the harvest</option>
          <option value="amount">Ask an amount of grain</option>
          <option value="census">Send scribes to count it</option>
          <option value="send">Send gold to its coffer (far provinces)</option>
        </select>
        <select value={f.grainAt} onChange={(e) => set({ grainAt: e.target.value, grainTo: destination(e.target.value, f.grainTo) })}>
          <option value="">{f.grainAction === "caravan" ? "from…" : "at…"}</option>
          {v.provinces
            .map((x) => x.province)
            .sort(byName)
            .map((id) => {
              const x = v.provinces.find((y) => y.province === id)!;
              return (
                <option key={id} value={id}>
                  {f.grainAction === "census"
                    ? `${provinceName(id)} (${x.counted === null ? "never counted" : `counted ${censusDate(x.counted, v.turn, me)}`}${v.counting.includes(id) ? ", scribes out" : ""})`
                    : f.grainAction === "send"
                      ? `${provinceName(id)} (${!v.far.includes(id) ? "within your couriers' season: the treasury pays there" : `coffer ${shekels(x.coffer)}${x.owed > 0 ? `, owing ${shekels(x.owed)}` : ""}${x.reported !== null ? ` as reported ${when(x.reported, me)}` : ""}`})`
                      : f.grainAction === "share" || f.grainAction === "amount"
                      ? `${provinceName(id)} (asked ${x.amount !== null ? `${x.amount} a season` : `${x.share}%`}, ${x.counted === null ? "never counted" : `harvest ${counted(x.harvest, v.turn - x.counted)} as counted ${censusDate(x.counted, v.turn, me)}`}${v.counting.includes(id) ? ", scribes out" : ""}, ${x.fed < 1000 ? `ate ${Math.round(x.fed / 10)}% of its need` : "fed"})`
                      : `${provinceName(id)} (stores about ${about(x.stores)} of ${x.capacity}; ${x.stock} in its market at ${shekels(priceForTen(x.price))} for ten measures; its people's purse ${shekels(x.purse)})`}
                </option>
              );
            })}
        </select>
        {f.grainAction === "caravan" && (
          <select value={f.grainTo} onChange={(e) => set({ grainTo: e.target.value })}>
            <option value="">to…</option>
            {[...new Set([...v.provinces.map((x) => x.province), ...v.units.filter((u) => u.power === me && !map().get(u.province).isSea).map((u) => u.province)])]
              .filter((id) => id !== f.grainAt)
              .sort(byName)
              .map((id) => (
                <option key={id} value={id}>
                  {provinceName(id)}
                </option>
              ))}
          </select>
        )}
        {f.grainAction !== "census" && (
          <input type="number" min={f.grainAction === "share" || f.grainAction === "amount" ? 0 : 1} placeholder={f.grainAction === "share" ? "percent" : f.grainAction === "amount" ? "a season" : f.grainAction === "send" ? "shekels" : "measures"} value={f.grainAmount} onChange={(e) => set({ grainAmount: e.target.value })} style={{ width: "6rem" }} />
        )}
        <button
          className="small"
          disabled={
            f.grainAt === "" ||
            (f.grainAction !== "census" && (f.grainAmount === "" || !(Number(f.grainAmount) > 0 || ((f.grainAction === "share" || f.grainAction === "amount") && Number(f.grainAmount) === 0)))) ||
            (f.grainAction === "caravan" && f.grainTo === "")
          }
          onClick={() => {
            const n = Math.floor(Number(f.grainAmount));
            add(
              f.grainAction === "sell"
                ? sell(f.grainAt, n)
                : f.grainAction === "purchase"
                  ? purchase(f.grainAt, n)
                  : f.grainAction === "feed" || f.grainAction === "feedOwn"
                    ? feed(f.grainAt, n, f.grainAction === "feedOwn")
                    : f.grainAction === "share" || f.grainAction === "amount"
                      ? demand(f.grainAction, n, f.grainAt)
                      : f.grainAction === "census"
                        ? census(f.grainAt)
                        : f.grainAction === "send"
                          ? send(f.grainAt, n)
                          : caravan(f.grainAt, f.grainTo, n),
            );
          }}
        >
          Add
        </button>
      </div>
      <h4 id="orders-people" tabIndex={-1}>{peopleLabel(f.peopleAction).title}</h4>
      <div className="row" role="group" aria-labelledby="orders-people">
        <select aria-label="People order" style={peopleTarget} value={f.peopleAction} onChange={(e) => set(peopleOrder(v, e.target.value, f.peopleAt))}>
          <option value="welcome">Settle the loose men</option>
          <option value="returnRunaways">Send runaways back</option>
          <option value="deport">Deport people</option>
          <option value="expel">Put out the mouths that cannot fight</option>
        </select>
        <select aria-label="Province" style={peopleTarget} value={f.peopleAt} onChange={(e) => set({ peopleAt: e.target.value, peopleTo: "" })}>
          <option value="">{f.peopleAction === "deport" ? "From province…" : "In province…"}</option>
          {peoplePlaces(v, f.peopleAction)
            .sort(byName)
            .map((id) => <option key={id} value={id}>{provinceName(id)}</option>)}
        </select>
        {f.peopleAction === "deport" && (
          <select aria-label="Destination province" style={peopleTarget} value={f.peopleTo} onChange={(e) => set({ peopleTo: e.target.value })}>
            <option value="">to…</option>
            {v.provinces
              .map((x) => x.province)
              .filter((id) => id !== f.peopleAt)
              .sort(byName)
              .map((id) => (
                <option key={id} value={id}>
                  {provinceName(id)}
                </option>
              ))}
          </select>
        )}
        {f.peopleAction === "returnRunaways" && (
          <select aria-label="Return runaways to" style={peopleTarget} value={f.peopleTo} onChange={(e) => set({ peopleTo: e.target.value })}>
            <option value="">Return to…</option>
            {[...(v.provinces.find((x) => x.province === f.peopleAt)?.runaways.entries() ?? [])].map(([k, n]) => (
              <option key={k} value={k}>
                {returnTo(k)} · {thousands(n)}
              </option>
            ))}
          </select>
        )}
        {f.peopleAction === "expel" && <input type="number" min={1} max={100} aria-label="Percent to put out" placeholder="%" value={f.peopleAmount} onChange={(e) => set({ peopleAmount: e.target.value })} style={{ ...peopleTarget, width: "5rem" }} />}
        {f.peopleAction === "deport" && <input type="number" min={1} aria-label="People to deport" placeholder="people" value={f.peopleAmount} onChange={(e) => set({ peopleAmount: e.target.value })} style={{ ...peopleTarget, width: "6rem" }} />}
        {peopleFacts(c)}
        <button
          style={peopleTarget}
          disabled={f.peopleAt === "" || ((f.peopleAction === "deport" || f.peopleAction === "returnRunaways") && f.peopleTo === "") || ((f.peopleAction === "deport" || f.peopleAction === "expel") && !(Number(f.peopleAmount) > 0))}
          onClick={() =>
            add(
              f.peopleAction === "welcome"
                ? welcome(f.peopleAt)
                : f.peopleAction === "expel"
                  ? expel(f.peopleAt, Math.min(100, Math.floor(Number(f.peopleAmount))))
                  : f.peopleAction === "deport"
                    ? deport(f.peopleAt, f.peopleTo, Math.floor(Number(f.peopleAmount)))
                    : returnRunaways(f.peopleAt, f.peopleTo as Power),
            )
          }
        >
          {peopleLabel(f.peopleAction).add}
        </button>
      </div>
      {/* Trade abroad (item 9+b): a caravan or a smuggler to a foreign market, or a fleet in cargo service. */}
      <div className="row" style={{ marginTop: ".4rem" }}>
        <select value={f.tradeAction} onChange={(e) => set({ tradeAction: e.target.value, tradeFrom: "", tradeTo: "" })}>
          <option value="trade">Trade abroad by caravan</option>
          <option value="smuggle">Smuggle abroad</option>
          <option value="shipTrade">Trade abroad by ship</option>
          <option value="shipDeliver">Ship grain to</option>
        </select>
        <select value={f.tradeFrom} onChange={(e) => set({ tradeFrom: e.target.value, tradeTo: destination(e.target.value, f.tradeTo) })}>
          <option value="">from…</option>
          {v.provinces
            .map((x) => x.province)
            .filter((id) => !f.tradeAction.startsWith("ship") || draft.fleetFor(id) !== null)
            .sort(byName)
            .map((id) => (
              <option key={id} value={id}>
                {provinceName(id)} (stores about {about(v.provinces.find((y) => y.province === id)!.stores)})
              </option>
            ))}
        </select>
        <select value={f.tradeTo} onChange={(e) => set({ tradeTo: e.target.value })}>
          <option value="">to…</option>
          {map().landProvinces
            .filter((x) => !x.kingless && x.id !== f.tradeFrom && (f.tradeAction === "shipDeliver" || !v.provinces.some((y) => y.province === x.id)) && (!f.tradeAction.startsWith("ship") || harbourOf(x) > 0))
            .map((x) => x.id)
            .sort(byName)
            .map((id) => {
              const seen = v.markets.tryGet(id);
              return (
                <option key={id} value={id}>
                  {provinceName(id)}
                  {seen !== undefined ? ` (${shekels(priceForTen(seen.price))} for ten, purse ${shekels(seen.purse)}, seen season ${seen.turn})` : ""}
                </option>
              );
            })}
        </select>
        <input type="number" min={0} max={f.tradeAction.startsWith("ship") ? TradeData.shipCapacity : undefined} placeholder="measures" value={f.tradeGrain} onChange={(e) => set({ tradeGrain: e.target.value })} style={{ width: "6rem" }} />
        {f.tradeAction !== "shipDeliver" && <input type="number" min={0} placeholder="gold to buy with" value={f.tradeGold} onChange={(e) => set({ tradeGold: e.target.value })} style={{ width: "7rem" }} />}
        <button
          className="small"
          disabled={cargo === null || !(Math.max(0, Number(f.tradeGrain) || 0) + (f.tradeAction === "shipDeliver" ? 0 : Math.max(0, Number(f.tradeGold) || 0)) > 0)}
          onClick={() => cargo !== null && add(cargo)}
        >
          Add
        </button>
      </div>
      {/* Tolls (item 9+b): a percent of the goods entering your land, for everyone or one partner, in all your land or one province. */}
      <div className="row" style={{ marginTop: ".4rem" }}>
        <span>Toll</span>
        <input type="number" min={0} max={TradeData.tollMost} placeholder="%" value={f.tollPercent} onChange={(e) => set({ tollPercent: e.target.value })} style={{ width: "4rem" }} />
        <select value={f.tollPartner} onChange={(e) => set({ tollPartner: e.target.value })}>
          <option value="">on everyone</option>
          {others.map((p) => (
            <option key={p} value={p}>
              on {p}
            </option>
          ))}
        </select>
        <select value={f.tollAt} onChange={(e) => set({ tollAt: e.target.value })}>
          <option value="">in all your land</option>
          {v.provinces
            .map((x) => x.province)
            .sort(byName)
            .map((id) => (
              <option key={id} value={id}>
                at {provinceName(id)}
              </option>
            ))}
        </select>
        <button
          className="small"
          disabled={f.tollPercent.trim() === "" || !(Number(f.tollPercent) >= 0 && Number(f.tollPercent) <= TradeData.tollMost)}
          onClick={() => add(toll(Math.floor(Number(f.tollPercent)), f.tollPartner === "" ? null : (f.tollPartner as Power), f.tollAt === "" ? null : f.tollAt))}
        >
          Add
        </button>
        {v.tolls.length > 0 && (
          <span className="muted">
            {" "}
            Known: {v.tolls.map((t) => `${powerName(t.holder)} ${t.percent}%${t.partner !== null ? ` on ${powerName(t.partner)}` : ""}${t.province !== null ? ` at ${provinceName(t.province)}` : ""}`).join("; ")}
          </span>
        )}
      </div>
      {sallying.length > 0 && (
        // A sally (the siege package): the walls of a city with foreign troops within them support one attack on them, for +1.
        <div className="row" style={{ marginTop: ".4rem" }}>
          <select value={f.sallyCity} onChange={(e) => set({ sallyCity: e.target.value, sallyFrom: "" })}>
            <option value="">Sally from the walls of…</option>
            {sallying.map((c) => (
              <option key={c} value={c}>
                {provinceName(c)}
              </option>
            ))}
          </select>
          {f.sallyCity !== "" && (
            <select value={f.sallyFrom} onChange={(e) => set({ sallyFrom: e.target.value })}>
              <option value="">supporting the attack from…</option>
              {[...new Set(map().neighbors(f.sallyCity))].sort(byName).map((n) => (
                <option key={n} value={n}>
                  {provinceName(n)}
                </option>
              ))}
            </select>
          )}
          <button className="small" disabled={f.sallyCity === "" || f.sallyFrom === ""} onClick={() => add(sally(f.sallyCity, f.sallyFrom))}>
            Add
          </button>
        </div>
      )}
      {razing.length > 0 && (
        // Item 15: an army of yours standing in another's land may raze a level of what stands there.
        <div className="row" style={{ marginTop: ".4rem" }}>
          <select
            value=""
            onChange={(e) => {
              const r = razing.find((x) => x.key === e.target.value);
              if (r !== undefined) add(raze(r.unit, r.kind));
            }}
          >
            <option value="">Raze what stands where your army is…</option>
            {razing.map((r) => (
              <option key={r.key} value={r.key}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="row" style={{ marginTop: ".4rem" }}>
        <select value={f.cedeWhat} onChange={(e) => set({ cedeWhat: e.target.value })}>
          <option value="">Cede a province…</option>
          {[...v.owner]
            .filter(([, o]) => o === me)
            .map(([id]) => id)
            .sort(byName)
            .map((id) => (
              <option key={id} value={id}>
                {provinceName(id)}
              </option>
            ))}
        </select>
        <select value={f.cedeTo} onChange={(e) => set({ cedeTo: e.target.value })}>
          {others.map((p) => (
            <option key={p} value={p}>
              to {powerName(p)}
            </option>
          ))}
        </select>
        <button className="small" disabled={!canTransfer(f.cedeWhat, f.cedeTo)} onClick={() => add(cede(f.cedeWhat, f.cedeTo as Power))}>
          Add
        </button>
      </div>
      <div className="row" style={{ marginTop: ".4rem" }}>
        <select value={f.giftUnit} onChange={(e) => set({ giftUnit: e.target.value })}>
          <option value="">Give troops…</option>
          {[...draft.units.keys()].map((at) => (
            <option key={at} value={at}>
              {provinceName(at)}
            </option>
          ))}
        </select>
        <select value={f.giftTo} onChange={(e) => set({ giftTo: e.target.value })}>
          {others.map((p) => (
            <option key={p} value={p}>
              to {powerName(p)}
            </option>
          ))}
        </select>
        <button className="small" disabled={!canTransfer(f.giftUnit, f.giftTo)} onClick={() => add(giftUnit(f.giftUnit, f.giftTo as Power))}>
          Add
        </button>
      </div>
      {v.unassayedGold.map((lot) => (
        <div className="row" style={{ marginTop: ".4rem" }} key={lot.id}>
          <small>
            {shekels(lot.weighed)} from {powerName(lot.from)} (inventory said {shekels(lot.stated)}), not yet assayed
          </small>
          <button className="small" onClick={() => add(assay(lot.id))}>
            Assay ({shekels(price("assay"))})
          </button>
        </div>
      ))}
    </div>
    </>
  );
}
