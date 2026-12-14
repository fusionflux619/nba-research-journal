const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs')
let state=null,alerts=[]
const api={auth:{getSession:async()=>({data:{session:{user:{id:'tester'}}}}),onAuthStateChange(){}},from(){return {select(){return this},eq(k,v){if(k==='revision')this.rev=v;return this},insert(x){this.rev=0;this.x=x;return this},update(x){this.x=x;return this},async maybeSingle(){if(this.x&&this.rev!==(state?.revision||0))return {data:null};if(this.x)state=structuredClone(this.x);return {data:structuredClone(state)}}}}}
async function device(){
 const el={},get=k=>el[k]??={close(){},hidden:false,elements:new Proxy({},{get:(t,k)=>t[k]??={}})}
 const ctx=vm.createContext({document:{querySelector:get,addEventListener(){}},window:{addEventListener(){},supabase:{createClient:()=>api},journalProject:{url:'mock',publishableKey:'sb_publishable_test'}},alert:s=>alerts.push(s),confirm:()=>true,setInterval(){}})
 const run=code=>vm.runInContext(code,ctx)
 run(fs.readFileSync('docs/app.js','utf8'))
 await new Promise(setImmediate)
 assert.equal(run('revision'),state?.revision||0)
 return run
}
;(async()=>{
 const a=await device()
 const item={date:'2026-12-14',away:'ORL',home:'BOS',market:'Spread',period:'Full game',result:'Pending',pick:'Magic +4.5',odds:''}
 assert(await a('save('+JSON.stringify([item])+')'))
 const b=await device()
 assert(await a("save([{...rows[0],result:'Win'}])"))
 assert.equal(await b("save([{...rows[0],result:'Loss'}])"),false)
 assert.equal(b('count(rows).rate'),'100.0%')
 assert.equal(alerts.length,1)
 assert(await b("save([{...rows[0],result:'Push'}])"))
 await a('sync()')
 assert.equal(a('count(rows).rate'),'—')
 await a('file.files=[{text:async()=>JSON.stringify({journal:1,rows:[{...rows[0],result:"Loss",odds:"1.93"}]})}];file.onchange()')
 await b('sync()')
 assert.equal(b('count(rows).rate'),'0.0%')
 assert.equal(b('rows[0].odds'),'1.93')
 assert(await a('save([])'))
 await b('sync()')
 assert.equal(b('rows.length'),0)
 console.log('Mock sync, stale write rejection, stats, restore and removal passed')
})().catch(e=>{console.error(e);process.exitCode=1})
