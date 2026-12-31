import { isGreatKing, king, rulerNamed, rulerStyle, tier, type Power } from "@amarna/engine";
import { powerName } from "../ui/format.ts";

export function SeatChoice({ inGame, seat, changeSeat }: { inGame: readonly Power[]; seat: Power | null; changeSeat: (value: string) => void }) {
  return (
    <div style={{ marginTop: ".9rem" }}>
      <h2><label htmlFor="your-seat">Your seat</label></h2>
      <p id="seat-help">Watch the kings or choose a realm to give orders and answer envoys.</p>
      <select id="your-seat" aria-describedby="seat-help" style={{ minHeight: 44, textOverflow: "ellipsis" }} value={seat ?? ""} onChange={(e) => changeSeat(e.target.value)}>
        <option value="">Watch the kings (spectator)</option>
        <optgroup label={`The ${["", "one", "two", "three", "four", "five", "six", "seven"][inGame.filter(isGreatKing).length]} Great Kings (the advised start)`}>
          {inGame.filter(isGreatKing).map((p) => (
            <option key={p} value={p}>
              Play as {powerName(p)} ({tier(p).toLowerCase()})
            </option>
          ))}
        </optgroup>
        <optgroup label="A small state: harder, not the advised start">
          {inGame.filter((p) => !isGreatKing(p)).map((p) => (
            <option key={p} value={p}>
              Play as {powerName(p)}
              {rulerNamed(p) ? `, under ${king(p)}` : ""} ({rulerStyle(p) === "chief" ? "a chief's land" : "a small kingdom"})
            </option>
          ))}
        </optgroup>
      </select>
      {seat !== null && !isGreatKing(seat) && (
        <p className="muted small">
          A small state is harder: few men and little gold beside the Great Kings' armies, and Great Kings near. It plays by the same rules and is judged against its own start,
          so a {powerName(seat)} that holds out and grows can win.
        </p>
      )}
    </div>
  );
}

/** The custom table can put a person at more than one court. */
export function seatDescription(players: readonly Power[]): string {
  if (players.length === 0) return "You’ll watch the kings.";
  if (players.length === 1) return `You’ll play as ${powerName(players[0])}.`;
  return `Human players at ${players.length} courts.`;
}
