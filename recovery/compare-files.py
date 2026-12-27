"""Read the fixed 19:14 public tables and compare the nine PR heads in local Git.

Linux, Python 3.11+ and an installed recent /usr/bin/git. Supply two external
directories containing the pinned handover and source input files, then the
trusted Git directory. No checkout, lazy fetch, network or project execution.
"""
from collections import Counter, defaultdict
from pathlib import Path
import csv
import hashlib
import io
import json
import re
import subprocess
import sys

FILES = "3f53491850fbf9c97a6d7a69fb3b84d6e1cc0fa9e6a295b65e7aeb951dc1a927"
GROUPS = "b5653f8763abb20dcf78eceb207a8dea41a2693aafd43db6266768e0d59a3e12"
TOTALS = "4cd359443bd2734eedb6377f57b677def86f2aaafc5b0ed75009c500a649cf44"
INPUTS = "ac4076f78eda097524001818b6c5cb5cf50f39641c65ede785b7f548d861e8eb"
PIVOT = "1093"
HEADS = {"1074","1077","1085","1091","1093","1095","1096","1098","1100"}
REPLAY = "src/game/test/runner.test.ts"
LADDER = "src/game/test/who-decides.test.ts"
FOUR = {LADDER, "src/game/test/model-layer.test.ts",
        "src/game/test/sleep-reading.test.ts", "src/web/test/canary.test.ts"}


def need(check, what):
    if not check:
        raise ValueError(what)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def rows(folder, name, pin):
    f = folder / name
    need(f.is_file() and not f.is_symlink() and f.stat().st_size < 400000, name)
    data = f.read_bytes()
    need(sha(data) == pin, name + " digest")
    return list(csv.DictReader(io.StringIO(data.decode("ascii")), delimiter="\t"))


def git(repo, *args):
    return subprocess.run(
        ["/usr/bin/git","--no-lazy-fetch","--no-replace-objects","--no-optional-locks",
         "-c","core.hooksPath=/dev/null","-c","protocol.allow=never","--git-dir="+str(repo),*args],
        env={"GIT_CONFIG_NOSYSTEM":"1","GIT_CONFIG_GLOBAL":"/dev/null","GIT_TERMINAL_PROMPT":"0",
             "LC_ALL":"C","PATH":"/usr/bin:/bin"},
        cwd=repo, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, check=True).stdout


def tree(repo, row):
    commit, expected = row["foundation"], row["tested_tree"]
    need(re.fullmatch("[0-9a-f]{40}", commit), "commit ID")
    need(git(repo, "show", "-s", "--format=%T", commit).decode().strip() == expected, "input tree")
    files = {}
    for entry in git(repo, "ls-tree", "-r", "-z", commit).split(b"\0"):
        if entry:
            metadata, name = entry.decode("ascii").split("\t", 1)
            mode, kind, blob = metadata.split()
            need(name not in files and kind == "blob" and mode in ("100644","100755"), "entry")
            files[name] = mode + " " + blob
    need(len(files) == int(row["blobs"]), "file count")
    need(fingerprint(files) == row["paths_sha256"], "source inventory")
    tests = {k:v for k,v in files.items() if re.fullmatch(r"src/[^/]+/test/.*\.test\.ts", k)}
    need(len(tests) == int(row["planned_files"]), "test count")
    need(fingerprint(tests) == row["test_blobs_sha256"], "test inventory")
    return files, set(tests)


def fingerprint(files):
    return sha("".join(f"{files[p]} {p}\n" for p in sorted(files)).encode("ascii"))


