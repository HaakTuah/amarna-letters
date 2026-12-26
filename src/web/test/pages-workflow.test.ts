// #1099. Draft previews must leave verification expected. A ready check needs all work the change selects.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { expect, it } from "vitest";

const load = createRequire(import.meta.url);
const { parseYaml } = load("../../../core/scripts/parse-yaml.mjs");
const { gitExec } = load("../../../core/scripts/git-entry.mjs");
const { gitEnv } = load("../../../core/scripts/revision.mjs");
const { RETRIED } = load("../../../core/scripts/removal-retries.mjs");
const { absolutePath, fill, holds, runWorkflow } = load("../../../core/scripts/workflow-run.mjs");
const pages = parseYaml(readFileSync(new URL("../../../.github/workflows/pages.yml", import.meta.url), "utf8"), { strict: true });
const { jobs } = pages;
const ok = { failed: false };
const main = { github: { event_name: "push", event: {}, ref: "refs/heads/main", workflow: pages.name } };
const pr = (action: string, draft?: boolean) => ({
  github: {
    ...main.github, event_name: "pull_request", event: { action, number: 7, pull_request: { draft } },
    ref: action === "closed" ? main.github.ref : "refs/pull/7/merge",
  },
});

it("starts fresh verification at readiness and later pushes, keeping previews and close apart from main", () => {
  const actions = ["opened", "synchronize", "reopened"];
  expect(pages.on.pull_request.types).toEqual(expect.arrayContaining([...actions, "ready_for_review", "converted_to_draft", "closed"]));
  const open = [...actions, "ready_for_review"].map(action => pr(action, false));
  const closed = pr("closed", false);
  const preview: object[] = [...actions.map(action => pr(action, true)), pr("converted_to_draft", true), pr("synchronize"), closed];
  const group = (ctx: object) => fill(pages.concurrency.group, ctx, ok);
  for (const ctx of [...preview, ...open, main]) {
    const verify = !preview.includes(ctx);
    expect(group(ctx)).toBe(ctx === main ? group(main) : group(open[0]));
    expect(fill(pages.concurrency["cancel-in-progress"], ctx, ok)).toBe(String(ctx !== main));
    expect(holds(jobs.changes.if, ctx, ok)).toBe(verify);
    for (const cancelled of [false, true]) expect(holds(jobs.gate.if, ctx, { failed: true, cancelled })).toBe(verify);
    expect(holds(jobs.site.if, ctx, ok)).toBe(true);
    const site = [...jobs.site.steps].filter(step => holds(step.if, ctx, ok));
    expect(site.some(step => step.name === "Build")).toBe(ctx !== closed);
    expect(site.at(-1).with.name).toBe(ctx === main ? "site" : "preview");
    const needs = Object.fromEntries(jobs.publish.needs.map((id: string) => [id, { result: "success" }]));
    expect(holds(jobs.publish.if, { ...ctx, needs }, ok)).toBe(ctx === main);
    for (const [id, required] of [["site", "build"], ["browser", "smoke"], ["gate", "checks"]]) {
      expect(fill(jobs[id].name ?? id, ctx, ok) === required).toBe(verify);
    }
    for (const id of ["lint", "test", "copy", "browser"]) {
      expect(jobs[id].needs).toBe("changes");
      if (!verify) expect(holds(jobs[id].if, { ...ctx, needs: { changes: {} } }, { failed: true })).toBe(false);
    }
  }
  expect(group(main)).not.toBe(group(open[0]));
  expect(jobs.test.strategy.matrix.shard).toEqual([1, 2, 3, 4]);
});

