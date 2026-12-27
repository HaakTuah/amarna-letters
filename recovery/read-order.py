"""Check the recorded four-tree comparison using a trusted local Git directory.

This reads objects and selected evidence only. It never executes the game.
"""
import argparse
import copy
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess

HERE = Path(__file__).resolve().parent
RECORD = "ee72069354c89d6cb389cca5c53637bcd309e844fe3960e1fbc86802c50e4fc2"
SOURCES = {
    "main": [
        "a2a599fd13834691bad610c4e36e6b69e41f92aa",
        "a3d95deb6f319e48cdc55d184bfca0e054322fb7",
        "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        0
    ],
    "court-prices": [
        "bb814c3bd94bfd3db1f8a0f6f35078efb7676502",
        "50e400ee6c0b19158823b5735ae3665bb58ced13",
        "5fedc663fcce1e669c07592ac3c492aed73928ffb05002eb2acd263c6972c598",
        6
    ],
    "narrow": [
        "04bdaa6f3d59ace895402cd33b7054cb7343f0e8",
        "eb10d8c0d46f58e186f10c2f6e582f7cba1bc9c8",
        "e9d0c042ea3b07e51c8fcf0f0467b41d31337cae207485da56d79b80880ca8f3",
        8
    ],
    "order": [
        "63339d339f74f284a0b3cb19323b12d4534e7083",
        "3bac6e2a2fd8399e61deb6d563883962972e135c",
        "b31d64b5b071fa05579fb8fb195198b8eb51560ffdf4a7a7428dafb11f5533fe",
        10
    ]
}
MAIN = SOURCES["main"][0]
SHAPE = {
    "main": (743, 4436, 532, 134),
    "court-prices": (744, 4443, 528, 130),
    "narrow": (745, 4445, 526, 128),
    "order": (746, 4449, 526, 128),
}
COLD = {
    "main": (171, 68, 158, 68, 510, [38, 39]),
    "court-prices": (172, 68, 159, 68, 510, [24, 25]),
    "narrow": (173, 68, 63, 1, 0, [24, 25]),
    "order": (174, 69, 63, 1, 0, [38, 39]),
}
EXTRAS = {"court-rides-sample", "court-view-sample", "court-notices-sample", "court-trajectory"}


def need(value, why):
    if not value:
        raise ValueError(why)


def digest(b):
    return sha256(b).hexdigest()


def read(name):
    src = HERE / name
    need(src.is_file() and src.resolve() == src, "missing regular input")
    return src.read_bytes()


def git(repo, *args):
    result = subprocess.run(
        ["/usr/bin/git", "--no-optional-locks", "--no-lazy-fetch", "--no-replace-objects", *args],
        cwd=repo, env=dict(PATH="/usr/bin:/bin", HOME="/nonexistent", LC_ALL="C",
                           GIT_CONFIG_NOSYSTEM="1", GIT_CONFIG_GLOBAL="/dev/null", GIT_TERMINAL_PROMPT="0"),
        input=b"", capture_output=True, timeout=30)
    need(result.returncode == 0 and not result.stderr, "local Git object or command unavailable")
    return result.stdout


def validate(record):
    arms = record["arms"]
    need(set(arms) == set(SOURCES) and record["baseline"] == 532, "source or baseline")
    tests = record["tests"]
    need(len(set(t["path"] for t in tests)) == len(tests) == 14, "selection")
    need(all(type(t["cases"]) is int and t["cases"] > 0 for t in tests), "case type")
    need(sum(t["cases"] for t in tests) == 87, "selection total")
    fixture = record["fixture"]
    need(record["view_observations"] == len(fixture) == 10, "view observations")
    facts = digest(json.dumps(fixture, separators=(",", ":")).encode())
    need(facts == "d0b7d172cd7cd9caa281c281802142769a56d4d0405b975dd8bff0a73f57ba8d", "fixture")
    need([x["charge"] for x in fixture[:3]] == [3, 3, 3] and fixture[1]["foreign"] is None, "price visibility")
    trajectory = record["trajectory"]
    rows = trajectory["states"]
    need([s[0] for s in rows] == list(range(1, 21)), "turn sequence")
    need(trajectory["last"][0] == 20 and trajectory["last"] != rows[-1], "final checkpoint")
    for r in rows + [trajectory["last"]]:
        need(len(r) == 3 and all(re.fullmatch("[a-f0-9]{64}", f) for f in r[1:]), "turn digest")
    need((trajectory["decisions"], trajectory["done"], trajectory["calls"]) == (2526, 102, 0), "decisions")
    trial = digest(json.dumps(trajectory, separators=(",", ":")).encode())
    first = arms["main"]["cold"]["public"]
    need(first["api"]["n"] == 1062 and first["final"]["length"] == 510, "public size")
    for name, (commit, tree, _, _) in SOURCES.items():
        result = arms[name]
        need((result["commit"], result["tree"]) == (commit, tree), "wrong revision")
        need(result["trial"] == trial and result["passed"] == 87, "trajectory or test count")
        need(result["interop"] == (1 if name in ("narrow", "order") else None), "agreement coverage")
        need(result["fixture_sha256"] == facts, "character view comparison")
        shape = result["shape"]
        need(shape["functions"] == 3960 and tuple(shape[k] for k in
             ("files", "imports", "findings", "cycle_edges")) == SHAPE[name], "shape counts")
        absent = shape["absent"]
        need(len(set(absent)) == len(absent) == 532 - shape["findings"], "missing findings")
        need(all(x.startswith("cycle: ") for x in absent), "finding kind")
        public, turns, view, view_turns, keys, positions = COLD[name]
        for k, counts in (("public", (public, turns, 510)), ("view", (view, view_turns, keys)), ("brief", (50, 0, 0))):
            x = result["cold"][k]
            if k == "brief" and name == "main":
                need(x == dict(error="ReferenceError", symbol="OrderSchema"), "main direct import")
                continue
            need((x["files"], x["turn"], x["initial_keys"]) == counts, "first import")
            need(x["api"] == first["api"] and x["final"]["length"] == 510, "exports")
            need(x["final"]["descriptors"] == first["final"]["descriptors"], "descriptor hash")
            need(x["final"]["rides"] == positions, "ride ordering")
            same = x["final"]["keys"] == first["final"]["keys"]
            need(same == (name in ("main", "order")), "complete registration order")
    need(set(arms["court-prices"]["shape"]["absent"]) < set(arms["narrow"]["shape"]["absent"]), "subsets")
    need(arms["narrow"]["shape"]["absent"] == arms["order"]["shape"]["absent"], "comparable findings")
    return trial


