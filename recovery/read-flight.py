"""Read the two saved natural-flight observations. Never run the engine or observer."""
import argparse
import copy
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

MAIN = "a2a599fd13834691bad610c4e36e6b69e41f92aa"
BASE_TREE = "a3d95deb6f319e48cdc55d184bfca0e054322fb7"
CUT = "da4aafc392dd65b9a703f0c6e6e14dea050481be"
CUT_TREE = "6e646a7ec5a74ef495d7596db300c26f1be91a04"
PATCH = "69afe417d6a7b1530c97f11ce470bffb575456d90bafddfdc255f44c49b46d96"
BRANCH = "recovery/20261227-flight"
OBSERVER = "src/engine/test/natural-flight.test.ts"
SCRIPT = "3aa336391391795c451d4e4d2f0dea7dc39e1c70108f0dbd2753bc64dae8c7d5"
EXTRACT = "ea41f8b8a92f65ebdbfe5c85687478189f8d9774c745ad97c6d82bad07c8f8cb"
LINE = "d967ad02698482a2ce537a910602cd0af0bb3134822794a9df87e83565b8fcd6"
PREFIX = "NATURAL_FLIGHT "
PATHS = ["src/engine/src/rules/court-flight.ts", "src/engine/src/turn/kings-fate.ts",
         "src/engine/test/court-flight.test.ts"]
STATES = ["after1", "after2", "before3", "after3"]


class Invalid(Exception):
    pass


def need(condition, reason):
    if not condition:
        raise Invalid(reason)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def local(path, limit=65536):
    need(path.is_file() and not path.is_symlink(), "supply a regular file")
    with path.open("rb") as stream:
        raw = stream.read(limit + 1)
    need(len(raw) <= limit, "oversized file")
    return raw


def unique(items):
    need(len(dict(items)) == len(items), "repeated JSON key")
    return dict(items)


def decode(raw):
    return json.loads(raw, object_pairs_hook=unique)


def check_line(line):
    need(line.startswith(PREFIX) and "\n" not in line and "\r" not in line, "marker")
    data = decode(line[len(PREFIX):])
    need(list(data) == ["seed", "skipped", *STATES, "convoy", "flight"], "fields")
    need(data["seed"] == 8 and data["skipped"] == [], "seed selection")
    need(data["convoy"] == ["nineveh", "ashur"] and
         data["flight"] == ["taidu", "ashur", "arbela"], "routes")
    need(all(re.fullmatch("[0-9a-f]{64}", data[k]) for k in STATES), "state format")
    return data


def validate(raw, observer):
    need(sha(observer) == SCRIPT, "observer bytes")
    doc = decode(raw)
    o = doc["observer"]
    need((o["path"], o["sha256"]) == (OBSERVER, SCRIPT) and
         ('test("' + o["case"] + '", () => {').encode() in observer, "test identity")
    src = doc["source"]
    need(src["base"] == {"commit": MAIN, "tree": BASE_TREE} and
         src["flight"] == {"branch": BRANCH, "commit": CUT, "tree": CUT_TREE,
                           "parent": MAIN, "patch_sha256": PATCH}, "source pins")
    changes = src["changes"]
    need([c["path"] for c in changes] == PATHS and
         [c["base"] is None for c in changes] == [True, False, True], "change set")
    rows = doc["measurements"]
    need([r["arm"] for r in rows] == ["base", "cut"], "arms")
    for r, tree, patch in zip(rows, [BASE_TREE, CUT_TREE], [sha(b""), PATCH], strict=True):
        need((r["head"], r["staged_tree"], r["patch_sha256"]) == (MAIN, tree, patch), "staged input")
        need(r["observer_sha256"] == SCRIPT, "per-run observer")
        fields = ("engine_typecheck_exit", "test_exit", "files_passed", "tests_passed")
        need(all(type(r[k]) is int for k in fields) and
             [r[k] for k in fields] == [0, 0, 1, 1], "outcome")
        need(type(r["file_ms"]) is int and type(r["case_ms"]) is int and
             0 < r["case_ms"] <= r["file_ms"], "duration")
        need(re.fullmatch("[0-9a-f]{64}", r["report_sha256"]), "report hash")
    left, right = (check_line(r["line"]) for r in rows)
    need(left == right and rows[0]["line"] == rows[1]["line"], "paired records")
    need(sha((rows[0]["line"] + "\n").encode()) == LINE, "record pin")
    need(sha(raw) == EXTRACT, "extract pin")
    return doc, left


