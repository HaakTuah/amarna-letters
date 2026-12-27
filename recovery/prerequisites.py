"""Offline prerequisite inventory for the 27 December recovery readers."""
from collections import defaultdict
import csv
from hashlib import sha256
from pathlib import Path
import re
import subprocess
import sys

PREFIX = "recovery/20261227-"
BASE = ("1084-checks 1104-note 1110-wrap save combined court-prices systems flight inputs "
        "history readers cases modules handover-1810 handover-1914 handover-2148").split()
BASE_SHA = "cc3aec48c10cf115bfd57ef36dda0a289e8e124f5a0a27e01401b5a74ee8e39c"
MAIN = "a2a599fd13834691bad610c4e36e6b69e41f92aa"
# SHA-256 of sorted full commit IDs, one per line, including the final LF.
BASE_HISTORY = "d1603cfba62a4f89a80db087a34e2fef028b8a643daff080ad5591cd96e07fc9"
SOURCE_HISTORY = "3249972f3622100311e32d30762ccde395cfe3cdf392c4e4814cd395440875a6"
TABLES = {
    "input-refs-2125.tsv": ("readers", "8813610a62b084af2382cfd797a9daec68e2aab3b3da3f1ab6a947e28d96cff8"),
    "inputs.tsv": ("inputs", "ac4076f78eda097524001818b6c5cb5cf50f39641c65ede785b7f548d861e8eb"),
    "changes.tsv": ("inputs", "5ed1c2dcac169a21811b0c8e9b72f18d2d72ce4b8ad368de3f7bade9181f4e9a"),
    "totals.tsv": ("handover-1914", "4cd359443bd2734eedb6377f57b677def86f2aaafc5b0ed75009c500a649cf44"),
}


def need(ok, reason):
    if not ok:
        raise ValueError(reason)


def receipt(data, pin):
    need(sha256(data).hexdigest() == pin, "independent receipt digest mismatch")
    need(data.endswith(b"\n") and b"\r" not in data, "expected a plain LF receipt")
    header, *lines = data.decode("ascii").splitlines(keepends=True)
    if len(lines) in (11, 13, 15):
        raise ValueError("earlier or incomplete inventory, need the 16-row receipt or its extension")
    need(16 <= len(lines) <= 128, "unsupported inventory size")
    rows = {}
    for line in lines:
        fields = line.rstrip("\n").split("\t")
        need(len(fields) == 6 and all(fields), "incomplete receipt row")
        name, commit, parent = fields[:3]
        tag = name.removeprefix(PREFIX)
        need(name == PREFIX + tag and re.fullmatch("[a-z0-9-]{1,50}", tag), "unexpected ref name")
        need(tag not in rows and re.fullmatch("[0-9a-f]{40}", commit), "duplicate or invalid tip")
        need(tag in BASE or parent == MAIN, "unsupported additional parent")
        rows[tag] = line
    # Handover rows come last. A later receipt can insert names before them.
    need(set(BASE) <= rows.keys(), "missing 21:50 names")
    projection = header + "".join(rows[tag] for tag in BASE)
    need(sha256(projection.encode("ascii")).hexdigest() == BASE_SHA, "original receipt rows changed")
    tips = {tag: line.split("\t")[1] for tag, line in rows.items()}
    need(len(set(tips.values())) == len(tips), "duplicate commit")
    return tips


def git(repo, *args, data=b""):
    env = dict(PATH="/usr/bin:/bin", LC_ALL="C", GIT_CONFIG_NOSYSTEM="1",
               GIT_CONFIG_GLOBAL="/dev/null", GIT_NO_LAZY_FETCH="1", GIT_ALLOW_PROTOCOL="",
               GIT_TERMINAL_PROMPT="0", GIT_NO_REPLACE_OBJECTS="1")
    cmd = ["/usr/bin/git", "--no-lazy-fetch", "--no-replace-objects", "--no-optional-locks",
           "--git-dir=" + str(repo), "-c", "core.hooksPath=/dev/null", "-c", "protocol.allow=never",
           "-c", "core.commitGraph=false", "-c", "core.fsmonitor=false", *args]
    run = subprocess.run(cmd, cwd=repo, env=env, input=data, capture_output=True, timeout=30)
    need(not run.returncode and not run.stderr, "local Git could not complete " + args[0])
    return run.stdout


def refs(repo, *patterns):
    raw = git(repo, "for-each-ref", "--count=4097", "--format=%(refname) %(objectname)", *patterns)
    lines = raw.decode("ascii", "replace").splitlines()
    need(len(lines) <= 4096, "ref inventory exceeds the supported scope")
    return dict(line.split(" ", 1) for line in lines)


def available(repo, ids):
    wanted = sorted(ids)
    query = "".join(oid + "\n" + oid + "^{tree}\n" for oid in wanted).encode()
    lines = git(repo, "cat-file", "--batch-check=%(objectname) %(objecttype)", data=query).splitlines()
    need(len(lines) == len(wanted) * 2, "incomplete Git object response")
    return {oid for oid, commit, tree in zip(wanted, lines[::2], lines[1::2])
            if commit == (oid + " commit").encode() and tree.endswith(b" tree")}