def check_git(repo, data):
    baseline = git(repo, "cat-file", "blob", MAIN + ":checks/shape-baseline.json")
    need(digest(baseline) == "dd4bab8f9e793d2a1c7cafe7592df91ca5a121a941f50d2b6c2f36136cb6e6f0", "baseline bytes")
    obj = json.loads(baseline)
    need(len(obj["listed"]) == 532 and len(obj["reads"]) == 12, "checks")
    for key, (commit, tree, patch, count) in SOURCES.items():
        need(git(repo, "rev-parse", commit + "^{tree}").decode().strip() == tree, "source tree")
        need(all(obj["listed"].get(x) is True for x in data["arms"][key]["shape"]["absent"]), "baseline membership")
        if key == "main":
            continue
        need(git(repo, "show", "-s", "--format=%P", commit).decode().strip() == MAIN, "base")
        names = git(repo, "diff", "--no-renames", "--name-only", MAIN, commit).decode().splitlines()
        need(len(names) == count and all(re.fullmatch(r"src/engine/src/(rules|turn)/[-a-z]+\.ts", n)
                                         for n in names), "changed paths")
        diff = git(repo, "diff", "--binary", "--full-index", "--no-textconv", "--no-ext-diff", "--no-renames", MAIN, commit)
        need(digest(diff) == patch, "patch")
    custom = set()
    for t in data["tests"]:
        p = t["path"]
        need(re.fullmatch(r"src/(engine|game)/test/[a-z0-9-]+\.test\.ts", p), "test path")
        stem = p.split("/")[-1].removesuffix(".test.ts")
        if stem in EXTRAS:
            content = read(stem + ".txt")
            custom.add(stem)
        else:
            content = git(repo, "cat-file", "blob", MAIN + ":" + p)
        need(digest(content) == t["sha256"], "test source")
    need(custom == EXTRAS, "observers")
    need(digest(read("ride-interop.txt")) == "a8e15e7b3bb9209b5d0a8a1066c1c4855fa19d4def4472d2c3d5ded3a62f41aa", "agreement observer")
    need(digest(read("people-load.txt")) == "b2403256c20a361b59c5256f61a907bd92bcbea3e6848a7170caff886e7a9323", "cold observer")


def controls(data):
    cases = [
        (("fixture", 1, "foreign"), 40), (("arms", "order", "fixture_sha256"), "0" * 64),
        (("baseline",), 526), (("tests", 0, "cases"), 1), (("trajectory", "decisions"), 2525),
        (("trajectory", "states", 1, 0), 1), (("trajectory", "last", 1), "0" * 64),
        (("arms", "narrow", "interop"), None), (("arms", "main", "cold", "brief", "error"), "pass"),
        (("arms", "order", "cold", "public", "files"), 171),
        (("arms", "order", "cold", "view", "final", "rides"), [24, 25]),
        (("arms", "order", "cold", "brief", "final", "keys"), "0" * 64),
        (("arms", "court-prices", "shape", "findings"), 532),
        (("arms", "narrow", "cold", "public", "api", "n"), 1061),
        (("arms", "main", "tree"), SOURCES["narrow"][1]),
        (("arms", "court-prices", "trial"), "0" * 64),
    ]
    for path, value in cases:
        sample = copy.deepcopy(data)
        target = sample
        for k in path[:-1]:
            target = target[k]
        target[path[-1]] = value
        try:
            validate(sample)
        except ValueError:
            continue
        raise ValueError("altered example accepted")
    return len(cases)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("git_directory", type=Path)
    parser.add_argument("--controls", action="store_true")
    args = parser.parse_args()
    raw = read("order.json")
    need(digest(raw) == RECORD, "observation digest")
    data = json.loads(raw)
    trial = validate(data)
    check_git(args.git_directory.resolve(strict=True), data)
    n = controls(data) if args.controls else 0
    print(json.dumps(dict(trees=4, files_per_tree=14, cases_per_tree=87, extra_checks=2,
                          controls=n, trajectory=trial), sort_keys=True))


if __name__ == "__main__":
    main()
