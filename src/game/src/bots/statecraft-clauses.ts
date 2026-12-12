/** How a script king answers proposals and requests in a letter, whoever wrote its words. */
import { clause, isNews, type AudienceView, type Clause, type ClauseKind, type HostReply, type Power } from "@amarna/engine";
import { Board } from "./board.ts";
import type { Brain } from "./brain.ts";
import { willing } from "./tactics.ts";
import { bestGift } from "./investment.ts";
import { clausePlays, hearNews } from "./statecraft-reading.ts";

export { ClausePlay } from "./statecraft-reading.ts";

/** How long, in seasons, a promise of support is looked ahead: further than this, nobody can plan it. */
export const SupportHorizon = 4;

const answer = (kind: "accept" | "refuse" | "counter", answers: ClauseKind, init: Partial<Clause> = {}): Clause => clause(kind, { answers, ...init });

/**
 * Reads the clauses an envoy recited at our court and answers each proposal and request among them, adding to the reply's
 * clauses (and to its words, in full press, through `say`). What it agrees to it means: the gold it sends goes home with
 * the envoy, a promised support goes into its plans, a plea for relief into its pleas.
 */
export function answerLetter(view: AudienceView, b: Board, brain: Brain, reply: HostReply, say: (s: string) => void): void {
  const me = view.host;
  if (!clausePlays(me)) return;
  const sender = view.from;
  const r = brain.rel.get(sender);
  const friend = brain.isFriend(sender) && brain.betraying !== sender;
  const p = brain.p;
  const turn = view.turn;
  const answered = new Set<ClauseKind>();
  const once = (k: ClauseKind): boolean => {
    if (answered.has(k)) return false;
    answered.add(k);
    return true;
  };
  // What the tablet we seal asks of us we grant by the seal (the audit's find 11): its words answer it as the seal does,
  // never refusing a tribute the sealed tablet records.
  const sealed = new Set<ClauseKind>(reply.sealProposal && view.proposal !== null ? view.proposal.clauses.map((x) => x.kind).filter((k) => k.startsWith("ask")) : []);
  for (const c of view.clauses) {
    if (sealed.has(c.kind)) {
      if (once(c.kind)) reply.clauses.push(answer("accept", c.kind));
      continue;
    }
    switch (c.kind) {
      case "askGold": {
        if (!once(c.kind)) break;
        const want = c.amount ?? 0;
        // A friend in need gets what pays to give him (investment.ts), up to what he asks; anyone else is refused.
        const give = friend ? Math.min(want, bestGift(b, brain, sender, brain.spareGold)) : 0;
        brain.spareGold -= give;
        if (give <= 0) reply.clauses.push(answer("refuse", "askGold"));
        else {
          reply.goldBack = Math.max(reply.goldBack, give);
          reply.clauses.push(give >= want ? answer("accept", "askGold") : answer("counter", "askGold", { amount: give }));
          say(give >= want ? `I send you the gold you ask.` : `I cannot send all you ask, but I send ${give} shekels.`);
        }
        break;
      }
      case "askTribute":
      case "askCede":
        // Script kings pay tribute only of their own accord, and give up no land to words.
        if (once(c.kind)) reply.clauses.push(answer("refuse", c.kind));
        r.trust -= 0.05;
        break;
      case "askWithdraw": {
        if (!once(c.kind)) break;
        // Granted only where it costs nothing: none of our troops stand there.
        const ours = c.province !== null && b.unitAt.tryGet(c.province)?.power === me;
        reply.clauses.push(answer(ours ? "refuse" : "accept", "askWithdraw"));
        break;
      }
      case "askHelp": {
        if (c.province === null || c.power === null) break;
        brain.pleas.set(c.province, [sender, c.power, turn]);
        if (!once(c.kind)) break;
        const will = friend && (willing(b, brain, c.power, b.leader()) || (r.allied && !brain.isFriend(c.power)));
        reply.clauses.push(answer(will ? "accept" : "refuse", "askHelp"));
        break;
      }
      case "askSupport": {
        if (!once(c.kind) || c.province === null || c.to === null || c.turn === null) break;
        const target = b.ownerOf(c.to);
        // A friend's move against a king we would fight anyway, which a troop of ours could support, within sight of planning.
        const near = b.units.some((u) => u.power === me && u.province !== c.province && Board.Sail.canMove(u.kind, u.province, c.to!));
        const ok = friend && near && c.turn - turn <= SupportHorizon && target !== me && target !== null && target !== sender && willing(b, brain, target, b.leader());
        reply.clauses.push(answer(ok ? "accept" : "refuse", "askSupport"));
        if (ok) brain.promised.push({ turn: c.turn, by: me, of: sender, from: c.province, to: c.to });
        break;
      }
      case "askOath":
        if (once(c.kind)) reply.clauses.push(answer(friend ? "accept" : "refuse", "askOath"));
        break;
      case "support":
        // A friend's promise to support our move: our plans count on it in that season.
        if (c.province !== null && c.to !== null && c.turn !== null && c.turn - turn <= SupportHorizon) {
          brain.offered.push({ turn: c.turn, by: sender, of: me, from: c.province, to: c.to });
          if (once(c.kind)) reply.clauses.push(answer("accept", "support"));
          r.trust += 0.05;
        }
        break;
      case "peace":
      case "alliance":
      case "against":
        // Proposed in words with no tablet to seal (a tablet's own is answered with its sealing): a word given back, which
        // binds nobody. Peace for any king we bear no grudge; alliance and a common foe only for a friend.
        if (view.proposal !== null || !once(c.kind)) break;
        reply.clauses.push(answer((c.kind === "peace" ? !r.hostile : friend && c.power !== me) ? "accept" : "refuse", c.kind));
        break;
      case "tribute":
      case "cede":
        if (once(c.kind)) reply.clauses.push(answer("accept", c.kind));
        r.trust += 0.05;
        break;
      case "noAttack":
        // Words of peace from a king we have no quarrel with: a little trust, less for the wary.
        if (!r.hostile) r.trust += 0.05 * (1 - p.caution);
        break;
      case "threat":
        r.grudge += 0.5 * p.pride;
        r.trust -= 0.1;
        break;
      case "grievance":
      case "brokenOath":
        // A complaint we know to be just costs us nothing to hear; one from a king we never wronged sours us a little.
        if (r.lastWeAttacked < turn - 4) r.trust -= 0.05;
        break;
      case "envoyLied":
        suspectEnvoy(brain, sender);
        break;
      case "habiru":
        if (c.power !== null && c.power !== me && brain.rel.has(c.power)) brain.rel.get(c.power).trust -= 0.1 * (1 - p.caution);
        break;
      default:
        if (isNews(c)) hearNews(c, b, brain, turn);
    }
  }
}

/** A king who says our messenger lied to him: the last envoy we sent him is let go when next at court. */
function suspectEnvoy(brain: Brain, accuser: Power): void {
  const sent = brain.lastEnvoyTo.tryGet(accuser);
  if (sent !== undefined) brain.thieves.add(sent);
}
