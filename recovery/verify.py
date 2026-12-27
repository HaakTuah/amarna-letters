"""Check the sealed case record against three public tables using the standard library."""
from collections import defaultdict
from hashlib import sha256
from pathlib import Path
import re
import sys

PACKAGE = ("README.md", "cases.tsv", "observations.tsv", "selections.tsv", "verify.py")
ORIGINAL = {
    "files.tsv": "3f53491850fbf9c97a6d7a69fb3b84d6e1cc0fa9e6a295b65e7aeb951dc1a927",
    "groups.tsv": "b5653f8763abb20dcf78eceb207a8dea41a2693aafd43db6266768e0d59a3e12",
    "totals.tsv": "4cd359443bd2734eedb6377f57b677def86f2aaafc5b0ed75009c500a649cf44",
}
FILE = "id attempt path passed failed skipped file_ms"
OBS = FILE + " role report_sha256 test_sha256 printed_cases included_cases peer_window"
CASE = "id attempt path case_title outcome elapsed_ms limit_ms"
GROUP = "id attempt role exit files passed failed skipped report_sha256"
TOTAL = ("tag id scope published_commit published_tree tested_commit tested_tree status "
         "observed_files planned_files observed_cases passed failed skipped missing "
         "attempts controls failed_attempts case_times_ms reports_sha256 snapshot_sha256")
WHO = "src/game/test/who-decides.test.ts"
RUN = "src/game/test/runner.test.ts"
LADDER = "A game with the ladder replays exactly, rungs and audits in its log"
REPLAY = "Script games finish and replay exactly"
COUNTS = ("passed", "failed", "skipped")


def require(ok, detail):
    if not ok:
        raise ValueError(detail)


def sealed(folder):
    data = {n: (folder / n).read_bytes() for n in PACKAGE}
    expected = "".join(f"{sha256(data[n]).hexdigest()}  {n}\n" for n in PACKAGE)
    require((folder / "SHA256SUMS").read_bytes() == expected.encode(), "package manifest mismatch")
    return data


def records(blob, schema, keys, ids=None):
    lines = blob.decode("utf-8").splitlines()
    fields = schema.split()
    require(lines and lines[0].split("\t") == fields, "unexpected TSV columns")
    rows = {}
    for line in lines[1:]:
        cells = line.split("\t")
        require(len(cells) == len(fields) and all(cells), "incomplete TSV row")
        row = dict(zip(fields, cells))
        if ids is not None and row["id"] not in ids:
            continue
        key = tuple(row[k] for k in keys.split())
        require(key not in rows, "duplicate key for " + keys)
        rows[key] = row
    return rows


def number(s):
    require(re.fullmatch(r"0|[1-9][0-9]*", s), "expected a non-negative integer")
    return int(s)


def tokens(s):
    return [] if s == "-" else s.split(",")


def reported_times(row):
    values = {}
    for term in tokens(row["case_times_ms"]):
        attempt, _, detail = term.partition("=")
        parts = detail.split("/")
        require(attempt and len(parts) == 3 and parts[0], "malformed named time")
        key = attempt, parts[0]
        require(key not in values, "duplicate named time")
        values[key] = number(parts[1]), number(parts[2])
    return values


def summary(g):
    return g["attempt"] + "=" + "/".join(g[n] for n in ("files", *COUNTS))


def digest(groups):
    return sha256(b"".join(bytes.fromhex(g["report_sha256"]) for g in groups)).hexdigest()


def check_snapshot(original, current, groups, files, exact):
    # Check all groups for the ten selections, including those without case rows.
    by_group = defaultdict(list)
    for key, row in files.items():
        require(key[:2] in groups, "file without group")
        by_group[key[:2]].append(row)
    for key, g in groups.items():
        batch = by_group[key]
        require(batch and len(batch) == number(g["files"]), "group file count")
        for name in COUNTS:
            require(sum(number(f[name]) for f in batch) == number(g[name]), "group " + name)
        require(g["exit"] == str(int(g["failed"] != "0")), "group exit")
        require(re.fullmatch("[0-9a-f]{64}", g["report_sha256"]), "report digest format")

    require(current.keys() == original.keys(), "missing selection")
    identity = {(t["tag"], t["snapshot_sha256"]) for t in current.values()}
    require(len(identity) == 1, "mixed snapshots")
    tag, pin = next(iter(identity))
    require(re.fullmatch("[0-9a-f]{64}", pin), "snapshot digest format")
    stable = set(TOTAL.split()) - {"tag", "snapshot_sha256", "controls", "case_times_ms", "reports_sha256"}
    for key, old in original.items():
        new = current[key]
        if exact:
            require(old == new, "original totals differ")
        else:
            require(tag != old["tag"], "altered original tables")
        require(all(old[n] == new[n] for n in stable), "selection identity or suite totals changed")
        rows = [g for g in groups.values() if g["id"] == old["id"]]
        suite = [g for g in rows if g["role"] == "suite"]
        controls = [g for g in rows if g["role"] == "control"]
        require(rows == suite + controls, "roles or order")
        require(list(map(summary, suite)) == tokens(old["attempts"]), "suite group counts")
        require(list(map(summary, controls)) == tokens(new["controls"]), "control group counts")
        historical = tokens(old["controls"])
        require(tokens(new["controls"])[:len(historical)] == historical, "missing original control")
        require(digest(rows) == new["reports_sha256"], "current reports digest")
        require(digest(suite + controls[:len(historical)]) == old["reports_sha256"], "original reports digest")
        old_times, new_times = reported_times(old), reported_times(new)
        require(old_times.items() <= new_times.items(), "case times changed")
        require(all((old["id"], att) in groups for att, _ in new_times), "time without group")
        require(old["planned_files"] == old["observed_files"] and old["missing"] == "-", "partial selection")
        require(sum(number(g["files"]) for g in suite) == number(old["observed_files"]), "suite files")
        for name in COUNTS:
            require(sum(number(g[name]) for g in suite) == number(old[name]), "suite " + name)
        require(sum(number(old[n]) for n in COUNTS) == number(old["observed_cases"]), "suite cases")
        failed = [g["attempt"] for g in suite if g["exit"] != "0"]
        require(tokens(old["failed_attempts"]) == failed, "failed attempts")
        require(old["status"] == ("failed" if failed else "passed"), "suite status")


