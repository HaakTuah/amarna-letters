"""Read one ordinary game observation and verify its source. No game execution."""
import argparse
import copy
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import subprocess

HERE = Path(__file__).resolve().parent
MAIN = "a2a599fd13834691bad610c4e36e6b69e41f92aa"
TREE = "a3d95deb6f319e48cdc55d184bfca0e054322fb7"
OBSERVER = "3bbc82761c131f51ccfa70d6a9eb823b374813faddade3e000fd8b3e3497730f"
RESULT = "362eb0057a35bb1b90600e52286ad4874e6c019da626b3083451f540cd84aac1"
SOURCES = {
    "src/engine/src/turn/letters.ts": "e76fc4e6ed339ada29b129d008517448f3d1c44f385d6dffdaa7d859c27144fc",
    "src/engine/src/turn/intel.ts": "7603f13c151813354d81527dfa76148e835298f9e17326ab2566c911b8961b93",
    "src/engine/src/rules/calendar.ts": "42cb45ce14468351a66b93eb89af31f5a7a7e2adc966709b117fcbe18553a58c",
    "src/game/src/runner.ts": "da6621791edcd91209b9bc7e2b58fbb2b41d09f3bdf04197613bada590c81438",
    "src/game/src/bots/script-mind.ts": "c8842940ddcea2726d1636f0a2656e17d4abef7900364925ff301b0dcc088952",
    "src/web/src/session/frames.ts": "3138286a9b123820874563518a2cb81b8a5c66e1abb183c7619e030ed9ad7794",
    "src/web/src/map/scene.ts": "c305d0a754a6457e87c2f0b267b37716032231509b13bde5bdf71fd43d694e15",
    "src/web/src/map/tokens.ts": "abe89b1a0efb12e5e270d9572ec7108871c446cb8355f3a727887f83b1010ff5"
}


def need(value, why):
    if not value:
        raise ValueError(why)


def digest(raw):
    return sha256(raw).hexdigest()


def read(p):
    need(p.resolve() == Path(os.path.abspath(p)) and p.is_file(), "expected regular input")
    return p.read_bytes()


def git(repo, *args):
    result = subprocess.run(["/usr/bin/git", "--no-replace-objects", "--no-optional-locks",
                             "--no-lazy-fetch", *args], cwd=repo,
                            env=dict(PATH="/usr/bin:/bin", HOME="/nonexistent", LC_ALL="C",
                                     GIT_CONFIG_NOSYSTEM="1", GIT_CONFIG_GLOBAL="/dev/null",
                                     GIT_TERMINAL_PROMPT="0"), input=b"", capture_output=True, timeout=30)
    need(not result.returncode and not result.stderr, "local object unavailable")
    return result.stdout


def validate(doc):
    need(doc["commit"] == MAIN and doc["tree"] == TREE, "revision")
    need(doc["original"] == "src/web/test/arrival-path.test.ts" and doc["observer_sha256"] == OBSERVER, "source")
    need((doc["types_exit"], doc["test_exit"], doc["assertion_line"]) == (0, 1, 87), "failed check")
    record = doc["observation"]
    need((record["seed"], record["turn"], record["eligible"]) == (3, 4, 5), "selection")
    need(len(set(record["recalled"])) == len(record["recalled"]) == 6, "recalls")
    need(record["actor"] in record["recalled"] and len(set(record["ids"] + [record["home"]])) == 3, "journeys")
    need(record["written"] == [1, 2], "inbox")
    rows = [dict(body=i, observed=turn, court="Byblos", province="byblos") for i, turn in enumerate(record["written"])]
    need(record["expected"] == rows, "report dates")
    # Preserve the recorded failure. A subsequent correct run is a separate observation.
    for channel in ("live", "rebuilt", "wire"):
        actual = record["actual"][channel]
        need(actual == [dict(x, observed=1) for x in rows], "frame content")
    need(record["actual"]["marker"] == [dict(body=1, observed=1, province="byblos")], "scene marker")


def reports(doc, pair):
    stdout, stderr = (read(p) for p in pair)
    need(digest(stdout) == doc["report_sha256"] and digest(stderr) == doc["error_sha256"], "original streams")
    a, b = (re.sub(r"\x1b\[[0-9;]*m", "", x.decode("utf8")) for x in (stdout, stderr))
    lines = [line.removeprefix("ARRIVAL_PATH ") for line in a.splitlines() if line.startswith("ARRIVAL_PATH ")]
    need(len(lines) == 1 and json.loads(lines[0]) == doc["observation"], "record")
    need("Tests  1 failed (1)" in a and "arrival-path.test.ts:87:20" in b and b.count("AssertionError:") == 1, "failure")


def controls(doc):
    tests = [
        (("test_exit",), 0), (("types_exit",), 1), (("commit",), TREE),
        (("observation", "written", 1), 1), (("observation", "turn"), 3),
        (("observation", "ids", 1), "j1"), (("observation", "expected", 1, "observed"), 1),
        (("observation", "actual", "live", 1, "body"), 0),
        (("observation", "actual", "wire", 1, "observed"), 2),
        (("observation", "actual", "rebuilt", 1, "court"), "Hatti"),
        (("observation", "actual", "marker", 0, "observed"), 2),
    ]
    for path, value in tests:
        changed = copy.deepcopy(doc)
        target = changed
        for k in path[:-1]:
            target = target[k]
        target[path[-1]] = value
        try:
            validate(changed)
        except ValueError:
            continue
        raise ValueError("altered example accepted")
    return len(tests)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("git_directory", type=Path)
    parser.add_argument("--controls", action="store_true")
    parser.add_argument("--reports", nargs=2, type=Path, metavar=("STDOUT", "STDERR"))
    args = parser.parse_args()
    raw = read(HERE / "arrival.json")
    need(digest(raw) == RESULT, "result digest")
    doc = json.loads(raw)
    validate(doc)
    src = read(HERE / "arrival-path.txt")
    need(digest(src) == OBSERVER and b"expect(actual).toEqual" in src.splitlines()[86], "observer")
    repo = args.git_directory.resolve(strict=True)
    need(git(repo, "rev-parse", MAIN + "^{tree}").decode().strip() == TREE, "tree")
    need(not git(repo, "ls-tree", MAIN, "--", doc["original"]), "observer belongs only to disposable input")
    for path, expected in SOURCES.items():
        need(digest(git(repo, "cat-file", "blob", MAIN + ":" + path)) == expected, "source file")
    if args.reports:
        reports(doc, args.reports)
    rejected = controls(doc) if args.controls else 0
    print(json.dumps(dict(checked_sources=len(SOURCES), controls=rejected, original_reports=bool(args.reports),
                          recorded_test="failed", written=[1, 2], observed=[1, 1], marker_body=1)))


if __name__ == "__main__":
    main()
