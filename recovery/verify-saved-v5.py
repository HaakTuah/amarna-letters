"""Verify already fetched Amarna recovery branches without a checkout.

Usage: python3 -I -S -B verify-saved-v5.py PATH_TO_TRUSTED_BARE_REPOSITORY saved-refs.tsv
Reads Git objects and the supplied expected receipt, and writes only temporary
indices and objects in a new temporary directory. No project code is run.
Works with the independent readback repository, not an arbitrary working copy.
Use a separate bare repository with the eleven original refs, or include newer
receipts in the same table. Require the exact expected refs and all parents.
"""
import csv,hashlib,io,json,re,subprocess,sys,tempfile
from pathlib import Path
main="a2a599fd13834691bad610c4e36e6b69e41f92aa"
parent="5619eb9521b3ab35320e0119522d8343ea639469"
prefix="recovery/20261227-"
headers="branch commit parent tree paths patch_sha256".split()
base={"1084-checks":"33abff34b71e1ddd86a46b60e4e9d9ac84cbc432",
      "1104-note":"0746efcb86fcfc6fa40b32551e96a6dccd62dc61",
      "1110-wrap":"14a10f6bdea3f59a3dcdc181ed657855a17cea48","combined":parent}
single={"1084-checks":"src/game/test/who-decides.test.ts",
        "1104-note":"docs/design/06-file-seats-and-the-agent-simulation.md",
        "1110-wrap":"src/web/src/styles/panels.css"}
def need(ok,why):
    if not ok:raise ValueError(why)
def sha(x):return hashlib.sha256(x).hexdigest()
def table(b):
    need(re.fullmatch(rb"[a-z0-9_/\t\n-]+\n",b) and b"\n\n" not in b,"expected plain receipt with LF")
    reader=csv.DictReader(io.StringIO(b.decode("ascii")),delimiter="\t")
    need(reader.fieldnames==headers,"columns")
    rows={}
    for v in reader:
        need(set(v)==set(headers) and all(v.values()),"complete row")
        name=v["branch"]
        need(name.startswith(prefix) and re.fullmatch("[a-z0-9-]{1,50}",name[len(prefix):]),"branch syntax")
        tag=name[len(prefix):]
        need(tag not in rows and v["parent"]==base.get(tag,main),"duplicate or parent mismatch")
        need(all(re.fullmatch("[0-9a-f]{40}",v[k]) for k in headers[1:4]),"object name")
        need(re.fullmatch("[1-9][0-9]?",v["paths"]) and re.fullmatch("[0-9a-f]{64}",v["patch_sha256"]),"patch fields")
        rows[tag]=v
    return rows