def history(repo, tips, count, pin, additions=frozenset()):
    output = git(repo, "rev-list", "--parents", "--max-count=" + str(count + 1), *sorted(tips))
    graph = [row.split() for row in output.decode("ascii").splitlines()]
    seen = {row[0] for row in graph}
    parents = {p for row in graph for p in row[1:]}
    need(len(seen) == count and parents <= seen and tips <= seen, "incomplete or changed history")
    need(not tips & parents, "one selected tip is reachable through another")
    need(all(row[1:] == [MAIN] for row in graph if row[0] in additions), "later tip parent changed")
    ids = "".join(c + "\n" for c in sorted(seen - additions))
    need(sha256(ids.encode()).hexdigest() == pin, "commit history fingerprint mismatch")
    return seen


def table(repo, tips, name):
    tag, pin = TABLES[name]
    spec = tips[tag] + ":recovery/" + name
    size = int(git(repo, "cat-file", "-s", spec))
    need(0 < size <= 8192, "unexpected table size")
    data = git(repo, "cat-file", "blob", spec)
    need(sha256(data).hexdigest() == pin, "wrong table for " + tag)
    return list(csv.DictReader(data.decode("ascii").splitlines(), delimiter="\t"))


def inputs(bare, tips):
    needs = defaultdict(set)
    for key, name in (("foundation", "inputs.tsv"), ("source", "changes.tsv")):
        for row in table(bare, tips, name):
            needs[row[key]].add(row["id"] + " " + key)
    needs[tips["handover-1914"]].add("all totals")
    needs["62d2861980eb9e7a7fc342f0da9438583ff0abf9"].add("1078 prior lock")
    needs["5045696775ff95a1dc061022d6cb8e504d299e9a"].add("1110 prior document")
    pull = {}
    for r in table(bare, tips, "input-refs-2125.tsv"):
        need(r["pr"] + " " + r["role"] in needs[r["commit"]], "input ref differs from recipe")
        pull[r["ref"]] = r["commit"]
    roots = set(pull.values()) | {tips[k] for k in (*BASE[:5], "handover-1914")}
    need(len(needs) == 22 and len(roots) == 17 and roots <= needs.keys(), "unexpected input set")
    return needs, roots, pull


def dated(repo):
    prefix = "refs/heads/" + PREFIX
    local = refs(repo, "refs/heads/recovery/")
    return {n.removeprefix(prefix): c for n, c in local.items() if n.startswith(prefix)}


def inspect(tips, bare, source):
    for store in (bare, source):
        need((store / "objects").is_dir(), "supply the Git directory containing objects")
    need(":" not in str(bare) and git(bare, "rev-parse", "--is-bare-repository") == b"true\n",
         "the receipt reader requires a bare directory without a colon in the path")
    prefix = "refs/heads/" + PREFIX
    actual = dated(bare)
    extra = actual.keys() - tips.keys()
    print("Dated heads", len(actual), "expected", len(tips), "unexpected", len(extra))
    for tag, oid in tips.items():
        if actual.get(tag) != oid:
            print("Changed" if tag in actual else "Missing", prefix + tag, "expected", oid)
    want = set(tips.values())
    missing = want - available(bare, want)
    for oid in sorted(missing):
        print("Missing saved commit or root tree", oid)
    saved = set()
    if not missing:
        later = {v for k, v in tips.items() if k not in BASE}
        saved = history(bare, want, 4071 + len(later), BASE_HISTORY, later)
        print("Saved ancestry", len(want), "tips and", len(saved), "commits")
    need(not missing & {tips["readers"], tips["inputs"]}, "reader or input package unavailable")
    needs, roots, pull = inputs(bare, tips)
    if saved:
        print("Source IDs in saved ancestry", len(needs.keys() & saved), "of", len(needs))
    local_pull = refs(source, *sorted(pull))
    print("Optional local pull labels present", len(pull.keys() & local_pull.keys()), "of", len(pull))
    for name, oid in pull.items():
        if name in local_pull and local_pull[name] != oid:
            print("Advisory, changed label", name, "pinned commit", oid)
    gaps = needs.keys() - available(source, needs)
    for oid in sorted(gaps):
        print("Missing source commit or root tree", oid, ", ".join(sorted(needs[oid])))
    print("Direct source IDs available", len(needs) - len(gaps), "of", len(needs))
    if not gaps:
        totals = table(source, tips, "totals.tsv")
        sources = history(source, roots, 4080, SOURCE_HISTORY)
        need(needs.keys() <= sources, "missing recipe ancestry")
        print("Source ancestry", len(roots), "tips and", len(sources), "commits")
        outside = [r["id"] for r in totals if r["tested_commit"] not in sources]
        print("Use tested_tree for rows with build commits outside that ancestry", ", ".join(outside))
        if saved:
            print("Distinct commits across both sets", len(saved | sources))
    need(actual == dated(bare), "dated refs changed during inspection")
    return not missing and not gaps and actual == tips


def main():
    if len(sys.argv) not in (4, 5) or not all(sys.argv[1:]):
        raise SystemExit("Give RECEIPT TRUSTED_SHA256 BARE [SOURCE_GIT_DIRECTORY]")
    try:
        path = Path(sys.argv[1])
        need(path.is_file() and path.stat().st_size <= 65536, "unsupported receipt file")
        tips = receipt(path.read_bytes(), sys.argv[2])
        ok = inspect(tips, Path(sys.argv[3]).resolve(strict=True), Path(sys.argv[-1]).resolve(strict=True))
    except (OSError, ValueError, subprocess.SubprocessError) as error:
        detail = str(error) if type(error) is ValueError else "cannot read required local data"
        raise SystemExit("Preflight stopped (" + detail + ")") from None
    if not ok:
        raise SystemExit("Prerequisite gaps remain")
    print("Ref names and commit histories match. File and patch verification are separate.")


if __name__ == "__main__":
    main()