const lock = "core/.packages/package-lock.json";
const idle = { code: "false", copy: "false", web: "false" };
const copy = { ...idle, copy: "true" };
it.each([
  { files: ["docs/notes.md", "core/.packages/parser/package-lock.json"], want: idle },
  { files: ["core/scripts/parse-yaml.mjs"], want: copy },
  { files: [lock], want: copy },
  { files: [lock, "core/.packages/package.json", "core-manifest.md"], want: copy },
  { files: [lock, "src/web/src/app.ts"], want: { code: "true", copy: "false", web: "true" } },
])("selects the required checks for $files", ({ files, want }) => {
  // Run just the changes job's own shell against an isolated checkout.
  const repo = mkdtempSync(resolve(tmpdir(), "amarna-pages-"));
  try {
    const base = gitEnv({ PATH: absolutePath(process.env.PATH ?? process.env.Path), HOME: repo, GIT_CEILING_DIRECTORIES: dirname(repo) });
    const git = (...args: string[]) => gitExec(args, { cwd: repo, env: base });
    const commit = () => git("-c", "user.name=test", "-c", "user.email=test@example.invalid", "commit", "-qm", "fixture", "--allow-empty");
    git("init", "-q", "-b", "main");
    commit();
    for (const file of files) {
      const path = join(repo, file);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, "changed\n");
    }
    git("add", "-A");
    commit();
    const [job] = runWorkflow(JSON.stringify({ jobs: { changes: jobs.changes } }), {
      github: { ...main.github, event: { before: "HEAD^" } }, base, temp: repo,
      workspace: () => repo, uses: { "actions/checkout": () => {} },
    });
    expect(job.passed, job.steps.at(-1)?.out).toBe(true);
    expect(job.declared).toEqual(want);
  } finally {
    rmSync(repo, { recursive: true, force: true, ...RETRIED });
  }
});

it("requires exactly the selected work, including the actual browser step for app changes", () => {
  const { gate, browser } = jobs;
  expect(gate, "the gate needs an ID distinct from the required name").toBeDefined();
  expect([...browser.steps].find(step => step.id === "smoke")?.run).toContain("node src/web/smoke.mjs");
  const [pass, reject] = gate.steps;
  const success = { result: "success" }, skipped = { result: "skipped" };
  expect(reject.run).toMatch(/^exit 1$/m);
  const selections = [
    [true, false, true], [true, false, false], [false, true, false], [false, false, false],
    [true, true, false], [false, false, true], // conflicting classifications
  ];
  for (const [code, copy, web] of selections) {
    const outputs = { code: String(code), copy: String(copy), web: String(web) };
    const steps = { smoke: { outcome: web ? "success" : "skipped" }, unaffected: { outcome: web ? "skipped" : "success" } };
    const proof = fill(browser.outputs.proof, { steps }, ok);
    const needs = {
      changes: { ...success, outputs }, lint: code ? success : skipped, test: code ? success : skipped,
      copy: copy ? success : skipped, site: success, browser: { ...success, outputs: { proof } },
    };
    expect([...gate.needs].sort()).toEqual(Object.keys(needs).sort());
    const accepted = (actual: object, cancelled = false) => {
      const state = { failed: false, cancelled };
      const outcome = holds(pass.if, { needs: actual }, state) ? "success" : "skipped";
      return !holds(reject.if, { steps: { [pass.id]: { outcome } } }, state);
    };
    if ((code && copy) || (web && !code)) {
      expect(accepted(needs)).toBe(false);
      continue;
    }
    for (const id of ["lint", "test", "copy", "browser"]) {
      expect(holds(jobs[id].if, { needs }, ok)).toBe(id === "browser" || (id === "copy" ? copy : code));
    }
    for (const step of browser.steps) expect(holds(step.if, { needs }, ok)).toBe(step.id === "unaffected" ? !web : web);
    expect(accepted(needs)).toBe(true);
    expect(accepted(needs, true)).toBe(false);
    for (const [id, job] of Object.entries(needs)) {
      for (const result of ["success", "failure", "cancelled", "skipped", ""]) {
        if (result !== job.result) expect(accepted({ ...needs, [id]: { ...job, result } }), id + " " + result).toBe(false);
      }
    }
    for (const field of Object.keys(outputs)) {
      const changes = { ...success, outputs: { ...outputs, [field]: "" } };
      expect(accepted({ ...needs, changes })).toBe(false);
    }
    expect(accepted({ ...needs, browser: success })).toBe(false);
    const absent = { outcome: "skipped" };
    const missing = fill(browser.outputs.proof, { steps: { smoke: absent, unaffected: absent } }, ok);
    expect(accepted({ ...needs, browser: { ...success, outputs: { proof: missing } } })).toBe(false);
  }
});