def verify(store,expected,tmp):
    root=Path(store).resolve(strict=True)
    need(root.is_dir() and (root/"objects").is_dir(),"repository")
    inputs=Path(expected).read_bytes()
    rows=table(inputs)
    need(set(base)|{"save","court-prices","systems","handover-1810","handover-1914"}<=set(rows),"missing original receipt")
    need({"inputs","flight"}<=set(rows),"source and flight references")
    need(len(set(v["commit"] for v in rows.values()))==len(rows),"duplicate commit")
    obj=tmp/"objects"
    obj.mkdir()
    env=dict(PATH="/usr/bin:/bin",LC_ALL="C",HOME=str(tmp),GIT_CONFIG_NOSYSTEM="1",GIT_CONFIG_GLOBAL="/dev/null",
             GIT_ATTR_NOSYSTEM="1",GIT_TERMINAL_PROMPT="0",GIT_NO_REPLACE_OBJECTS="1",GIT_NO_LAZY_FETCH="1",
             GIT_INDEX_FILE=str(tmp/"isolated-index"),GIT_ALTERNATE_OBJECT_DIRECTORIES=str(root/"objects"),GIT_OBJECT_DIRECTORY=str(obj))
    need(":" not in str(root),"unsupported path")
    def git(*args,send=b""):
        result=subprocess.run(["/usr/bin/git","--no-replace-objects","--no-lazy-fetch","--no-optional-locks",
            "--git-dir="+str(root),"-c","core.hooksPath=/dev/null","-c","core.fsmonitor=false","-c","protocol.allow=never",
            "-c","gc.auto=0","-c","maintenance.auto=false",*args],env=env,cwd=tmp,input=send,capture_output=True,timeout=60)
        need(result.returncode==0 and not result.stderr, args[0]+" failed "+result.stderr.decode("utf-8","replace")[:200])
        return result.stdout
    def one(*a):return git(*a).decode("ascii").strip()
    def names(c):
        entries={}
        for row in git("ls-tree","-z","-r","--full-tree",c).split(b"\0")[:-1]:
            meta,name=row.split(b"\t",1)
            m,k,s=meta.decode("ascii").split()
            path=name.decode("utf-8")
            need(path not in entries,"duplicate leaf")
            entries[path]=(m,k,s)
        return entries
    need(one("rev-parse","--is-bare-repository")=="true","use isolated bare readback")
    need(one("show","-s","--format=%P",parent)==main+" "+base["1110-wrap"],"test parent chain")
    need(one("rev-parse","--verify",main+"^{tree}")=="a3d95deb6f319e48cdc55d184bfca0e054322fb7","main")
    initial=names(main)
    listed=git("for-each-ref","--format=%(refname) %(objectname)","refs/heads/recovery/").splitlines()
    refs=[line.decode("ascii") for line in listed if line.startswith(("refs/heads/"+prefix).encode("ascii"))]
    need(sorted(refs)==sorted("refs/heads/"+v["branch"]+" "+v["commit"] for v in rows.values()),"ref set or tip")
    results={};bytag={};changed={}
    for tag,row in rows.items():
        c=row["commit"];p=row["parent"]
        need(one("cat-file","-t",c)=="commit","commit")
        need(one("show","-s","--format=%T %P",c)==row["tree"]+" "+p,"tree or parent")
        need(one("rev-list","--count",p+".."+c)=="1","ancestry")
        left=initial if p==main else names(p)
        right=names(c)
        paths=sorted(f for f in set(left)|set(right) if left.get(f)!=right.get(f))
        need(len(paths)==int(row["paths"]),"scope")
        if tag.startswith("handover-") or tag in ("systems","inputs","readers","cases","modules","measures","history"):
            need(all(f.startswith("recovery/") and f.count("/")==1 and f not in left for f in paths),"evidence scope")
        else:
            need(all(f.startswith(("src/","docs/design/"))for f in paths),"project scope")
        data={}
        for f in paths:
            need(re.fullmatch(r"(?:src|docs/design|recovery)/[A-Za-z0-9_./-]+",f) and ".." not in f,"scope path")
            need(right[f][0:2]==("100644","blob") and (f not in left or left[f][0:2]==right[f][0:2]),"mode or deletion")
            content=git("cat-file","blob",right[f][2])
            need(b"\x00" not in content and content.decode("utf8"),"expected non-empty text")
            need(one("rev-parse",c+":"+f)==right[f][2],"object mismatch")
            data[f]=sha(content)
        workflows="5222e4623d7593f5b26405ba48d22e198cf6ed7a" if tag in ("1104-note","1110-wrap") else "70597fa4172239eae9b6c3d126c2b3e2392afd92"
        need(one("rev-parse",c+":.github/workflows")==one("rev-parse",p+":.github/workflows")==workflows,"workflow identity")
        delta=git("diff","--binary","--full-index","--no-textconv","--no-ext-diff","--no-renames",p,c)
        need(sha(delta)==row["patch_sha256"],"patch digest")
        # No working files or user index. Apply and undo in the temporary index only.
        git("read-tree",p)
        old=one("write-tree")
        need(old==one("rev-parse",p+"^{tree}"),"initial index")
        for direction,want in [([],row["tree"]),(["--reverse"],old)]:
            args=["apply","--cached","--binary","--whitespace=error-all",*direction]
            git(*args,"--check","-",send=delta)
            git(*args,"-",send=delta)
            need(one("write-tree")==want,"reconstruction")
        if tag in ("systems","inputs","readers","cases","modules","measures","history") or tag.startswith("handover-"):
            name="recovery/SHA256SUMS"
            checks=git("cat-file","blob",right[name][2]).decode("ascii").splitlines()
            seen={}
            for item in checks:
                digest,key=item.split("  ",1)
                need("recovery/"+key not in seen and re.fullmatch("[0-9a-f]{64}",digest),"sum syntax")
                seen["recovery/"+key]=digest
            need({f:h for f,h in data.items() if f!=name}==seen,"complete payload")
            if tag=="readers":
                need("recovery/input-refs-2125.tsv" in data and "recovery/saved-2009.tsv" in data,"source tables")
                need(data["recovery/input-refs-2125.tsv"]=="8813610a62b084af2382cfd797a9daec68e2aab3b3da3f1ab6a947e28d96cff8","source receipt")
                need(data["recovery/saved-2009.tsv"]=="e05830f920d06274557e991269a8278badf4a74fcb34e317c3a9d916bb7f7085","earlier receipt")
            if tag.startswith("handover-"):
                revs=table(git("cat-file","blob",right["recovery/revisions.tsv"][2]))
                need(not any(k.startswith("handover-") for k in revs),"nested handover")
                need(all(rows.get(k)==v for k,v in revs.items()) and set(base)|{"save"}<=set(revs),"hand-over references")
                if tag!="handover-1810":need({"systems","court-prices"}<=set(revs),"expected measurements")
        if tag=="flight":
            need(paths==["src/engine/src/rules/court-flight.ts","src/engine/src/turn/kings-fate.ts","src/engine/test/court-flight.test.ts"],"flight scope")
        if tag=="inputs":need(paths==["recovery/"+x for x in ("README.md","SHA256SUMS","changes.tsv","inputs.tsv","read-inputs.py")],"input manifest scope")
        if tag in single:need(paths==[single[tag]],"single changed path")
        results[tag]={"commit":c,"parent":p,"tree":row["tree"],"paths":len(paths),"objects":data,"roundTrip":True}
        bytag[tag]=right;changed[tag]=paths
    final=bytag["combined"]
    need(all(final[f]==bytag[k][f] for k,f in single.items()),"single file match")
    need(len(changed["save"])==18 and len(changed["combined"])==29,"base count")
    prior=len([f for f in changed["save"] if final[f]==bytag["save"][f]])
    from_main=len([f for f in set(initial)|set(final) if final.get(f)!=initial.get(f)])
    need(prior==11 and from_main==37,"nonadditive paths")
    different = sorted(f for f in changed["save"] if final.get(f)!=bytag["save"][f])
    need(different == [
        "docs/design/04-models.md",
        "docs/design/61-the-rules-a-player-reads/07-playing-with-claude.md",
        "src/game/src/contracts.ts",
        "src/game/src/runner.ts",
        "src/llm/src/client.ts",
        "src/web/src/pages/Home.tsx",
        "src/web/src/session/storage.ts",
    ], "save file difference set")
    def tests(files):
        return {p:entry for p,entry in files.items() if re.fullmatch(r"src/[^/]+/test/.*\.test\.ts",p)}
    standalone, combined = tests(bytag["save"]), tests(final)
    need(len(standalone)==235 and len(combined)==239 and set(standalone)<=set(combined),"save test counts")
    new_tests=sorted(set(combined)-set(standalone))
    need(new_tests==["src/game/test/check-report.test.ts", "src/game/test/spy-report-exchange.test.ts",
                     "src/game/test/spy-report-keys.test.ts", "src/web/test/api-key.test.ts"], "added tests")
    need([p for p,entry in standalone.items() if combined[p]!=entry]==[single["1084-checks"]], "changed test file")
    print(json.dumps({"different":different,"newTests":new_tests,"sameTests":234,"verified":len(rows),"receipt":sha(inputs),"saveMatches":prior,"combinedFromMain":from_main,
                      "filesAcrossRefs":sum(len(v)for v in changed.values()),"results":results},sort_keys=True,indent=2))
if __name__=="__main__":
    need(len(sys.argv)==3 and sys.flags.isolated and sys.flags.no_site,"use python3 -I -S -B verify-saved-v5.py <bare> <receipt>")
    with tempfile.TemporaryDirectory(prefix="amarna-check-",dir="/tmp") as scratch:
        verify(*sys.argv[1:],Path(scratch))