def check_cases(original, obs, cases, groups, files):
    require(len(obs) == 21 and len(cases) == 97, "record counts")
    lookup = defaultdict(dict)
    for key, case in cases.items():
        require(key[:3] in obs, "case without file")
        lookup[key[:3]][key[3]] = case
    paired = lookup["1091", "decision.1", WHO].keys()
    seven = lookup["1110", "replay.1", RUN].keys()
    require(len(paired) == 9 and LADDER in paired and len(seven) == 7 and REPLAY in seven, "title sets")
    seen, times, hashes = set(), defaultdict(dict), defaultdict(set)
    for key, o in obs.items():
        k, attempt, path = key
        require(key in files and all(o[n] == files[key][n] for n in FILE.split()), "original file row")
        g = groups[key[:2]]
        require(all(o[n] == g[n] for n in ("role", "report_sha256")), "group provenance")
        require(path in (RUN, WHO) and (k, path, o["role"]) not in seen, "unexpected file")
        seen.add((k, path, o["role"]))
        labels = ("-",) if k in ("H", "S") else ("yes", "none")
        require(o["peer_window"] in labels, "window label")
        require(re.fullmatch("[0-9a-f]{64}", o["test_sha256"]), "test digest")
        hashes[path, sum(number(o[n]) for n in COUNTS)].add(o["test_sha256"])
        subset = lookup[key]
        expected = seven if path == RUN else paired if k == "1091" else {LADDER}
        require(subset.keys() == expected, "case title mismatch")
        count = number(o["passed"]) + number(o["failed"])
        printed = number(o["printed_cases"])
        require(len(subset) == number(o["included_cases"]) <= printed <= count, "case coverage")
        if k == "1091" and path == WHO:
            require(count == 18 and printed == (9 if o["role"] == "control" else 18), "paired coverage")
        require(o["skipped"] == "0" and (path != RUN or count == 7), "file coverage")
        timeouts = 0
        for name, c in subset.items():
            value = number(c["elapsed_ms"])
            require(0 < value <= number(o["file_ms"]), "case duration")
            require(c["outcome"] in ("passed", "timeout"), "case outcome")
            limit = "600000" if name == REPLAY else "120000" if name == LADDER and k == "1091" else "-"
            require(c["limit_ms"] == limit, "unsupported case limit")
            if c["outcome"] == "timeout":
                require(limit != "-" and value > int(limit), "timeout evidence")
                timeouts += 1
            if c["outcome"] == "timeout" or (o["role"] == "control" and name == LADDER):
                label = "ladder" if name == LADDER else "replay"
                times[k][attempt, label] = value, int(limit)
        require(timeouts == number(o["failed"]), "file failures")
    required = {(k, p, "suite") for (k,) in original for p in (WHO, RUN)}
    require(seen == required | {("1091", WHO, "control")}, "suite/control coverage")
    require(set(hashes) == {(RUN, 7), (WHO, 18), (WHO, 21)}
            and all(len(s) == 1 for s in hashes.values()) and len(set.union(*hashes.values())) == 3,
            "test versions")
    for (k,), row in original.items():
        require(times[k] == reported_times(row), "named public times")


def verify(package, public):
    original = records(package["selections.tsv"], TOTAL, "id")
    require(len(original) == 10, "selection count")
    ids = {k for (k,) in original}
    obs = records(package["observations.tsv"], OBS, "id attempt path")
    cases = records(package["cases.tsv"], CASE, "id attempt path case_title")
    totals = records(public["totals.tsv"], TOTAL, "id", ids)
    groups = records(public["groups.tsv"], GROUP, "id attempt", ids)
    files = records(public["files.tsv"], FILE, "id attempt path", ids)
    exact = all(sha256(public[n]).hexdigest() == pin for n, pin in ORIGINAL.items())
    check_snapshot(original, totals, groups, files, exact)
    check_cases(original, obs, cases, groups, files)
    return "original tables" if exact else "compatible snapshot"


def main():
    if len(sys.argv) != 2:
        raise SystemExit("Run python3 -IB verify.py RECOVERY_DIRECTORY")
    try:
        package = sealed(Path(__file__).resolve().parent)
        public = {n: (Path(sys.argv[1]) / n).read_bytes() for n in ORIGINAL}
        result = verify(package, public)
    except OSError:
        raise SystemExit("Cannot read a required file") from None
    except (ValueError, KeyError) as problem:
        raise SystemExit(f"Check failed ({problem})") from None
    print(f"Verified {result} for 10 selections, 21 file rows and 97 case rows.")
    print("Three original case times join directly to totals.tsv. The rest are supplemental.")


if __name__ == "__main__":
    main()
