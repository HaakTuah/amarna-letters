// Run from the repository root. Add the game's package, layer and consumer counts to code-shape's
// cycle and hub report, using the same import reader. Each statement counts once, including re-exports.
import { posix as path } from "node:path";
import { CODE, imports, jsxIn, packageName, resolve, tokens } from "../core/scripts/code-shape.mjs";
import { gitExec } from "../core/scripts/git-entry.mjs";
import { readOwn } from "../core/scripts/own-read.mjs";

const git = (...args) => gitExec([...args, "--", ".", ":!core/"], { encoding: "utf8", maxBuffer: 1 << 28 });
const files = new Set(git("ls-files", "-z").split("\0").filter(f => CODE.includes(path.extname(f))));
const sources = [...files].filter(f => /^src\/[^/]+\/src\/.*\.tsx?$/u.test(f));
const workspace = file => file.split("/")[1];
const layer = file => file.split("/")[3];
const staticValue = imp => imp.kind !== "dynamic" && !imp.types;
const consumers = edges => new Set(edges.map(edge => edge.file)).size;
const noPackages = new Map();

function edgesOf(file) {
  return imports(tokens(readOwn(file), jsxIn(file))).map(imp => ({
    ...imp, file, target: resolve(file, imp.spec, files, noPackages),
  }));
}

// Count imports by package name, including the LLM's Node subpath. Report any relative crossings too.
function route({ file, target, spec }) {
  const from = workspace(file);
  if (spec.startsWith("@amarna/")) return from + " -> " + packageName(spec).split("/")[1];
  if (!target) return null;
  if (workspace(target) !== from) return from + " -> " + workspace(target) + " (relative)";
  return from === "engine" ? layer(file) + " -> " + layer(target) : null;
}

const edges = [...files].flatMap(edgesOf);
const production = new Set(sources);
const routes = Map.groupBy(edges.filter(e => production.has(e.file)), route);
routes.delete(null);
console.log("Production files", Object.fromEntries([...Map.groupBy(sources, workspace)].map(([k, v]) => [k, v.length])));
console.table(Object.fromEntries([...routes].map(([name, group]) => [name, {
  statements: group.length, staticValues: group.filter(staticValue).length, importers: consumers(group),
}])));
for (const edge of routes.get("rules -> turn") ?? []) console.log(edge.file, "->", edge.target, edge.names);

for (const [file, name] of [["model/power.ts", "Power"], ["model/state.ts", "GameState"]]) {
  const uses = edges.filter(e => e.target === "src/engine/src/" + file);
  console.log(file, consumers(uses), "importers,", consumers(uses.filter(staticValue)), "static value,",
    consumers(uses.filter(e => e.names.includes(name))), "name", name);
}
const tests = edges.filter(e => /^src\/[^/]+\/test\/.*\.test\.ts$/u.test(e.file));
const support = tests.filter(e => e.target === "src/engine/test/support.ts");
const onlyAssert = [...Map.groupBy(support, e => e.file).values()].filter(group =>
  group.every(e => e.names.length === 1 && e.names[0] === "Assert"));
console.log(consumers(tests.filter(e => e.spec === "@amarna/llm")), "test files import @amarna/llm,",
  consumers(support), "import support,", onlyAssert.length, "take only Assert");

// Use code-shape's history window and bulk cutoff. Its top 50 pairs use the rarer file's count.
// Grouping by identical commit lists finds matches in both directions even outside the top 50.
const changes = new Map();
const commits = git("log", "--no-merges", "-n", "500", "--format=%x00", "--name-only").split("\0").slice(1);
for (const [i, commit] of commits.entries()) {
  const touched = new Set(commit.split("\n").filter(f => files.has(f)));
  if (touched.size > 30) continue;
  for (const file of touched) {
    if (!changes.has(file)) changes.set(file, []);
    changes.get(file).push(i);
  }
}
for (const group of Map.groupBy(changes.keys(), f => changes.get(f).join(",")).values()) {
  const n = changes.get(group[0]).length;
  if (n >= 3 && new Set(group.map(path.dirname)).size > 1) console.log(n, "changes together", group);
}
