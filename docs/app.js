const $=s=>document.querySelector(s),modal=$('dialog'),form=$('form'),f=form.elements,main=$('main'),file=$('#file')
const pages=['Daily Edition','Results Archive','Analytics','Season Review']
const paths=['M3 5h18v16H3z M3 10h18M8 3v4M16 3v4M8 15h2M14 15h2','M2 4h20v5H2zM4 9v12h16V9M10 13h4','M4 20v-6M11 20V4M18 20V9','M6 4h12v5Q18 16 12 16Q6 16 6 9ZM6 6H2Q2 13 7 13M18 6h4Q22 13 17 13M12 16v5M7 21h10','M12 4v16M4 12h16','M14 5l-7 7 7 7','M10 5l7 7-7 7']
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+paths[i]+'"/></svg>'
const teams='ATL BOS BKN CHA CHI CLE DAL DEN DET GSW HOU IND LAC LAL MEM MIA MIL MIN NOP NYK OKC ORL PHI PHX POR SAC SAS TOR UTA WAS'.split(' ')
const menus={market:['Spread','Total','Team total','Moneyline','Player prop','Other'],period:['Full game','1H','2H','1Q','2Q','3Q','4Q'],result:['Pending','Win','Loss','Push','Void'],away:teams,home:teams}
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function opts(a,v,all){return (all?'<option value="">'+all+'</option>':'')+a.map(x=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join('')}
for(const k in menus)f[k].innerHTML=opts(menus[k],null,['away','home'].includes(k)?'Select team':'')
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Australia/Melbourne'}).format(new Date())
const season=d=>+d.slice(0,4)-(+d.slice(5,7)<7)
const year=y=>y+'–'+String(y+1).slice(-2)
const fmt=(d,options)=>new Date(d+'T12:00:00').toLocaleDateString('en-AU',options)
let day=today(),yr=season(day),page=0,filters={},editing,rows=[]
function go(i){page=i;render()}
function setDay(d){if(!d||d<'1946-01-01'||d>'2099-12-31')return render();day=d;yr=season(d);render()}
function moveDay(n){let d=new Date(day+'T00:00Z');d.setUTCDate(d.getUTCDate()+n);setDay(d.toISOString().slice(0,10))}
function count(a){
let [p,w,l,t,v]=menus.result.map(x=>a.filter(r=>r.result===x).length)
return {p,w,l,t,v,record:w+'–'+l,rate:w+l?(w*100/(w+l)).toFixed(1)+'%':'—'}}
function render(){
$('nav').innerHTML=pages.map((p,i)=>'<button class="'+(page===i?'active':'')+'" onclick="go('+i+')">'+icon(i)+p+'</button>').join('')
let daily=page===0,archive=page===1,years=[...new Set([yr,season(today()),...rows.map(r=>season(r.date))])].sort((a,b)=>b-a)
$('.tag').textContent=year(daily?season(day):yr)+'   /   VOL. 01'
$('#kicker').textContent=daily?fmt(day,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+'  ·  MELBOURNE':'The NBA Research Journal'
$('h2').textContent=pages[page]
$('.pager').innerHTML=daily?'<button aria-label="Previous day" onclick="moveDay(-1)">'+icon(5)+'</button><input aria-label="Edition date" type=date min=1946-01-01 max=2099-12-31 value="'+day+'" onchange="setDay(this.value)"><button aria-label="Next day" onclick="moveDay(1)">'+icon(6)+'</button><button class=link onclick="setDay(today())">Today</button>':archive?'<span>All seasons &nbsp; · &nbsp; '+rows.length+' predictions</span>':'<select aria-label="Season" onchange="yr=+this.value.slice(0,4);render()">'+opts(years.map(y=>year(y)+' season'),year(yr)+' season')+'</select>'
let a=rows.filter(r=>daily?r.date===day:archive?Object.entries(filters).every(([k,v])=>!v||(k==='team'?[r.home,r.away].includes(v):k==='month'?r.date.startsWith(v):r[k]===v)):season(r.date)===yr).sort((x,y)=>y.date.localeCompare(x.date))
const c=count(a)
$('#stats').innerHTML=[['Predictions',a.length],['Wins – Losses',c.record],['Pending',c.p],['Accuracy',c.rate]].map(([n,v])=>'<div class=stat><small>'+n+'</small><b>'+v+'</b></div>').join('')
let content=''
if(archive)content='<div class="row filters">'+Object.entries({month:[...new Set(rows.map(r=>r.date.slice(0,7)))].sort().reverse(),team:teams,market:menus.market,period:menus.period,result:menus.result}).map(([k,list])=>'<select aria-label="Filter by '+k+'" onchange="filters.'+k+'=this.value;render()">'+opts(list,filters[k],'All '+k+'s')+'</select>').join('')+'<button onclick="filters={};render()">Clear filters</button></div>'
if(page<2){
content+='<div class=bar><h3>'+(daily?'Predictions':'History')+'</h3><button class=primary onclick="edit()">'+icon(4)+' Add prediction</button></div>'
content+=table([...(archive?['Date']:[]),'Matchup','Market','Prediction','Odds','Result',''],a.map(r=>{let i=rows.indexOf(r);return (archive?cell(fmt(r.date,{day:'numeric',month:'short',year:'numeric'})):'')+cell('<b>'+r.away+' @ '+r.home+'</b>')+cell(r.period+' · '+r.market)+cell('<div style="white-space:normal;min-width:105px;overflow-wrap:anywhere">'+esc(r.pick)+'</div>')+cell(r.odds?Number(r.odds).toFixed(Math.max(2,(r.odds.split('.')[1]||'').length)):'—')+cell('<select aria-label="Result for '+esc(r.pick)+'" class="'+r.result+'" onchange="settle('+i+',this.value)">'+opts(menus.result,r.result)+'</select>')+cell('<button onclick="edit('+i+')">Edit</button>')}),daily?'No predictions for this edition':'No matching predictions',daily?'Add your first pick for '+fmt(day,{day:'numeric',month:'long'})+'.':'Try another filter or add a prediction.')
}else{
let monthly=page===3
let groups=monthly?[...new Set(a.map(r=>r.date.slice(0,7)))].sort():menus.market.filter(m=>a.some(r=>r.market===m))
content+='<div class=bar><h3>'+(monthly?'Monthly record':'Performance by market')+'</h3></div>'
content+=table([monthly?'Month':'Market','Picks','W – L','Push','Void','Pending','Accuracy'],a.length?[...groups,null].map(g=>{let list=g?a.filter(r=>monthly?r.date.startsWith(g):r.market===g):a,s=count(list)
return cell('<b>'+(!g?'Season total':monthly?fmt(g+'-01',{month:'long',year:'numeric'}):g)+'</b>')+[list.length,s.record,s.t,s.v,s.p].map(cell).join('')+cell((s.w+s.l?'<span class=track><i style="width:'+s.rate+'"></i></span>':'')+s.rate)}):[],'No predictions this season','Add a prediction in Daily Edition to begin.')
content+='<p style="margin-top:18px;color:var(--b);font-size:14px">Accuracy = wins ÷ (wins + losses). Seasons run from July to June.</p>'
}
main.innerHTML=content
}
const cell=x=>'<td>'+x+'</td>'
function table(head,body,title,sub){return '<div class="table '+(body.length?'':'blank')+'"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+body.map(s=>'<tr>'+s+'</tr>').join('')+'</tbody></table>'+(body.length?'':'<div class=empty><svg viewBox="0 0 80 45" stroke="currentColor" stroke-width="1.6" fill="none"><rect x="2" y="2" width="76" height="41" rx="2"/><circle cx="40" cy="22.5" r="8"/><path d="M40 2v41M2 15h15v15H2M78 15H63v15h15M2 5a18 18 0 0 1 0 35M78 5a18 18 0 0 0 0 35"/></svg><strong>'+title+'</strong>'+sub+'</div>')+'</div>'}
function settle(i,result){save(rows.map((r,j)=>j===i?{...r,result}:r))}
function edit(i){editing=i;form.reset();$('#heading').textContent=i==null?'Add prediction':'Edit prediction';$('#remove').hidden=i==null;for(let [k,v] of Object.entries(rows[i]||{date:day}))if(f.namedItem(k))f.namedItem(k).value=v;modal.showModal()}
function valid(r){return r&&typeof r.date==='string'&&Object.keys(menus).every(k=>menus[k].includes(r[k]))&&r.away!==r.home&&typeof r.pick==='string'&&r.pick.trim()&&r.pick.length<=120&&/^\d{4}-\d\d-\d\d$/.test(r.date)&&r.date>='1946-01-01'&&r.date<='2099-12-31'&&new Date(r.date).toISOString().startsWith(r.date)&&typeof r.odds==='string'&&(!r.odds||(+r.odds>1&&Number.isFinite(+r.odds)&&r.odds.length<24))}
form.onsubmit=async e=>{e.preventDefault();let r=Object.fromEntries(new FormData(form));r.pick=r.pick.trim();if(r.home===r.away)return alert('Choose two different teams.');if(!valid(r))return alert('Check the prediction, date and odds.');let next=rows.slice();if(editing==null)next.push(r);else next[editing]=r;if(await save(next)){modal.close();if(!page)setDay(r.date);else{filters={};render()}}}
$('#remove').onclick=async()=>{if(confirm('Delete this prediction?')&&await save(rows.filter((r,i)=>i!==editing)))modal.close()}
function backup(){const link=document.createElement('a');link.download='NBA-Journal-'+today()+'.json';link.href=URL.createObjectURL(new Blob([JSON.stringify({journal:1,rows})],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)}
file.onchange=async()=>{try{const before=revision;let data=JSON.parse(await file.files[0].text());if(before!==revision)return alert('Journal changed. Select the backup again.');if(data.journal!==1||!Array.isArray(data.rows)||!data.rows.every(valid))throw Error();if(confirm('Replace all '+rows.length+' predictions with '+data.rows.length+' from this backup?')){filters={};if(await save(data.rows.map(r=>Object.fromEntries(['date','period','home','away','market','pick','odds','result'].map(k=>[k,r[k]])))) )go(1)}}catch{alert('Invalid journal backup.')}finally{file.value=''}}
let db,owner,revision=-1,busy=false
const statusLine=$('#status'),login=$('#login'),journal=$('#journal'),message=$('#message')
function lock(on){
 busy=on
 journal.inert=on
 form.inert=on
}
function synced(){
 statusLine.textContent='Cloud synced · '+new Date().toLocaleTimeString('en-AU',{hour:'2-digit',minute:'2-digit'})
 render()
}
async function sync(){
 if(!owner||busy||modal.open||document.hidden)return
 lock(true)
 statusLine.textContent='Checking cloud…'
 try{
  const {data,error}=await db.from('nba_journals').select('revision,predictions').eq('owner_id',owner).maybeSingle()
  if(error)throw error
  if(data&&(!Array.isArray(data.predictions)||!data.predictions.every(valid)))throw Error()
  if((data?.revision??0)!==revision){
   revision=data?.revision??0
   rows=data?.predictions??[]
   synced()
  }else statusLine.textContent='Cloud synced'
  login.hidden=true
  journal.hidden=false
 }catch{
  statusLine.textContent='Sync unavailable · retry before editing'
  message.textContent='Could not load your journal. Check your connection and reload.'
 }finally{lock(false)}
}
async function save(next){
 if(busy||!owner||revision<0){render();return false}
 lock(true)
 statusLine.textContent='Saving…'
 let conflict=false
 try{
  const payload={predictions:next,revision:revision+1,owner_id:owner}
  const t=db.from('nba_journals')
  const query=revision===0?t.insert(payload):t.update(payload).eq('owner_id',owner).eq('revision',revision)
  const {data,error}=await query.select('revision').maybeSingle()
  conflict=error?.code==='23505'||(!error&&!data)
  if(error||!data)throw Error()
  revision=data.revision
  rows=next
  synced()
  return true
 }catch{
  render()
  statusLine.textContent='Save unconfirmed · check cloud'
  if(conflict){
   modal.close()
   alert('Another device changed this journal. Reloading the latest entries. Please repeat your edit.')
  }else alert('Save unconfirmed. Check your connection and sync before retrying.')
  return false
 }finally{lock(false);if(conflict)await sync()}
}
async function start(){
 const cfg=window.journalProject
 if(!cfg.url||!cfg.publishableKey.startsWith('sb_publishable_')){
  message.textContent='Journal cloud setup is incomplete.'
  return
 }
 if(!window.supabase){message.textContent='Unable to load sign-in. Check your connection and reload.';return}
 db=window.supabase.createClient(cfg.url,cfg.publishableKey,{auth:{storageKey:'nba-journal-auth-v02'}})
 const {data:{session}}=await db.auth.getSession()
 owner=session?.user.id
 db.auth.onAuthStateChange((event,newSession)=>{
  if(newSession?.user.id!==owner)location.reload()
 })
 if(!owner){
  $('#access').hidden=false
  message.textContent='On your Home Screen? Copy the link from your own email and paste it below to stay in this app.'
  $('#access').after(message)
  message.insertAdjacentHTML('afterend', '<div style="margin-top:18px"><label>Sign-in link or email code<input type="text" id="proof" autocomplete="one-time-code" autocapitalize="none" spellcheck="false" inputmode="text" placeholder="Paste link or enter code"></label><button class="primary" id="verify" style="margin:14px 0">Sign in here</button><p id="verifyNote" role="status"></p></div>')
  const proof=$('#proof'),verify=$('#verify'),note=$('#verifyNote')
  proof.onkeydown=e=>{if(e.key==='Enter')verify.click()}
  verify.onclick=async()=>{
   const raw=proof.value.trim()
   let params
   if(/^\d{6,10}$/.test(raw)){
    if(!$('#email').reportValidity())return
    params={type:'email',email:$('#email').value.trim(),token:raw}
   }else{
    try{
     let u=new URL(raw)
     if(u.protocol==='https:' && u.hostname.endsWith('.safelinks.protection.outlook.com'))u=new URL(u.searchParams.get('url'))
     const hash=u.searchParams.get('token')
     if(u.origin!==new URL(cfg.url).origin || u.pathname!=='/auth/v1/verify'||!['email','magiclink'].includes(u.searchParams.get('type'))||!hash||!/^[a-zA-Z0-9_-]{20,256}$/.test(hash))throw Error()
     params={type:'email',token_hash:hash}
    }catch{
     proof.value=''
     note.textContent='Copy the original sign-in link from your journal email, or enter the numeric code.'
     return
    }
   }
   proof.value=''
   verify.disabled=true
   $('#send').disabled=true
   note.textContent='Signing in…'
   try{
    const {data,error}=await db.auth.verifyOtp(params)
    if(error||!data?.session)throw Error()
    location.reload()
   }catch{
    note.textContent='Sign-in failed. Check your connection and use the latest unused email. If you opened the link already, request a new one.'
   }finally{verify.disabled=false;$('#send').disabled=false}
  }
  $('#send').onclick=async()=>{
   const email=$('#email')
   if(!email.reportValidity())return
   $('#send').disabled=true
   verify.disabled=true
   note.textContent=''
   try{
    const {error}=await db.auth.signInWithOtp({email:email.value.trim(),options:{shouldCreateUser:false,emailRedirectTo:location.origin+location.pathname}})
    if(error)throw error
    message.textContent='Email sent. To stay here, press and hold the link in your email, choose Copy Link, then paste it below.'
    }catch(err){
    const errors={
     otp_disabled:'Open your invitation email first. Sign-in links are for registered accounts.',
     signup_disabled:'This journal requires an invitation. Check your invitation email.',
     email_address_not_authorized:'Use the email linked to your Supabase organisation. The default email service restricts recipients.',
     over_email_send_rate_limit:'Email limit reached. Wait before requesting another link.',
     over_request_rate_limit:'Too many attempts. Wait a few minutes before trying again.'
    }
    message.textContent=errors[err.code]||('Could not send the link. '+(err.message||'Check your connection and try again.'))
   }
   finally{$('#send').disabled=false;verify.disabled=false}
  }
  return
 }
 $('#logout').onclick=async()=>{const {error}=await db.auth.signOut({scope:'local'});if(error)alert('Sign-out failed. Please retry.');else location.reload()}
 $('#refresh').onclick=sync
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('online',sync)
 setInterval(sync,60000)
 await sync()
}
start().catch(()=>message.textContent='Unable to start. Check your connection and reload.')