def history(repo, doc):
    """Optional trusted local object database. Read fixed commit IDs, never live tips."""
    repo = repo.resolve(strict=True)
    need(repo.is_dir() and (repo / "objects").is_dir(), "supply a local Git directory")
    env = dict(PATH="/usr/bin:/bin", LC_ALL="C", GIT_CONFIG_NOSYSTEM="1",
               GIT_CONFIG_GLOBAL="/dev/null", GIT_ATTR_NOSYSTEM="1", GIT_ALLOW_PROTOCOL="",
               GIT_TERMINAL_PROMPT="0", GIT_NO_LAZY_FETCH="1", GIT_NO_REPLACE_OBJECTS="1",
               GIT_OPTIONAL_LOCKS="0")

    def git(*args):
        need(args[0] in ("cat-file", "ls-tree", "diff"), "unsupported operation")
        proc = subprocess.run(
            ["/usr/bin/git", "--no-optional-locks", "--no-lazy-fetch", "--no-replace-objects",
             "--git-dir=" + str(repo), "-c", "core.hooksPath=/dev/null", "-c", "core.fsmonitor=false",
             "-c", "gc.auto=0", "-c", "maintenance.auto=false", "-c", "protocol.allow=never", *args],
            cwd=repo, input=b"", env=env, capture_output=True, timeout=30)
        need(proc.returncode == 0 and not proc.stderr, "local Git read failed")
        return proc.stdout

    def object_bytes(kind, oid):
        raw = git("cat-file", kind, oid)
        header = f"{kind} {len(raw)}\0".encode()
        need(hashlib.sha1(header + raw).hexdigest() == oid, "Git object identity")
        return raw

    def inventory(commit, tree):
        hdr = object_bytes("commit", commit).split(b"\n\n", 1)[0].splitlines()
        need(hdr[0] == ("tree " + tree).encode(), "commit tree")
        object_bytes("tree", tree)
        if commit == CUT:
            need([ln for ln in hdr if ln.startswith(b"parent ")] ==
                 [("parent " + MAIN).encode()], "flight parent")
        leaves = {}
        for row in git("ls-tree", "-rz", "--full-tree", commit).rstrip(b"\0").split(b"\0"):
            entry, name = row.split(b"\t", 1)
            path = name.decode("utf-8")
            need(path not in leaves, "duplicate path")
            leaves[path] = entry.decode("ascii").split()
        need(OBSERVER not in leaves, "observer already tracked")
        return leaves

    base, cut = inventory(MAIN, BASE_TREE), inventory(CUT, CUT_TREE)
    delta = sorted(k for k in base.keys() | cut.keys() if base.get(k) != cut.get(k))
    need(delta == PATHS, "tree differences")
    for row in doc["source"]["changes"]:
        for key, tree in (("base", base), ("flight", cut)):
            path, saved = row["path"], row[key]
            if saved is None:
                need(path not in tree, "unexpected earlier file")
                continue
            need(tree.get(path) == ["100644", "blob", saved["blob"]], "changed blob")
            need(sha(object_bytes("blob", saved["blob"])) == saved["sha256"], "source contents")
    patch = git("diff", "--binary", "--full-index", "--no-ext-diff", "--no-textconv",
                "--no-renames", MAIN, CUT)
    need(sha(patch) == PATCH, "patch digest")


def report(raw, row, title):
    """Optional exact original Vitest stdout. A later run has different raw bytes."""
    text = re.sub(rb"\x1b\[[0-9;]*m", b"", raw).decode("utf-8")
    lines = text.splitlines()
    need(text.count(PREFIX) == 1 and row["line"] in lines, "reported marker")
    need(f"stdout | {OBSERVER} > {title}" in lines, "reported test")
    need(f" ✓ {OBSERVER} (1 test) {row['file_ms']}ms" in lines and
         f"   ✓ {title} {row['case_ms']}ms" in lines, "reported durations")
    summaries = re.findall(r"^\s*(Test Files|Tests)\s+(\d+) passed \((\d+)\)$", text, re.M)
    need(summaries == [("Test Files", "1", "1"), ("Tests", "1", "1")], "reported totals")
    need(sha(raw) == row["report_sha256"], "original report bytes")


