// Check a fixed set of existing observations. Supply the published 19:14 recovery directory.
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { createHash } from "node:crypto"

function compare(rows, published, hash) {
  const require = (ok, what) => { if (!ok) throw new Error(what) }
  const same = (a,b) => JSON.stringify(a) === JSON.stringify(b)
  const read = (text, header, count) => {
    require(/^[ -~\t\n]+\n$/.test(text), "ASCII table with final newline expected")
    const [first,...records] = text.slice(0,-1).split("\n")
    const names = header.split(" ")
    require(first === names.join("\t") && records.length === count, "table shape")
    return records.map(line => {
      const fields = line.split("\t")
      require(fields.length === names.length && fields.every(Boolean), "fields")
      return Object.fromEntries(names.map((n,i) => [n,fields[i]]))
    })
  }
  const integer = x => {
    require(/^(0|[1-9]\d*)$/.test(x) && Number.isSafeInteger(Number(x)), "count")
    return Number(x)
  }
  const sum = (a,key) => a.reduce((n,r) => n + integer(r[key]), 0)
  const list = (a,key) => a.map(r => r[key]).join(" ")
  const selected = "1071 1077 1078 1084 1085 1091 1093 1095 1096 1098"
  const runs = read(rows.runs, "pr head checkout merged_into pages_blob run selection_or_preview_job pr_paths compared_from paths web_paths selection vitest_files passed skipped smoke_job smoke_step result", 15)
  const shards = read(rows.shards, "pr shard job files passed skipped paths_sha256", 40)
  const files = read(rows.membership, "path "+selected, 234)
  const cases = read(rows.cases, "pr test blob job tests file_ms case_ms", 20)
  const of = (a,id) => a.filter(r => r.pr === id)
  require(list(runs,"pr") === "1071 1074 1077 1078 1084 1085 1091 1093 1095 1096 1098 1100 1104 1108 1110", "runs")
  require(list(runs.filter(r=>r.selection==="shards"),"pr") === selected, "code")
  require(list(runs.filter(r=>r.selection==="notes"),"pr") === "1074 1100", "notes")
  require(list(runs.filter(r=>r.selection==="preview"),"pr") === "1104 1108 1110", "previews")
  require(new Set(shards.map(r=>r.job)).size===40, "unique jobs")
  require(new Set(runs.map(r=>r.run)).size===15, "unique runs")
  require(files.every((r,i) => /^src\/[a-z]+\/test\/[a-zA-Z0-9./_-]+\.test\.ts$/.test(r.path) &&
    !r.path.includes("..") && (!i || files[i-1].path < r.path)), "ordered test paths")
  require(list(runs.filter(r=>r.selection!=="preview" && r.compared_from!==r.merged_into),"pr") === "1077 1078 1085", "comparison base")
  const scheduled = {}
  for (const r of runs) {
    const id = r.pr, tests = of(shards,id), samples = of(cases,id)
    const preview = r.selection==="preview", selected = r.selection==="shards"
    require([r.head,r.checkout,r.merged_into,r.pages_blob].every(x => /^[a-f0-9]{40}$/.test(x)), "revision")
    require(integer(r.run)>0 && integer(r.selection_or_preview_job)>0 && integer(r.pr_paths)>0, "job")
    if (preview) {
      require([r.compared_from,r.paths,r.web_paths,r.smoke_job].every(x=>x==="-"), "preview jobs")
    } else {
      require(/^[a-f0-9]{40}$/.test(r.compared_from) && integer(r.smoke_job)>0 &&
        integer(r.paths)>=integer(r.pr_paths) && integer(r.web_paths)<=integer(r.paths), "path counts")
      require((r.compared_from===r.merged_into)===(r.paths===r.pr_paths), "range")
    }
    const expected = preview ? "withheld" : id==="1084" ? "skipped" :
      r.web_paths==="0" ? "no-job-step" : id==="1098" ? "failure" : "success"
    require(expected===r.smoke_step && r.result===(id==="1098"?"failure":"success"), "smoke outcome")
    require(sum(tests,"files")===integer(r.vitest_files) && sum(tests,"passed")===integer(r.passed) &&
      sum(tests,"skipped")===integer(r.skipped) && r.skipped===(selected?"1":"0"), "test totals")
    if (!selected) {
      require(!tests.length && !samples.length && !(integer(r.passed)+integer(r.vitest_files)), "absent tests")
      continue
    }
    require(list(tests,"shard")==="1 2 3 4" && list(samples,"test")==="ladder replay", "four shards")
    require(files.every(f=>/^[-1-4]$/.test(f[id])), "shard cell")
    scheduled[id] = files.filter(f=>f[id]!=="-").map(f=>f.path)
    for (const j of tests) {
      const names = files.filter(f=>f[id]===j.shard).map(f=>f.path)
      require(names.length===integer(j.files) && integer(j.job)>0, "shard size")
      require(hash(names.join("\n")+"\n")===j.paths_sha256, "shard membership")
      require(names.includes("src/web/test/probe.test.ts")===(j.skipped==="1"), "optional test")
    }
    for (const m of samples) {
      const replay = m.test==="replay", changed = id==="1084"
      const path = "src/game/test/"+(replay?"runner":"who-decides")+".test.ts"
      const shard = files.find(f=>f.path===path)[id]
      require(tests.find(j=>j.shard===shard)?.job===m.job, "case job")
      const blob = replay ? "1533ff7bd4f676f9abf3869aae7220afce3e9910" :
        changed ? "03a2757b09a8e0bfa4f3939b7a1b58c1d3844331" : "e4e8fc8f92f89a03ceaed8ac6d18146b5be8d54b"
      require(m.blob===blob && integer(m.tests)===(replay ? 7 : changed ? 19 : 18), "source and count")
      require(integer(m.case_ms)>0 && integer(m.case_ms)<=integer(m.file_ms), "case duration")
    }
  }
  require(sum(runs,"vitest_files")===2295 && sum(runs,"passed")===18915 && sum(runs,"skipped")===10, "cross-run counts")
  require(hash(published.files)==="3f53491850fbf9c97a6d7a69fb3b84d6e1cc0fa9e6a295b65e7aeb951dc1a927", "19:14 files")
  require(hash(published.totals)==="4cd359443bd2734eedb6377f57b677def86f2aaafc5b0ed75009c500a649cf44", "19:14 totals")
  const local = read(published.files, "id attempt path passed failed skipped file_ms", 3444)
  const totals = read(published.totals, "tag id scope published_commit published_tree tested_commit tested_tree status observed_files planned_files observed_cases passed failed skipped missing attempts controls failed_attempts case_times_ms reports_sha256 snapshot_sha256", 16)
  const paths = (id,omitShort=false) => local.filter(f=>f.id===id && f.attempt!=="decision.1" &&
    (!omitShort || f.attempt!=="short.1")).map(f=>f.path).sort()
  const long = paths("1093",true)
  require(long.length===42 && same(long,paths("1098",true)), "shared plan")
  const study = read(rows.long,"path group blob1077 passed ms1077 ms1085 ms1095 ms1096",42)
  const ids = ["1077","1085","1095","1096"]
  const pending = totals.filter(t=>t.status==="partial")
  require(list(pending,"id")==="1085 1095 1096 1074 1077 1100" &&
    pending.every(t=>integer(t.planned_files)-integer(t.observed_files)===42 &&
      t.missing==="isolated,remaining,replay" && t.tested_commit===t.published_commit), "remaining local groups")
  require(pending.filter(t=>scheduled[t.id]).map(t=>t.id).sort().join()===ids.join(), "historical overlap")
  require(study.every((s,i)=>s.path===long[i]), "long paths")
  for (const s of study) {
    const row = local.find(f=>f.id==="1091" && f.attempt!=="decision.1" && f.path===s.path)
    require(row.skipped==="0" && integer(row.passed)+integer(row.failed)===integer(s.passed), "long case count")
    const group = local.find(f=>f.id==="1093" && f.path===s.path).attempt
    require(group===s.group+".1", "group")
    require(/^[a-f0-9]{40}$/.test(s.blob1077), "test blob")
    for (const id of ids) {
      const ms = integer(s["ms"+id])
      require(ms>0 && scheduled[id].includes(s.path), "long observation")
      const sample = s.path==="src/game/test/runner.test.ts" ? "replay" :
        s.path==="src/game/test/who-decides.test.ts" ? "ladder" : ""
      if (sample) {
        const point = of(cases,id).find(x=>x.test===sample)
        require(s.blob1077===point.blob && s["ms"+id]===point.file_ms && s.passed===point.tests, "case match")
      }
    }
  }
  const grouped = ["isolated","remaining","replay"].map(g=>{
    const rows = study.filter(s=>s.group===g)
    return [rows.length,sum(rows,"passed")]
  })
  require(same(grouped,[[4,47],[37,329],[1,7]]), "group sizes")
  require(same(ids.map(id=>sum(study,"ms"+id)),[2245798,2523418,2220618,2246553]), "duration totals")
  require(hash(rows.long)==="477c22e42d1dc5aaf03b7cf73a02634c1d33fd8b2d0e1d488c85766191ee6c42", "long extract")
  const matched=[], differences={}
  for (const r of runs.filter(x=>scheduled[x.pr] && x.pr!=="1071")) {
    const id = r.pr, a = totals.find(t=>t.id===id)
    require(a.published_commit===r.head, "head")
    const b = paths(id)
    require(b.length===integer(a.observed_files), "local observations")
    const plan = b.concat(a.status==="partial"?long:[]).sort()
    require(plan.length===integer(a.planned_files) && new Set(plan).size===plan.length, "plan")
    const hist = scheduled[id]
    if (same(plan,hist)) matched.push(id)
    else differences[id] = {localOnly:plan.filter(p=>!hist.includes(p)), historicalOnly:hist.filter(p=>!plan.includes(p))}
  }
  require(matched.join(" ")==="1084 1085 1091 1093 1095 1096 1098", "path matches")
  require(same(differences, {
    "1077":{localOnly:[],historicalOnly:["src/game/test/clause-report.test.ts"]},
    "1078":{localOnly:["src/game/test/court-hiring.test.ts","src/web/test/pages-workflow.test.ts"],historicalOnly:[]}
  }), "path differences")
  require(runs.filter(r=>r.pr!=="1071").every(r=>
    totals.some(t=>t.id===r.pr && t.published_commit===r.head)), "shared head")
  const jobs = [...runs.map(r=>r.selection_or_preview_job), ...shards.map(r=>r.job),
    ...runs.map(r=>r.smoke_job).filter(x=>x!=="-")]
  require(jobs.length===67 && new Set(jobs).size===jobs.length, "distinct job ids")
  require(hash(rows.runs)==="1507644aed0140d405b154b0fda645fecc1c4ba7411a6c5845c3e373f43d35e3","runs extract")
  require(hash(rows.shards)==="1d0edf03bfa939b26502b5408bf83230bb819990d7d64ee13e5ae976152269b8","shards extract")
  require(hash(rows.membership)==="e782ed4ac8154880684527a4c25b3fd47b8e31ee84266ec1f986d880db09c9bb","membership extract")
  require(hash(rows.cases)==="4f6feca990e15e30a671d48432398e072baf594fdeca7f58f7ed05335e7e86c4","cases extract")
  return {runs:runs.length, shards:shards.length, paths:files.length, fileRows:sum(shards,"files"),
    passed:sum(shards,"passed"), skipped:sum(shards,"skipped"), matched, differences, historicalLongRows:study.length*ids.length, pendingLocalRows:pending.length*study.length}
}

if (process.argv.length !== 3) throw new Error("Give the 19:14 recovery directory")
const hash = text => createHash("sha256").update(text).digest("hex")
const get = file => readFileSync(file,"utf8")
const tables = Object.fromEntries(["runs","shards","membership","cases","long"].map(k =>
  [k, get(new URL(k + ".tsv", import.meta.url))]))
const published = Object.fromEntries(["files","totals"].map(k =>
  [k, get(join(process.argv[2], k + ".tsv"))]))
console.log(JSON.stringify(compare(tables, published, hash)))
