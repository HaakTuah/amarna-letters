/** Seed 1 ends at 29. Keep a fixed comparison window even when a build plays longer. */
export function scrubSeason(value: string | null, back: number): number {
  const target = value === null ? 28 : Number(value);
  if (!Number.isSafeInteger(target) || target < 1) throw new Error("--season must be a positive integer");
  if (!Number.isSafeInteger(back) || back < 1) throw new Error("--steps must be a positive integer");
  if (target < back) throw new Error(`cannot go ${back} seasons back from season ${target}`);
  return target;
}

/** Runs inside the page. Inspect and click together so Pause cannot turn into Replay between them.
 * The worker can finish ahead of the last frame, so a missing Pause alone does not mean the record is complete. */
export function pauseForScrub(target: number): boolean {
  const last = Number(document.querySelector<HTMLInputElement>(".slider")?.max ?? -1);
  const pause = document.querySelector<HTMLButtonElement>('button[aria-label="Pause"]');
  if (last >= target && pause) {
    pause.click();
    return true;
  }
  if (!document.querySelector('button[aria-label="Replay the seasons"]')) return false;
  if (last < target) throw new Error(`cannot scrub to season ${target}, seed 1 ended at season ${last}`);
  return true;
}

/** Between seasons Pause lets the worker finish its step. Auto-play is enabled only when the page
 * holds the season still or the worker is idle (Session.canPlay). Either way the slider can now be read. */
export function scrubPaused(): boolean {
  const play = document.querySelector<HTMLButtonElement>('button[aria-label="Auto-play"]');
  return play?.disabled === false || document.querySelector('button[aria-label="Replay the seasons"]') !== null;
}
