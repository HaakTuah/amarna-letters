"""Read the fixed measurements and their unchanged source files. No project code is run."""
from collections import Counter
from hashlib import sha256
from pathlib import Path
import csv
import io
import json
import sys

HERE = Path(__file__).resolve().parent
PINS = {
    "loads.tsv": "d5aaf356ac319bd38a3a6134451689ec7ea8280ae1c575da2cb9726709d3f9d1",
    "selection.tsv": "0eb00458c12fccd18dd3c35ea193e4c3bc845b27c3514a95aac9b7fb4dd1827b",
    "boundaries.tsv": "4b09aeb56468f3d6259379d7537c129ebe76a30ac861d89a20e24d14780702c8",
    "imports.json": "42ab32f5b40b4cf7dc1ef4e941924cc0d2a705a6092e221abc5048e70fd24763",
    "results.json": "cdeb8de0853f06d339103fb1e74fcfe096c58ace1135604a70cd3ac3395727ae"
}


def require(value, what):
    if not value:
        raise ValueError(what)


def digest(data):
    return sha256(data).hexdigest()


def read(base, relative, expected):
    path = base / relative
    require(path.resolve(strict=True) == path and path.is_file(), "ordinary input file")
    raw = path.read_bytes()
    require(digest(raw) == expected, "check digest of " + relative)
    return raw.decode("utf-8")


def audit(data, root):
    def table(name, count):
        rows = list(csv.DictReader(io.StringIO(data[name + ".tsv"]), delimiter="\t"))
        require(len(rows) == count, "row count for " + name)
        return rows

    facts = json.loads(data["results.json"])
    spec = json.loads(data["imports.json"])
    path = spec["path"]
    require(path == facts["driver"] == "src/llm/src/node/file-exchange.ts", "adapter")
    variants = {v["id"]: v for v in spec["variants"]}
    require(list(variants) == ["direct", "types", "values", "facade"], "four routes")
    old = variants["direct"]
    original = read(root, path, old["digest"])
    require(original.count(old["v"]) == 1, "one input block")
    for v in variants.values():
        full = original.replace(old["v"], v["v"])
        require(digest(full.encode()) == v["digest"], "adapter variant")
    api = spec["facade"]
    require(digest(api["text"].encode()) == api["digest"], "protocol text")
    require(not (root/api["path"]).exists(), "expected the original main source")
    require(len(set(c["path"] for c in spec["callers"])) == facts["inputFiles"] == 5, "caller set")
    for caller in spec["callers"]:
        lines = read(root, caller["path"], caller["digest"]).splitlines()
        require(caller["adapter"] == caller["root"] + 1, "adjacent statements")
        for name, target in (("root", "@amarna/llm"), ("adapter", "@amarna/llm/node")):
            require(lines[caller[name]-1].endswith('from "' + target + '";'), "import source")

    observed = {}
    for r in table("loads", 14):
        key = r["layout"], r["entry"]
        require(key not in observed and r["tree"] == facts["measuredTrees"][key[0]], "tree")
        counts = [int(r[k]) for k in ("files", "engine", "game", "llm", "sdk")]
        require(counts[0] >= sum(counts[1:]), "module count")
        observed[key] = counts, r["set_sha256"], r["order_sha256"]

    def record(layout, entry="file"):
        return observed[layout, entry]

    require(record("direct") == record("types"), "type-only imports")
    require(record("direct")[0] == [372, 171, 80, 26, 0], "direct imports")
    require(record("values")[0] == [701, 171, 80, 59, 241], "root imports")
    require(record("facade")[0] == [373, 171, 80, 27, 0], "protocol")
    require(record("direct", "mind")[0][0] == 182 and record("direct", "game")[0][0] == 251, "game entries")
    for label in variants:
        require(record(label, "root") == record("direct", "root"), "first import")
        if label != "facade":
            require(record(label, "joined") == record("direct", "joined"), "sequential imports")
    require(record("values")[1] == record("direct", "joined")[1], "same files")
    require(record("values")[2] != record("direct", "joined")[2], "different request order")
    require(record("facade", "joined")[0][0] == 702, "sequential protocol")

    count = Counter()
    for row in table("selection", 25):
        enabled = [k for k in ("web", "code", "copy") if row[k] == "true"]
        require(enabled in ([], ["copy"], ["code"], ["web", "code"]), "output combination")
        require(row["code"] == row["matrix"], "matrix condition")
        count[enabled[0] if enabled else "idle"] += 1
    require(dict(count) == facts["selection"], "selection totals")

    base = facts["inactive"]
    require(base == 533 and facts["baseline"] == 532, "distinct counts")
    found = {}
    for row in table("boundaries", 10):
        additions = [] if row["findings"] == "-" else row["findings"].split(" | ")
        require(len(set(additions)) == int(row["added"]) == int(row["entries"]) - base, "added findings")
        require(row["protocol_edges"] == "4", "four protocol edges")
        found[row["layout"]] = len(additions)
    require([found[k] for k in variants] == [4, 3, 1, 0], "example boundary")
    require(found["accepted"] == 0 and all(found[k] == 1 for k in set(found)-set(variants)-{"accepted"}), "controls")
    return {"adapter_files": [record(k)[0][0] for k in variants], "callers": len(spec["callers"]),
            "examples": sum(count.values()), "boundaries": len(found)}


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Give the path of the main source directory")
    files = {k: read(HERE, k, h) for k,h in PINS.items()}
    print(json.dumps(audit(files, Path(sys.argv[1]).resolve(strict=True)), sort_keys=True))
