"""Verify the four historical #1049 removals and the exact game changes in #1094.

Local trusted Git directory, Python 3.11+ and recent /usr/bin/git. This checks
recorded objects only. It makes no branch or baseline changes and performs no
application execution. This is independent of the installed shape reader.
"""
import hashlib
import json
from pathlib import Path
import subprocess
import sys

BEFORE = "d3596ef68e157175c82c9474a7e9e1df36cd09f9"
REVIEWED = "23de61dc750205727a6680463a1b69a0fa5a54b6"
MAIN = "a2a599fd13834691bad610c4e36e6b69e41f92aa"
FILES = [
    ("checks/shape-baseline.json", "ded9d57d26fc9c575d526fec665d046de691554c", "df9cb4af019e26248db63705b02b456dccef960a196023f537c50a1f732e2fd4", "c1e6831adf9a3a1c4111c9c3c7165eddb41a8b2e", "dd4bab8f9e793d2a1c7cafe7592df91ca5a121a941f50d2b6c2f36136cb6e6f0"),
    ("src/game/src/bots/errands.ts", "a5e245d0fee000e7c73d2c3b8210fb18bf173eae", "7c5cfef25fb3096f9abdc6ad3de5b48c4b2888cfa13cb89973ae2cdcb4d1d8d4", "8e620e2804345880e0b718bbcc402891fe69817f", "649cb4c8cfb94e147b7b1f08d7f6a909327c609a66e7ced9d546f6414e5c15f5"),
    ("src/game/src/bots/statecraft-court.ts", "f2287e6d6c82319a458ef499d15112cdae349309", "6a24407bf34d85c2ac894131b9aea985a5d644362d9d7911ae5ee203bf8bc8cb", "d742dfcbb9ab9449119c074d976e73ee0a698beb", "62c9ff79e1daf67dfa1064db4b9611738dad7ce0cd188179a38cdc2c62e0e207"),
    ("src/game/test/court-hiring.test.ts", "-", "-", "71a933e4995258c99e7e01258431fa5e5cc16636", "136905cde62b50d30b150601b3f242c68f8e2ef33c6db5b1561939f9c94c437a"),
]
REMOVED = (
    "cycle: src/game/src/bots/errands.ts -> src/game/src/bots/statecraft-court.ts",
    "cycle: src/game/src/bots/rides.ts -> src/game/src/bots/errands.ts",
    "cycle: src/game/src/bots/statecraft-court.ts -> src/game/src/bots/errands.ts",
    "cycle: src/game/src/bots/statecraft-court.ts -> src/game/src/bots/rides.ts",
)


def need(ok, reason):
    if not ok:
        raise ValueError(reason)


def git(repo, *args):
    return subprocess.run(
        ["/usr/bin/git","--no-lazy-fetch","--no-replace-objects","--no-optional-locks",
         "-c","core.hooksPath=/dev/null","-c","protocol.allow=never","--git-dir="+str(repo),*args],
        env={"GIT_CONFIG_NOSYSTEM":"1","GIT_CONFIG_GLOBAL":"/dev/null","GIT_TERMINAL_PROMPT":"0",
             "LC_ALL":"C","PATH":"/usr/bin:/bin"},
        cwd=repo, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, check=True).stdout


def read_revision(repo, ref, after):
    result = []
    for path, left, ld, right, rd in FILES:
        oid, digest = (right, rd) if after else (left, ld)
        entry = git(repo, "ls-tree", "-z", ref, "--", path)
        if oid == "-":
            need(entry == b"", "new test already present")
            result.append(None)
            continue
        need(entry == ("100644 blob " + oid + "\t" + path + "\0").encode(), path + " metadata")
        data = git(repo, "cat-file", "blob", oid)
        need(hashlib.sha256(data).hexdigest() == digest, path + " contents")
        result.append(data)
    return result


def check_list(old, new):
    a, b = json.loads(old), json.loads(new)
    need(len(a["reads"]) == 12 and a["reads"] == b["reads"], "readers")
    need(len(a["listed"]) == 536 and len(b["listed"]) == 532, "list sizes")
    need([sum(k.startswith("cycle: ") for k in v["listed"]) for v in (a,b)] == [138,134], "cycles")
    expected = old
    for item in REMOVED:
        line = ('    "' + item + '": true,\n').encode()
        need(expected.count(line) == 1 and a["listed"].pop(item, None) is True, item)
        expected = expected.replace(line, b"")
    need(a == b and expected == new, "unrelated exception, value or byte changed")


def check_move(old, new):
    # Keep line endings. The zero-based slices refer only to the two pinned originals.
    errands, court = (s.decode().splitlines(keepends=True) for s in old[1:3])
    need(errands[11] == 'import { reliability, wouldPay } from "./statecraft-court.ts";\n', "old import")
    need(court[54] == 'import type { Personality } from "./personality.ts";\n', "type")
    need(court[57].startswith("const Blemishes = ") and court[125].startswith("export function wouldPay("), "terms")
    errands[8] = errands[8].replace("MoneyData, feeFor", "MoneyData, count, feeFor")
    errands[11] = court[54]
    # The array, case-insensitive search, reliability and price test move from court.
    pricing = [s.replace("export function wouldPay", "function wouldPay") for s in court[121:129]]
    raw = (errands[:18] + [court[57], "\n"] + court[98:107] + errands[18:91] + pricing + errands[91:])
    need("".join(raw).encode() == new[1], "errands source")
    remnant = (court[:54] + court[55:57] + ["export { reliability };\n", "\n"]
               + court[58:98] + court[108:121] + court[129:])
    remnant[48] = remnant[48].replace("freeAtCourt }", "freeAtCourt, reliability }")
    need("".join(remnant).encode() == new[2], "court source")


def verify(repo):
    parents = git(repo, "show", "-s", "--format=%P", MAIN).decode().split()
    need(parents == [BEFORE, REVIEWED], "merge parents")
    expected = [("A" if x[1] == "-" else "M") + "\t" + x[0] for x in FILES]
    for ref in (REVIEWED, MAIN):
        changed = git(repo, "diff", "--name-status", "--no-ext-diff", "--no-textconv",
                      "--no-renames", BEFORE, ref).decode().splitlines()
        need(changed == expected, "whole change scope")
    need(git(repo, "rev-parse", REVIEWED+"^{tree}") == git(repo, "rev-parse", MAIN+"^{tree}"), "final tree")
    old = read_revision(repo, BEFORE, False)
    new = read_revision(repo, REVIEWED, True)
    need(read_revision(repo, MAIN, True) == new, "landed files")
    check_list(old[0], new[0])
    check_move(old, new)
    return dict(before=536, after=532, reads=12, cycle_edges=[138,134], removed=REMOVED,
                reviewed=REVIEWED, landed=MAIN, other_paths_changed=0, moved_bodies_identical=True)


if __name__ == "__main__":
    need(len(sys.argv)==2, "Give the trusted local Git directory.")
    print(json.dumps(verify(Path(sys.argv[1]).resolve(strict=True)),sort_keys=True,indent=2))
