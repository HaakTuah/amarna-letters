// Compare these pinned public copies only. No project code is imported.
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"

function reconcile(bundles,hash) {
  const need=(condition,why)=>{ if(!condition)throw new Error(why) }
  const split=text=>{
    need(typeof text==="string" && text.endsWith("\n") && !text.includes("\r"),"line endings")
    return text.slice(0,-1).split("\n")
  }
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
  const unique=(xs,why)=>need(new Set(xs).size===xs.length,why)
  const num=n=>{
    need(/^(0|[1-9]\d*)$/.test(n) && Number.isSafeInteger(Number(n)),"number")
    return Number(n)
  }
  const sum=(xs,k)=>xs.reduce((n,x)=>n+num(x[k]),0)
  const rows=(b,key,title)=>{
    const [first,...rest]=split(b[key+".tsv"])
    const names=title.split(" ")
    need(first===names.join("\t"),key+" columns")
    return rest.map(l=>{
      const fields=l.split("\t")
      need(fields.length===names.length && fields.every(Boolean),key+" record")
      return Object.fromEntries(names.map((n,i)=>[n,fields[i]]))
    })
  }
  const manifest=(b,expected)=>{
    need(hash(b.SHA256SUMS)===expected,"pinned manifest")
    const entries=split(b.SHA256SUMS).map(v=>{
      const [h,key,...other]=v.split("  ")
      need(!other.length && Object.hasOwn(b,key) && key!=="SHA256SUMS" && hash(b[key])===h,"file checksum")
      return key
    })
    unique(entries,"repeated file")
    need(entries.length+1===Object.keys(b).length,"extra payload")
  }
  const common=rows(bundles.inputs,"inputs","id foundation tested_tree blobs planned_files paths_sha256 test_blobs_sha256")
  need(common.length===16,"input count")
  unique(common.map(x=>x.id),"input labels")
  unique(common.map(x=>x.tested_tree),"input trees")
  const joined = new Map()
  const plans = new Map()
  const ladder="src/game/test/who-decides.test.ts", replay="src/game/test/runner.test.ts", probe="src/web/test/probe.test.ts"
  const snapshots = []
  let previous=null
  for(const tag of ["1810","1914"]) {
    const b=bundles["handover-"+tag]
    const g=rows(b,"groups","id attempt role exit files passed failed skipped report_sha256")
    const t=rows(b,"totals","tag id scope published_commit published_tree tested_commit tested_tree status observed_files planned_files observed_cases passed failed skipped missing attempts controls failed_attempts case_times_ms reports_sha256 snapshot_sha256")
    const f=rows(b,"files","id attempt path passed failed skipped file_ms")
    const rev=rows(b,"revisions","branch commit parent tree paths patch_sha256")
    need(t.length===16 && rev.length===(tag==="1810"?5:7),"dimensions")
    unique(g.map(z=>z.id+"/"+z.attempt),"duplicate group")
    unique(g.map(z=>z.report_sha256),"repeated report")
    unique(f.map(z=>z.id+"/"+z.attempt+"/"+z.path),"file membership")
    unique(rev.map(z=>z.branch),"branch")
    const groupMap=new Map(g.map(x=>[x.id+"/"+x.attempt,[]]))
    const suiteFiles=[],controlFiles=[]
    for(const z of f) {
      need(/^src\/[a-z]+\/test\/[a-zA-Z0-9._/-]+\.test\.ts$/.test(z.path) && !z.path.includes(".."),"test path")
      const key=z.id+"/"+z.attempt
      need(groupMap.has(key),"file group")
      groupMap.get(key).push(z)
      need(num(z.passed)+num(z.failed)+num(z.skipped)>0,"no cases")
      num(z.file_ms)
      need((z.path===probe)===(z.skipped==="1"),"opt-in case")
      if(z.failed!=="0")need(z.failed==="1" && (
        z.id==="1091" && z.path===ladder && z.attempt==="long.1" ||
        z.id==="1110" && z.path===replay && z.attempt==="replay.1"),"failure attribution")
    }
    const summary=z=>[z.files,z.passed,z.failed,z.skipped].join("/")
    const items=xs=>xs.map(x=>x.attempt+"="+summary(x)).join(",")||"-"
    for(const x of g) {
      const paths=groupMap.get(x.id+"/"+x.attempt)
      need(paths.length>0 && Number(x.files)===paths.length,"group size")
      for(const k of ["passed","failed","skipped"])need(sum(paths,k)===num(x[k]),"group "+k)
      need(x.exit===(num(x.failed)>0?"1":"0") && /^[0-9a-f]{64}$/.test(x.report_sha256),"group exit")
      const role=x.attempt==="decision.1"?"control":"suite"
      need(x.role===role,"attempt role")
      if(role==="control") {
        need(x.id==="1091" && paths.length===1 && paths[0].path===ladder && paths[0].passed==="18","isolated control")
        controlFiles.push(...paths)
      } else suiteFiles.push(...paths)
    }
    unique(suiteFiles.map(x=>x.id+"/"+x.path),"duplicate test")
    need(controlFiles.length===1,"control count")
    const pick=(id,kind)=>suiteFiles.filter(x=>x.id===id && x.attempt===kind+".1").map(x=>x.path).sort()
    const isolated=pick("1104","isolated"),remaining=pick("1104","remaining")
    const part={isolated,remaining,replay:[replay],long:[...isolated,...remaining].sort()}
    const full=[...part.long,replay].sort()
    unique(full,"shared selection")
    need(full.length===42 && isolated.length===4 && isolated.includes(ladder),"long group size")
    for(let i=0;i<t.length;i++) {
      const z=t[i],r=common[i],id=z.id
      need(tag===z.tag && id===r.id && z.planned_files===r.planned_files && z.tested_tree===r.tested_tree,"source join")
      if(z.scope==="head")need(z.published_commit===r.foundation && z.tested_commit===r.foundation && z.published_tree===r.tested_tree,"published head")
      need(/^[0-9a-f]{64}$/.test(z.snapshot_sha256),"snapshot field")
      const groups=g.filter(x=>x.id===id),tests=groups.filter(x=>x.role==="suite"),controls=groups.filter(x=>x.role==="control")
      const chosen=suiteFiles.filter(x=>x.id===id)
      need(chosen.length===num(z.observed_files) && sum(tests,"files")===chosen.length,"selected files")
      for(const k of ["passed","failed","skipped"])need(sum(tests,k)===num(z[k]),"row "+k)
      need(num(z.observed_cases)===num(z.passed)+num(z.failed)+num(z.skipped) && z.skipped==="1","case total")
      const expected=tests.some(x=>x.attempt==="long.1")?["long","replay"]:["isolated","remaining","replay"]
      const missing=expected.filter(k=>!tests.some(x=>x.attempt===k+".1"))
      need((missing.join(",")||"-")===z.missing,"missing groups")
      need(tests[0].attempt===(id==="S"?"short.2":"short.1") && tests.length===1+expected.length-missing.length,"attempt count")
      for (const k of expected) if(!missing.includes(k)) need(same(pick(id,k),part[k]),"long membership")
      const plan=[...chosen.map(x=>x.path),...missing.flatMap(k=>part[k])].sort()
      unique(plan,"overlap")
      need(plan.length===num(z.planned_files),"plan count")
      if(plans.has(id))need(same(plans.get(id),plan),"plan changed")
      plans.set(id,plan)
      if(joined.has(r.test_blobs_sha256))need(same(joined.get(r.test_blobs_sha256),plan),"same inventory")
      joined.set(r.test_blobs_sha256,plan)
      need(items(tests)===z.attempts && items(controls)===z.controls,"attempt totals")
      const fails=tests.filter(x=>x.exit!=="0").map(x=>x.attempt).join(",") || "-"
      need(z.failed_attempts===fails,"failed group")
      const status=z.failed!=="0"?"failed":missing.length?"partial":"passed"
      need(status===z.status,"outcome")
      const time=id==="1091"?"long.1=ladder/123902/120000,decision.1=ladder/102106/120000":
        id==="1110"?"replay.1=replay/607032/600000":"-"
      need(z.case_times_ms===time,"time limits")
      const reports=Uint8Array.from(groups.flatMap(x=>x.report_sha256.match(/../g).map(v=>parseInt(v,16))))
      need(hash(reports)===z.reports_sha256,"report order")
    }
    if(previous) {
      for(const [k,next] of Object.entries({revisions:rev,groups:g,files:f})) {
        const prior=previous[k],observed=new Set(next.map(x=>JSON.stringify(x)))
        need(prior.every(x=>observed.has(JSON.stringify(x))),"dropped "+k)
      }
      need(g.length-previous.groups.length===4 && f.length-previous.files.length===10,"added results")
      for(const key of ["id","scope","published_commit","published_tree","tested_commit","tested_tree","planned_files"])
        need(same(t.map(r=>r[key]),previous.totals.map(r=>r[key])),"input changed")
    }
    previous={totals:t,groups:g,files:f,revisions:rev}
    snapshots.push({tag,revisions:rev.length,groups:g.length,files:suiteFiles.length,control:controlFiles.length,
      passed:sum(t,"passed"),failed:sum(t,"failed"),skipped:sum(t,"skipped"),file_ms:sum(suiteFiles,"file_ms"),
      complete:t.filter(x=>x.status==="passed").length,partial:t.filter(x=>x.status==="partial").length,
      outstanding:sum(t,"planned_files")-suiteFiles.length})
  }
  const pins={"handover-1810":"291d9bdc684b87ea4c93cb4bd0998ece327826b5ef781cf3eed3cc55d98f29e2",
    "handover-1914":"2d8c84ca5a69e582da7c1882910537cca64ac86ce89e89b19e1ea816dceda2e7",
    "inputs":"45e688fe8f4af5233cb87cd1ddab6388aca233d27cc5062bab0323d1e61852af"}
  for(const [name,expected] of Object.entries(pins))manifest(bundles[name],expected)
  return {snapshots,trees:plans.size,plannedFiles:[...plans.values()].reduce((n,r)=>n+r.length,0),
          testInventories:joined.size,distinctPaths:new Set([...plans.values()].flat()).size}
}

if (process.argv.length !== 5) throw new Error("Supply three recovery directories in order. Use 18:10, 19:14 and inputs.")
const payloads = {}
for (const [i,id] of ["handover-1810","handover-1914","inputs"].entries()) {
  const keys = id==="inputs" ? ["inputs.tsv","changes.tsv","read-inputs.py"] :
    ["files.tsv","groups.tsv","revisions.tsv","totals.tsv","evidence.md"]
  payloads[id]=Object.fromEntries(["README.md","SHA256SUMS",...keys].map(f=>
    [f,readFileSync(join(process.argv[i+2],f),"utf8")]))
}
const hash = s => createHash("sha256").update(s).digest("hex")
console.log(JSON.stringify(reconcile(payloads,hash)))