def compare(snapshot, sources, repo):
    a = rows(snapshot,"files.tsv",FILES)
    b = rows(snapshot,"groups.tsv",GROUPS)
    c = rows(snapshot,"totals.tsv",TOTALS)
    d = rows(sources,"inputs.tsv",INPUTS)
    need(len(a)==3444 and len(b)==42 and len(c)==len(d)==16, "shape of fixed snapshot")
    groups = {(r["id"],r["attempt"]):r for r in b}
    need(len(groups)==len(b), "group IDs")
    by_group, per_case = defaultdict(list), defaultdict(dict)
    for row in a:
        label, attempt, path = row["id"], row["attempt"], row["path"]
        g = groups[label,attempt]
        by_group[label,attempt].append(row)
        if g["role"] == "suite":
            need(path not in per_case[label], "repeated file")
            per_case[label][path] = row
        else:
            need((label,path,attempt)==("1091",LADDER,"decision.1"), "control")
    for key, g in groups.items():
        need(len(by_group[key])==int(g["files"]), "group count")
        for k in ("passed","failed","skipped"):
            need(sum(int(row[k]) for row in by_group[key])==int(g[k]), "case count")
    trees, seen, missing, all_ids, complete = {}, {}, {}, set(), set()
    common = {p for p,r in per_case[PIVOT].items() if not r["attempt"].startswith("short.")}
    need(len(common)==42 and FOUR|{REPLAY} <= common, "42 files")
    for r, i in zip(c,d,strict=True):
        label = i["id"]
        need(label==r["id"] and label not in all_ids and i["tested_tree"]==r["tested_tree"], "table join")
        all_ids.add(label)
        positions = set(per_case[label])
        need(len(positions)==int(r["observed_files"]), "recorded count")
        if r["status"] != "partial":
            complete.add(label)
            need(len(positions)==int(r["planned_files"]), "completed groups")
            need({p for p,v in per_case[label].items() if not v["attempt"].startswith("short.")}==common, "heavy paths")
        if r["scope"]=="head":
            need(r["tested_commit"]==i["foundation"]==r["published_commit"], "head")
            files, tests = tree(repo,i)
            need(positions <= tests, "reported file absent")
            trees[label] = files
            missing[label] = len(tests-positions)
            need(tests-positions == (set() if label in complete else common), "missing set")
            seen[label] = fingerprint({p:files[p] for p in common})
    need(set(trees)==HEADS and len(complete)==10, "head count")
    need(len(set(seen.values()))==1, "different test inputs")
    changes, source_sets, baseline = {}, {}, trees[PIVOT]
    for label, files in sorted(trees.items()):
        changes[label] = sorted(p for p in set(files)|set(baseline) if files.get(p)!=baseline.get(p))
        source_sets[label] = {}
        for domain in ("engine","game","llm","web","batch"):
            prefix = "src/"+domain+"/src/"
            subset = {p:v for p,v in files.items() if p.startswith(prefix)}
            need(subset, domain)
            source_sets[label][domain] = fingerprint(subset)
    ms = Counter()
    totals = {}
    for label in sorted(complete):
        sections = Counter()
        for p,row in per_case[label].items():
            part = "short" if p not in common else "replay" if p==REPLAY else "four" if p in FOUR else "other37"
            duration_ms = int(row["file_ms"])
            sections[part] += duration_ms
            ms[p] += duration_ms
        totals[label] = dict(sections)
    count = sum(len(per_case[label]) for label in complete)
    need(count==2322 and sum(ms.values())==36709676, "duration accounting")
    need(sum(ms[p] for p in common)==33229980 and ms[REPLAY]+ms[LADDER]==9913150,"group accounting")
    return dict(table="1914", compared_to=PIVOT, head_paths_sha256=seen[PIVOT], missing=missing,
                paths=sorted(common), changes=changes, production_path_digests=source_sets,
                full_selection_file_ms=totals, complete_file_rows=count, total_ms=sum(ms.values()),
                common_ms=sum(ms[p] for p in common), top_ten_ms=sorted(ms.items(),key=lambda x:(-x[1],x[0]))[:10])


if __name__ == "__main__":
    need(len(sys.argv)==4,"Use the 19:14 tables directory, source input directory and trusted Git directory.")
    print(json.dumps(compare(*(Path(x).resolve(strict=True)for x in sys.argv[1:])),sort_keys=True,indent=2))
