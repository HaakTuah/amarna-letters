"""Check 16 source trees without a checkout, index, network, project runtime or test run.

Run with Python 3.11+ and recent Git on Linux. Give the Git directory of a trusted
local repository holding the recorded commits. See README.md for the inventory.
"""
import csv
import hashlib
import io
import re
import subprocess
import sys
from functools import cache
from pathlib import Path

MAIN = "a2a599fd13834691bad610c4e36e6b69e41f92aa"
REPORT = "cd3b6e186b23db7fa9b7f1bb4bb1f6be23df6599"
DIRECTORY = Path(__file__).resolve().parent
INPUTS = "ac4076f78eda097524001818b6c5cb5cf50f39641c65ede785b7f548d861e8eb"
CHANGES = "5ed1c2dcac169a21811b0c8e9b72f18d2d72ce4b8ad368de3f7bade9181f4e9a"
TOTALS = "4cd359443bd2734eedb6377f57b677def86f2aaafc5b0ed75009c500a649cf44"
VITEST = "c6d10a3e921dbd44253cdb98dbfbce1a967073ea"
PATHS = {"1078": 4, "1104": 10, "1108": 4, "1110": 13}
# At these two historical paths the blob came from neither parent alone.
# Use exact records from main, only after verifying the old contents on both sides.
SPLICES = {
    ("1078", "package-lock.json"): (
        "lock-fields", "62d2861980eb9e7a7fc342f0da9438583ff0abf9",
        (3183, 3184, 3185, 3378, 3379, 3380), (3171, 3172, 3173, 3366, 3367, 3368)),
    ("1110", "SECURITY.md"): (
        "document-lines", "5045696775ff95a1dc061022d6cb8e504d299e9a", (3, 42), (3, 42)),
}


def require(value, message):
    if not value:
        raise ValueError(message)


def object_id(kind, data):
    """Git's identifier for this repository's uncompressed objects."""
    header = f"{kind} {len(data)}\0".encode("ascii")
    return hashlib.sha1(header + data, usedforsecurity=False).hexdigest()


def table(raw, expected):
    require(hashlib.sha256(raw).hexdigest() == expected, "table digest")
    return list(csv.DictReader(io.StringIO(raw.decode("utf-8")), delimiter="\t"))


def git(*args, data=None):
    return subprocess.run(
        ["/usr/bin/git", "--no-lazy-fetch", "--no-replace-objects", "--no-optional-locks",
         "-c", "core.hooksPath=/dev/null", "-c", "protocol.allow=never",
         "--git-dir=" + str(REPOSITORY), *args],
        cwd=REPOSITORY, input=data if data is not None else b"", check=True,
        env={"PATH": "/usr/bin:/bin", "LC_ALL": "C", "GIT_CONFIG_GLOBAL": "/dev/null",
             "GIT_CONFIG_NOSYSTEM": "1", "GIT_TERMINAL_PROMPT": "0"},
        stdout=subprocess.PIPE).stdout


def tree_id(files):
    """Rebuild Git trees from file names, modes and IDs. Use the Git directory sort order."""
    directories = {b"": {}}
    for path, (mode, oid) in files.items():
        components = path.encode("ascii").split(b"/")
        parent = b""
        for name in components[:-1]:
            key = parent + name + b"/"
            directories.setdefault(key, {})
            parent = key
        directories[parent][components[-1]] = mode.encode() + b" " + components[-1] + b"\0" + bytes.fromhex(oid)
    for folder in sorted(directories, key=len, reverse=True):
        entries = directories[folder]
        identifier = object_id("tree", b"".join(entries[k] for k in sorted(entries)))
        if not folder:
            return identifier
        name = folder[:-1].split(b"/")[-1]
        parent = folder[:-len(name)-1]
        require(name not in directories[parent], "file and directory conflict")
        directories[parent][name + b"/"] = b"40000 " + name + b"\0" + bytes.fromhex(identifier)


@cache
def inventory(commit):
    require(re.fullmatch("[0-9a-f]{40}", commit), "commit id")
    header = git("cat-file", "commit", commit)
    require(object_id("commit", header) == commit, "commit content")
    root = header.splitlines()[0].decode("ascii")
    files = {}
    for record in git("ls-tree", "-r", "-z", commit).split(b"\0"):
        if not record:
            continue
        fields, raw = record.split(b"\t", 1)
        mode, kind, oid = fields.decode("ascii").split()
        path = raw.decode("ascii")
        require(kind == "blob" and mode in ("100644", "100755") and path not in files, "file metadata")
        files[path] = mode, oid
    require("tree " + tree_id(files) == root, "source tree")
    return files


