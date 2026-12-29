import { NewsKinds, newHostReply, type AudienceView, type ClauseKind, type HostReply, type Power } from "@amarna/engine";

/** The partly filled clause is separate from the ones already added. It never goes into a reply on its own. */
export function clauseDraft(turn: number, kind: ClauseKind = "wellWishes") {
  return { kind, king: "" as Power | "", province: "", into: "", season: turn + 2, gold: 0, answers: "peace" as ClauseKind };
}

export class AudienceDraft {
  readonly reply = newHostReply({ end: true });
  readonly answer;
  readonly tablet;
  readonly news;

  constructor(turn: number) {
    this.answer = clauseDraft(turn);
    this.tablet = clauseDraft(turn);
    this.news = clauseDraft(turn, NewsKinds[0]);
  }

  get endsAudience(): boolean {
    return this.reply.end || this.reply.detain;
  }

  asksForNews(structured: boolean): boolean {
    return structured && this.reply.bribe > 0;
  }

  tablets(a: AudienceView) {
    const { sealProposal, counter } = this.reply;
    return {
      sealProposal: a.proposal !== null && !a.proposalSealed && sealProposal,
      counter: a.sealCarried && counter?.clauses.length ? counter : null,
    };
  }

  build(structured: boolean, a: AudienceView): HostReply {
    const { speech, clauses, bribe, bribeAsk, bribeClauses, jobOffer, detain, goldBack, goldBackPurity } = this.reply;
    return newHostReply({
      speech: structured ? "" : speech.trim(),
      clauses,
      bribe: Math.max(0, bribe),
      bribeAsk: structured ? "" : bribeAsk.trim(),
      bribeClauses: this.asksForNews(structured) ? bribeClauses : [],
      jobOffer: Math.max(0, jobOffer),
      detain,
      goldBack: Math.max(0, goldBack),
      goldBackPurity: Math.min(Math.max(goldBackPurity, 10), 100),
      end: this.endsAudience,
      ...this.tablets(a),
    });
  }
}