def controls(raw, observer, reports):
    original, _ = validate(raw, observer)
    caught = []

    def reject(label, reason, fn, *args):
        try:
            fn(*args)
        except Invalid as err:
            need(str(err) == reason, "wrong rejection in " + label)
            caught.append(label)
            return
        raise Invalid("accepted alteration in " + label)

    reject("changed observer", "observer bytes", validate, raw, observer + b"\n")
    reject("extra bytes", "extract pin", validate, raw + b"\n", observer)
    reject("repeated key", "repeated JSON key", validate,
           raw.replace(b"{", b'{"date":"2026-12-27",', 1), observer)
    for label, keypath, value, reason in [
        ("other branch", ("source", "flight", "branch"), "other", "source pins"),
        ("wrong parent", ("source", "flight", "parent"), CUT, "source pins"),
        ("wrong commit", ("source", "flight", "commit"), MAIN, "source pins"),
        ("missing proposal test", ("source", "changes"), original["source"]["changes"][:2], "change set"),
        ("altered blob", ("source", "changes", 1, "flight", "blob"), "0" * 40, "extract pin"),
        ("same arm twice", ("measurements", 1, "arm"), "base", "arms"),
        ("flight HEAD", ("measurements", 1, "head"), CUT, "staged input"),
        ("unstaged proposal", ("measurements", 1, "staged_tree"), BASE_TREE, "staged input"),
        ("nonempty base patch", ("measurements", 0, "patch_sha256"), PATCH, "staged input"),
        ("different test", ("measurements", 0, "observer_sha256"), "0" * 64, "per-run observer"),
        ("failed typecheck", ("measurements", 1, "engine_typecheck_exit"), 1, "outcome"),
        ("failed case", ("measurements", 0, "test_exit"), 1, "outcome"),
        ("no passes", ("measurements", 1, "tests_passed"), 0, "outcome"),
        ("case exceeds file", ("measurements", 0, "case_ms"), 10000, "duration"),
        ("altered report", ("measurements", 1, "report_sha256"), "0" * 64, "extract pin"),
    ]:
        doc = copy.deepcopy(original)
        obj = doc
        for step in keypath[:-1]:
            obj = obj[step]
        obj[keypath[-1]] = value
        reject(label, reason, validate, (json.dumps(doc, indent=2) + "\n").encode(), observer)
    for label, key, value, count, reason in [
        ("changed seed", "seed", 9, 2, "seed selection"),
        ("added escape", "skipped", [{"seed": 7}], 1, "seed selection"),
        ("shortened route", "flight", ["taidu", "arbela"], 1, "routes"),
        ("reversed convoy", "convoy", ["ashur", "nineveh"], 1, "routes"),
        ("bad state hash", "after1", "f" * 63, 1, "state format"),
        ("divergent state", "before3", "0" * 64, 1, "paired records"),
        ("matching altered states", "after3", "0" * 64, 2, "record pin"),
    ]:
        doc = copy.deepcopy(original)
        for row in doc["measurements"][:count]:
            state = check_line(row["line"])
            state[key] = value
            row["line"] = PREFIX + json.dumps(state, separators=(",", ":"))
        reject(label, reason, validate, (json.dumps(doc, indent=2) + "\n").encode(), observer)
    if reports:
        row, title = original["measurements"][0], original["observer"]["case"]
        reject("wrong report", "reported durations", report, reports[1], row, title)
        reject("duplicate marker", "reported marker", report, reports[0] + row["line"].encode(), row, title)
        reject("different original bytes", "original report bytes", report, reports[0] + b"\n", row, title)
    return len(caught)


def main():
    folder = Path(__file__).resolve().parent
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("observer", nargs="?", type=Path, default=folder / Path(OBSERVER).name)
    parser.add_argument("--git-dir", type=Path, help="trusted local Git directory with both commits")
    parser.add_argument("--reports", type=Path, nargs=2, metavar=("BASE", "CUT"),
                        help="exact saved Vitest output bytes in base, cut order")
    parser.add_argument("--controls", action="store_true", help="reject deliberate changes in memory")
    args = parser.parse_args()
    raw, observer = local(folder / "flight.json"), local(args.observer)
    doc, state = validate(raw, observer)
    if args.git_dir:
        history(args.git_dir, doc)
    reports = []
    if args.reports:
        for path, row in zip(args.reports, doc["measurements"], strict=True):
            reports.append(local(path))
            report(reports[-1], row, doc["observer"]["case"])
    count = controls(raw, observer, reports) if args.controls else None
    print(json.dumps(dict(extractSha256=sha(raw), observerSha256=sha(observer),
                          pairedRecordSha256=LINE, recorded=state, gitObjectsChecked=bool(args.git_dir),
                          originalReportsChecked=len(reports), rejectedControls=count, rerun=False),
                     sort_keys=True))


if __name__ == "__main__":
    try:
        main()
    except Invalid as err:
        sys.exit("Check failed at " + str(err))
    except (OSError, ValueError, TypeError, KeyError, AttributeError, IndexError, RecursionError,
            subprocess.SubprocessError):
        sys.exit("Check failed while reading input or local objects")