def contents(commit, path):
    _, oid = inventory(commit)[path]
    data = git("cat-file", "blob", oid)
    require(object_id("blob", data) == oid, "blob content")
    return data


def read_change(row, files, synthetic):
    path, source = row["path"], row["source"]
    mode, oid = inventory(source)[path]
    require(row["mode"] == mode == "100644", "mode")
    require(files.get(path, ("-", "-"))[1] == row["before"], "previous file")
    special = SPLICES.get((row["id"], path))
    if special:
        method, ancestor, main_lines, head_lines = special
        require(method == row["method"], "method")
        old, current, candidate = [
            contents(k, path).splitlines(keepends=True) for k in (ancestor, MAIN, source)]
        require(len(current) == len(old), "base length")
        different = tuple(i for i, lines in enumerate(zip(old, current, strict=True), 1)
                          if lines[0] != lines[1])
        require(different == main_lines, "main differences")
        for i, j in zip(main_lines, head_lines, strict=True):
            require(candidate[j-1] == old[i-1], "original line")
            candidate[j-1] = current[i-1]
        data = b"".join(candidate)
        oid = object_id("blob", data)
        synthetic[oid] = data
    else:
        require(row["method"] == "blob", "direct file")
    require(row["after"] == oid, "recorded file")
    files[path] = mode, oid


def manifest(files):
    rows = "".join(f"{mode} {oid} {p}\n" for p, (mode, oid) in sorted(files.items()))
    return hashlib.sha256(rows.encode("ascii")).hexdigest()


def verify_blobs(identifiers, synthetic):
    require(len(synthetic) == 2 and set(synthetic) <= identifiers, "historical files")
    wanted = sorted(identifiers.difference(synthetic))
    size = sum(map(len, synthetic.values()))
    for i in range(0, len(wanted), 64):
        group = wanted[i:i+64]
        data = git("cat-file", "--batch", data="".join(h + "\n" for h in group).encode())
        stream = io.BytesIO(data)
        for h in group:
            name, kind, length = stream.readline().decode("ascii").split()
            require(name == h and kind == "blob", "missing blob")
            body = stream.read(int(length))
            require(len(body) == int(length) and stream.read(1) == b"\n", "length")
            require(object_id("blob", body) == h, "file content")
            size += len(body)
        require(not stream.read(), "extra output")
    return size


def verify():
    inputs = table((DIRECTORY / "inputs.tsv").read_bytes(), INPUTS)
    changes = table((DIRECTORY / "changes.tsv").read_bytes(), CHANGES)
    reports = table(contents(REPORT, "recovery/totals.tsv"), TOTALS)
    require(len(inputs) == len(reports) == 16 and len(changes) == sum(PATHS.values()), "counts")
    require(len({(r["id"], r["path"]) for r in changes}) == len(changes), "duplicate change")
    require(len({r["id"] for r in inputs}) == len(inputs), "duplicate input")
    synthetic, identifiers = {}, set()
    for row, result in zip(inputs, reports, strict=True):
        label = row["id"]
        require(label == result["id"] and row["tested_tree"] == result["tested_tree"], "tested id")
        foundation = row["foundation"]
        require((label in PATHS) == (foundation == MAIN), "foundation")
        files = dict(inventory(foundation))
        refinements = [r for r in changes if r["id"] == label]
        require(len(refinements) == PATHS.get(label, 0), "changes per input")
        for change in refinements:
            read_change(change, files, synthetic)
        require(tree_id(files) == row["tested_tree"], "tested tree")
        require(files["vitest.config.ts"] == ("100644", VITEST), "test configuration")
        tests = {p: files[p] for p in files if re.fullmatch(r"src/[^/]+/test/.*\.test\.ts", p)}
        require(str(len(tests)) == row["planned_files"] == result["planned_files"], "planned files")
        require(str(len(files)) == row["blobs"] and manifest(files) == row["paths_sha256"], "all paths")
        require(manifest(tests) == row["test_blobs_sha256"], "test paths")
        identifiers.update(oid for _, oid in files.values())
        print(label, row["tested_tree"], len(tests), "planned test files")
    size = verify_blobs(identifiers, synthetic)
    print(len(inputs), "trees,", len(identifiers), "unique blobs,", size, "bytes verified")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Give a local Git directory with the pinned objects.")
    REPOSITORY = Path(sys.argv[1]).resolve(strict=True)
    require((REPOSITORY / "objects").is_dir(), "Git directory")
    verify()
