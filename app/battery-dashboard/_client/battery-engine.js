'use strict';
function battery(root,seed,remote){
let disposed=false;
const $=s=>root.querySelector(s),$$=s=>Array.from(root.querySelectorAll(s));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const href=s=>/^https?:\/\/[^ ]+/i.test(s)?esc(s):'#';
const link=(url,name)=>`<a target="_blank" rel="noreferrer noopener" href="${href(url)}">${esc(name)}</a>`;
const last=a=>a?.at(-1),uniq=a=>[...new Set(a)],minDate=a=>a.filter(Boolean).sort()[0],maxDate=a=>last(a.filter(Boolean).sort());
const now=()=>new Date().toISOString().slice(0,10),date=(d,month=true)=>d?new Date(d+'T00:00Z').toLocaleDateString('en-US',{month:'short',day:month?undefined:'numeric',year:'numeric',timeZone:'UTC'}):'—';
const num=(n,d=2)=>n==null||!isFinite(n)?'—':Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const usd=(n,d=n<.1?4:n<1?3:2)=>n==null?'—':(n<0?'−':'')+'$'+num(Math.abs(n),d);
const cap=n=>n==null?'—':n>=1e12?usd(n/1e12,2)+'T':n>=1e9?usd(n/1e9,2)+'B':usd(n/1e6,1)+'M';
const delta=(b,a)=>a>0&&b>0?100*(b/a-1):null;
const change=v=>v==null?'<span class="dim">—</span>':`<span class="${v>0?'gain':v<0?'loss':'dim'}">${v>0?'+':''}${num(v)}%</span>`;
const trend=(a,monthly=false)=>{
 if(!a||a.length<2)return null;
 if(monthly&&Date.parse(last(a)[0])-Date.parse(a.at(-2)[0])>32*864e5)return null;
 return delta(last(a)[1],a.at(-2)[1]);
};
const colors=['#1b47ac','#bc4222','#138069','#7442a7','#9b6105','#a63264','#497d99','#4d4d4d'];
// Keep the same material key in every stack, history series, quote and model.
const materialPalette={'Lithium carbonate':colors[0],Copper:colors[1],Aluminum:colors[2],'Iron ore':colors[3],
 Nickel:'#986010',Cobalt:'#874370',Manganese:'#326b79',Graphite:'#454d57','Phosphate rock':'#677631',
 'Lithium hydroxide':'#3974a2','Sodium carbonate':'#a13760',Sulfur:'#85710b',Zirconium:'#67468d',
 Lanthanum:'#36623d',Germanium:'#7e463a',Silicon:'#667386','Iron phosphate':'#237276'};
const materialColor=n=>materialPalette[n]||'#505050';
const icons={sync:'M20 10a8 8 0 0 0-14-4L3 9m0-5v5h5m-4 5a8 8 0 0 0 14 4l3-3m0 5v-5h-5',down:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',close:'M6 6l12 12M18 6 6 18',plus:'M12 5v14m-7-7h14',box:'M4 6h16v14H4zM8 3h8v3M8 10h8m-8 5h6',folder:'M3 5h7l2 3h9v12H3z',list:'M4 5h16v14H4zM4 10h16M4 14h16M10 5v14',pencil:'m15 5 4 4M4 20l5-1 12-12-4-4L5 15z'};
const icon=(name,n=17,cls='')=>`<svg aria-hidden="true" class="${cls}" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
const symbols={'Lithium carbonate':'Li₂CO₃','Lithium hydroxide':'LiOH','Nickel':'Ni','Cobalt':'Co','Manganese':'Mn','Graphite':'C (gr.)','Copper':'Cu','Aluminum':'Al','Iron ore':'Fe ore','Phosphate rock':'Phos. rock','Sodium carbonate':'Na₂CO₃','Sulfur':'S','Zirconium':'Zr','Lanthanum':'La','Germanium':'Ge','Silicon':'Si','Iron phosphate':'FePO₄'};
const terms={'BOM':'Bill of materials','ASP':'Average selling price','GM':'Gross margin','GP':'Gross profit','MoM':'Month over month','YoY':'Year over year','R&D':'Research and development','Mkt cap':'Market capitalization','Mfg.':'Manufacturing','1D':'Daily change','WB':'World Bank','BCCh':'Banco Central de Chile'};
const abbr=(k,full=terms[k])=>`<abbr title="${esc(full||k)}">${esc(k)}</abbr>`;
const symbol=n=>symbols[n]?abbr(symbols[n],n):esc(n);
const chemNames={'Lithium metal solid-state':'Li-metal SSB','Sulfide solid-state batteries':'Sulfide SSB','Oxide solid-state batteries':'Oxide SSB','Polymer solid-state batteries':'Polymer SSB','Semi-solid-state batteries':'Semi-solid','Sodium-ion layered oxide':'Na-ion · layered oxide','Sodium-ion Prussian white':'Na-ion · PW','Sodium-ion Prussian blue analogues':'Na-ion · PBA','Sodium-ion polyanionic cathodes':'Na-ion · polyanionic','Sodium-ion hard carbon':'Na-ion · HC','Silicon-graphite lithium-ion':'Li-ion · Si–Gr','Silicon-dominant lithium-ion':'Li-ion · Si-rich','Graphite lithium-ion':'Li-ion · Gr','Lithium metal anode batteries':'Li-metal anode','Zinc-ion batteries':'Zn-ion','Zinc-air batteries':'Zn–air','Iron-air batteries':'Fe–air','Vanadium redox flow batteries':'VRFB','Sodium-sulfur batteries':'Na–S','Magnesium-ion batteries':'Mg-ion','Aluminum-ion batteries':'Al-ion','Li-S':'Li–S'};
const short=n=>chemNames[n]||n.replace(/^NMC (\d+)/,'NMC$1');
const keyName=n=>n.split(' — ')[0];
const resolution=['70%','80%','90%','100%','110%'];
const scaleControl=()=>`<select id="displaySize" aria-label="Display size" title="Display size" data-k="size">${options(resolution,S.size)}</select>`;
const btn=(label,act,i='',cls='',val='')=>`<button type="button" class="btn ${cls}" data-a="${act}" data-v="${esc(val)}">${i?icon(i):''}${esc(label)}</button>`;
const action=(label,a,v='')=>`<button type="button" class="link" data-a="${a}" data-v="${esc(v)}">${esc(label)}</button>`;
const options=(items,value)=>items.map(s=>`<option ${s===value?'selected':''} value="${esc(s)}">${esc(s)}</option>`).join('');
const select=(label,k,items,value)=>`<label class="control">${esc(label)}<select aria-label="${esc(label)}" data-k="${k}">${k==='profile'?items.map(n=>`<option value="${esc(n)}" title="${esc(n)}" ${n===value?'selected':''}>${esc(short(keyName(n)))}</option>`).join(''):options(items,value)}</select></label>`;
const pills=(k,items,value,cls='')=>`<div class="pills ${cls}">${items.map(s=>`<button data-a="${k}" data-v="${esc(s)}" aria-pressed="${s===value}">${esc(s)}</button>`).join('')}</div>`;
const row=(a,b)=>`<div class="rowline between"><span class="dim">${a}</span><strong>${b}</strong></div>`;
const head=(title,sub,control='')=>`<div class="head"><div><h1>${title}</h1><div class="sub">${sub}</div></div>${control}</div>`;
const panelHead=(title,control='')=>`<div class="panel-title"><h2>${title}</h2><div class="tools">${control}</div></div>`;
const tabNames=['Materials','Stocks','Cost model','News','Data'];
const C=seed.catalog,M=C.materials,profiles=Object.keys(C.profiles),sectors=uniq(C.companies.map(c=>c.sector)),funds=Object.fromEntries(C.companies.filter(c=>c.status!=='Private').map(c=>[c.ticker,c]));
const mOrder=['Lithium carbonate','Copper','Aluminum','Iron ore','Nickel','Phosphate rock',...M.filter(n=>!seed.materials[n])];
const key='battery.finance.v2.4';
function read(k,def){try{return JSON.parse(localStorage.getItem(key+k))||def}catch{return def}}
let ephemeral=false;
function save(k,x){try{localStorage.setItem(key+k,JSON.stringify(x))}catch{ephemeral=true}}
let checks=read('.checks',{}),quoteNotes=read('.quoteNotes',{});
const init={yieldPct:100,shock:20,shockMaterial:'All inputs',targetGM:20,asOf:'',size:'110%',tab:'Materials',profile:profiles[0],materials:['Lithium carbonate','Copper','Aluminum','Iron ore'],sector:sectors[0],stocks:['ALB','LAC','MP','SLI'],mr:'1Y',sr:'3M',mm:'Indexed',sm:'Indexed',cost:'LFP',sell:95,mfg:25,delivery:4,prices:{},weights:{},samples:false,us:55,world:115,researchKind:'All',search:'',topic:'All topics',query:'lithium sulfur battery',all:false};
let S={...init,...read('.view',{})},extra=read('.updates',{stocks:{},materials:{},caps:{},research:[]}),manual=read('.manual',{}),busy=false,notice=null,observer,plotData=null,hidden=[];
// Migrate the prior default once. Future display choices remain user-controlled.
if(!read('.zoom110',false)){
 if(S.size==='80%')S.size=init.size;
 save('.zoom110',true);
}
if(S.tab==='Intelligence')S.tab='News';
// Open on the comparison when entering the dashboard. A reload resumes work.
if(!tabNames.includes(S.tab)||globalThis.performance?.getEntriesByType?.('navigation')?.[0]?.type==='navigate')S.tab=init.tab;
let data;
function mergeSeries(old,s){
 const p=new Map([...(old?.points||[]),...s.points]);
 return {...(last(old?.points)?.[0]>last(s.points)?.[0]?old:s),points:[...p].sort((a,b)=>a[0].localeCompare(b[0]))};
}
function combine(){
 data={materials:{...seed.materials},stocks:{...seed.stocks},caps:{...seed.caps,...extra.caps},research:[]};
 for(const k of ['stocks','materials'])for(const [n,s] of Object.entries(extra[k]))data[k][n]=mergeSeries(data[k][n],s);
 for(const [n,values] of Object.entries(manual)){
  if(!M.includes(n)||!Object.keys(values).length)continue;
  data.materials[n]=mergeSeries(data.materials[n],{points:Object.entries(values),source:'User quote',url:''});
 }
 const pool=new Map(),id=r=>r.title.trim().toLowerCase();
 for(const r of seed.research)pool.set(id(r),r);
 for(const r of [...extra.research].reverse()){
   const orig=seed.research.find(q=>id(q)===id(r));
   pool.set(id(r),orig?{...orig,topic:r.topic}:r);
 }
 data.research=[...pool.values()].sort((a,b)=>b.date.localeCompare(a.date));
}
combine();
// Archive provenance is date-specific. A newer provider response may cover only part of the history.
function matSource(n,d=last(data.materials[n]?.points)?.[0]){
 if(manual[n]?.[d]!=null)return {source:'User quote',url:'',note:quoteNotes[n]?.[d]||''};
 const s=extra.materials[n]?.points.some(p=>p[0]===d)?extra.materials[n]:seed.materials[n];
 if(!s)return {source:'No quote',url:''};
 return {source:s.source,url:n==='Lithium carbonate'&&d?s.url.replace(/cbFechaDiaria=\d{4}/,'cbFechaDiaria='+d.slice(0,4)):s.url};
}
const monthIndex=d=>Number(d.slice(0,4))*12+Number(d.slice(5,7));
const isOld=(d,monthly)=>!!d&&(monthly?monthIndex(now())-monthIndex(d)>2:Date.parse(now())-Date.parse(d)>5*864e5);
const dated=(d,m=true)=>date(d,m)+(isOld(d,m)?' <span class="warn" title="Check for a newer observation">· stale</span>':'');
const observe=(kind,n,ok,reason='')=>{const id=kind+'|'+n,stamp=new Date().toISOString();checks[id]={at:stamp,ok,reason,good:ok?stamp:checks[id]?.good||''}};
function feedRows(){
 const build=(k,n)=>{
  const rec=k==='caps'?data.caps[n]:data[k][n];
  const d=k==='caps'?rec?.date:last(rec?.points)?.[0];
  const src=k==='materials'?matSource(n,d):rec;
  const checked=checks[k+'|'+n],isUser=k==='materials'&&manual[n]?.[d]!=null;
  const kind={stocks:'Close',materials:'Material',caps:'Market cap'}[k];
  const state=!d?'Missing':isUser?'Manual':isOld(d,k==='materials')?'Check age':'Dated';
  const provider=k!=='materials'||seed.materials[n];
  return [kind,n,d,state,src?.source,src?.url,provider?checked?.at||'':'',provider?checked?.good||'':'',provider?(checked?(checked.ok?'Received':checked.reason||'No update'):'Unchecked'):'Manual only',src?.note||''];
 };
 return [...M.map(n=>build('materials',n)),...Object.keys(funds).map(n=>build('stocks',n)),...Object.keys(funds).filter(n=>funds[n].status==='Public').map(n=>build('caps',n))];
}
function feedAudit(){
 const rows=feedRows(),lag=rows.filter(x=>isOld(x[2],x[0]==='Material')).length;
 const time=t=>t?t.slice(0,16).replace('T',' '):'—';
 const failed=rows.filter(x=>x[6]&&x[6]!==x[7]).length;
 return `<details class="panel padded audit"><summary>Feed checks &nbsp; <span class="fine">${lag} stale · ${failed} unavailable on last check · ${rows.filter(x=>x[3]==='Missing').length} missing</span></summary>
 <div class="between hint"><span>Review monthly prices over two calendar months old and daily values over five days old. Dates are UTC.</span>${action('Export checks','csv','audit')}</div>
 <p class="fine hint">Checks record requests on this device. A response can contain an unchanged price. Manual quotes take precedence for the same month. Check dates refer to the underlying feed.</p>
 <div class="scroll"><table><thead><tr><th>Series</th><th>Type</th><th>Observation</th><th>Basis</th><th>Last attempt</th><th>Last success</th><th>Result</th></tr></thead>
 <tbody>${rows.map(([kind,n,d,state,source,url,at,good,status])=>`<tr><td>${esc(n)}</td><td>${kind}</td><td>${dated(d,kind==='Material')}</td><td>${url?link(url,source):esc(source||state)}</td><td>${time(at)}</td><td>${time(good)}</td><td>${esc(status)}</td></tr>`).join('')}</tbody></table></div></details>`;
}
function validSeries(s,monthly){
 let before='';
 return Array.isArray(s?.points)&&s.points.length>0&&s.points.length<40000&&typeof s.source==='string'&&/^https?:\/\//i.test(s.url)&&s.points.every(p=>{
  if(!Array.isArray(p)||p.length!==2)return false;
  const [d,v]=p;
  if(!/^\d{4}-\d\d-\d\d$/.test(d)||d<=before||d>now()||(monthly&&!d.endsWith('-01'))||!isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d||!Number.isFinite(v)||v<1e-12||v>1e10)return false;
  before=d;return true;
 });
}

const tracked=()=>S.profile==='All materials'?M:C.profiles[S.profile]?.tracked_inputs||M;
const matList=()=>mOrder.filter(n=>tracked().includes(n));
const companies=()=>C.companies.filter(c=>c.sector===S.sector);
const active=()=>S.tab==='Stocks'?'stocks':'materials';
function resetSeries(k){
 const list=k==='materials'?matList():companies().map(c=>c.ticker);
 S[k]=list.filter(n=>data[k][n]).sort((a,b)=>Number(data[k][a].points.length===1)-Number(data[k][b].points.length===1)).slice(0,4);hidden=[];
}
function spark(a,c){
 const y=a.slice(-24).map(r=>r[1]);if(y.length<2)return '';
 const lo=Math.min(...y),hi=Math.max(...y),path=y.map((v,i)=>[1+i*73/(y.length-1),hi===lo?13:24-21*(v-lo)/(hi-lo)].map(d=>d.toFixed(1)).join(',')).join(' ');
 return `<svg viewBox="0 0 76 27" width="76" height="27" class="spark" aria-hidden="true"><polyline fill="none" stroke="${c}" stroke-width="1.3" stroke-linejoin="round" points="${path}"/></svg>`
}
function quotes(k){
 const names=S[k].slice(0,4),m=k==='materials';if(!names.length)return '';
 const multi=uniq(S[k].map(n=>last(data[k][n].points)[0])).length>1;
 return `<div class="band quotes" style="--cols:${names.length}">${names.map((n,i)=>{
   const a=data[k][n].points,t=last(a),c=m?materialColor(n):colors[i],name=m?n:funds[n]?.name||n;
   return `<button class="quote-cell ${hidden.includes(n)?'subdued':''}" data-a="isolate" data-v="${esc(n)}" title="${esc(name)} · ${date(t[0],m)} · Click to isolate"><span class="key"><b style="color:${c}">${m?symbol(n):esc(n)}</b><span>${esc(name)}</span></span><span class="priced"><strong class="number">${usd(t[1])}</strong>${change(trend(a,m))}</span>${spark(a,c)}${multi?`<small>${date(t[0],m)}</small>`:''}</button>`
 }).join('')}</div>`;
}
function chartCutoff(end,r){
 if(!end||r==='All')return '';
 const d=new Date(end+'T00:00Z'),day=d.getUTCDate();
 d.setUTCMonth(d.getUTCMonth()-parseInt(r)*(r.endsWith('Y')?12:1),1);
 d.setUTCDate(Math.min(day,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()));
 return d.toISOString().slice(0,10);
}
function chart(k){
 const m=k==='materials',mode=m?S.mm:S.sm,r=m?S.mr:S.sr;
 const all=S[k].filter(n=>!hidden.includes(n)).map(n=>({n,c:m?materialColor(n):colors[S[k].indexOf(n)],p:data[k][n].points}));
 const end=maxDate(all.map(l=>last(l.p)?.[0])),cut=chartCutoff(end,r);
 const shown=all.map(l=>({...l,p:l.p.filter(([d])=>d>=cut)})).filter(l=>l.p.length);
 const indexed=mode==='Indexed',dates=uniq(shown.flatMap(l=>l.p.map(a=>a[0]))).sort();
 const overlap=indexed&&shown.length?shown.slice(1).reduce((a,l)=>{const ds=new Set(l.p.map(p=>p[0]));return a.filter(d=>ds.has(d))},shown[0].p.map(p=>p[0])):[];
 const common=overlap.length>1?overlap[0]:null;
 const lines=shown.map(l=>{let p=common?l.p.filter(([d])=>d>=common):l.p;return {...l,p:p.map(([d,v])=>[d,indexed?v/p[0][1]*100:v])}});
 plotData={lines,dates:common?dates.filter(d=>d>=common):dates,indexed,m};
 const legend=S[k].map((n,i)=>`<button class="${hidden.includes(n)?'off':''}" data-a="toggle" data-v="${esc(n)}" aria-pressed="${!hidden.includes(n)}"><i class="line" style="--c:${m?materialColor(n):colors[i]}"></i>${m?symbol(n):esc(n)}</button>`).join('');
 const missing=all.filter(l=>!shown.some(v=>v.n===l.n)).map(l=>l.n);
 return `<section class="panel chartbox"><div class="between chart-head"><h2>Price history</h2><div class="tools">${pills(m?'mr':'sr',m?['6M','1Y','3Y','5Y','All']:['1M','3M','6M','1Y','All'],r,'range')}<span class="sep"></span>${pills(m?'mm':'sm',['Indexed',m?'USD/kg':'Price'],mode)}</div></div>
 <div id="plot" class="plot" tabindex="0" role="group" aria-label="Price history. Use left and right keys to inspect values."></div>
 <div class="chart-bottom"><div class="legend">${legend}${hidden.length?action('Show all','unhide'):''}</div><div class="fine">${indexed?(common?'100 = '+date(common,m):'Each series starts at 100 on its first available date.'):(m?'USD/kg · monthly':'Closing prices in USD, excluding dividends. Futures use their quoted units.')}${missing.length?' · No points in range for '+esc(missing.join(', ')):''}</div></div></section>`;
}
function draw(){
 const el=$('#plot');if(!el||!plotData)return;
 const {lines,dates,m,indexed}=plotData,w=el.clientWidth,h=el.clientHeight;
 if(!dates.length){el.innerHTML='<div class="blank">Select a priced input below to compare its history.</div>';return}
 const ys=lines.flatMap(l=>l.p.map(p=>p[1])),min=Math.min(...ys),max=Math.max(...ys),extent=max-min||Math.abs(max)*.15||1;
 const mag=10**Math.floor(Math.log10(extent/5)),step=mag*[1,1.5,2,2.5,3,4,5,6,8,10].find(t=>t*mag>=extent/5);
 const lo=Math.max(0,Math.floor((min-.014*extent)/step)*step),hi=Math.ceil((max+.018*extent)/step)*step;
 const dec=Math.min(5,Math.max(0,-Math.floor(Math.log10(step))+(Number.isInteger(step/mag)?0:1)));
 const fontPx=Math.max(11,Math.round(13.75*parseInt(S.size)/100));
 const label=v=>(indexed?'':'$')+num(v,dec),L=12+Math.max(label(hi).length*fontPx*.61,22),R=12,T=9,B=h-14-fontPx,H=B-T,W=w-L-R;
 const t0=Date.parse(dates[0]),t1=Date.parse(last(dates)),X=d=>L+W*(t1===t0?.5:(Date.parse(d)-t0)/(t1-t0)),Y=v=>T+H*(hi-v)/(hi-lo);
 let g='';
 for(let i=0;i<=Math.round((hi-lo)/step);i++){
  let v=lo+i*step,y=Y(v);
  g+=`<path d="M${L} ${y}H${w-R}" stroke="${indexed&&Math.abs(v-100)<1e-6?'#969696':'#dddddd'}" stroke-width="0.65"/><text x="${L-10}" y="${y+4}" text-anchor="end">${label(v)}</text>`
 }
 g+=`<path fill="none" stroke="#222" stroke-width=".8" d="M${L} ${T}V${B}H${w-R}"/>`;
 const nx=Math.min(dates.length,Math.max(2,Math.min(m&&dates.length===13?7:8,Math.floor(W/(fontPx*7.35))+1)));
 for(let i=0;i<nx;i++){
  let d=dates[Math.round((dates.length-1)*i/Math.max(1,nx-1))],labelX=new Date(d+'T00:00Z').toLocaleDateString('en-US',t1-t0>31536e6*4?{year:'numeric',timeZone:'UTC'}:m||t1-t0>15552e6?{month:'short',year:'2-digit',timeZone:'UTC'}:{month:'short',day:'numeric',timeZone:'UTC'});
  if(labelX.match(/^[A-Za-z]+ \d\d$/)&&(m||t1-t0>15552e6))labelX=labelX.replace(' ',' ’');
  g+=`<path d="M${X(d)} ${B}v3.5" stroke="#222" stroke-width=".8"/><text x="${X(d)}" y="${h-7}" text-anchor="${i===nx-1?'end':i===0?'start':'middle'}">${labelX}</text>`;
 }
 for(const {p,c} of lines){
  let path=p.map(([d,v],i)=>((i&&(!m||Date.parse(d)-Date.parse(p[i-1][0])<32*864e5))?'L':'M')+X(d).toFixed(2)+' '+Y(v).toFixed(2)).join('');
  g+=`<path fill="none" stroke="${c}" stroke-width="${m?1.75:1.35}" stroke-linejoin="round" stroke-linecap="round" d="${path}"/>`;
  p.forEach(([d,v],i)=>{if((m&&p.length<=16)||i===p.length-1||(m&&((i>0&&Date.parse(d)-Date.parse(p[i-1][0])>32*864e5)||Date.parse(p[i+1][0])-Date.parse(d)>32*864e5)))g+=`<circle cx="${X(d)}" cy="${Y(v)}" r="${i===p.length-1?2.85:2.25}" fill="${c}" stroke="white" stroke-width=".8"/>`});
 }
 el.innerHTML=`<svg width="${w}" height="${h}" font-size="${fontPx}" fill="#353535" aria-hidden="true">${g}<g id="mark"></g></svg><div class="tooltip" role="status" hidden></div>`;
 const tip=$('.tooltip'),mark=$('#mark'),xs=dates.map(X);let pos=dates.length-1;
 function show(i){
  pos=i;const x=xs[i],d=dates[i];let marks=`<path d="M${x} ${T}V${B}" stroke="#8292a2" stroke-dasharray="4 3"/>`;
  tip.innerHTML=`<b>${date(d,m)}</b>`+lines.map(l=>{const pt=l.p.find(v=>v[0]===d);if(!pt)return '';
  marks+=`<circle cx="${x}" cy="${Y(pt[1])}" r="4.6" fill="${l.c}" stroke="white" stroke-width="1.5"/>`;
  return `<div class="between"><span><i class="dot" style="--c:${l.c}"></i> ${m?symbol(l.n):esc(l.n)}</span><b>${indexed?num(pt[1]):usd(pt[1],m?4:2)}</b></div>`}).join('');
  mark.innerHTML=marks;tip.hidden=false;tip.style.top='3px';tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,x+tip.offsetWidth+12>w?x-tip.offsetWidth-12:x+12))+'px';
 }
 el.onpointermove=el.onpointerdown=e=>{const pt=e.clientX-el.getBoundingClientRect().left;show(xs.reduce((b,x,i)=>Math.abs(x-pt)<Math.abs(xs[b]-pt)?i:b,0))};
 el.onpointerleave=el.onblur=()=>{tip.hidden=true;mark.innerHTML=''};
 el.onkeydown=e=>{if(e.key==='Escape')el.onblur();else if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(Math.max(0,Math.min(xs.length-1,pos+(e.key==='ArrowLeft'?-1:1))))}};
}
function checkName(n,k,title=n){
 const id=S[k].indexOf(n);
 return `<label class="name"><input type="checkbox" style="--c:${k==='materials'?materialColor(n):colors[id]||'#007963'}" data-pick="${esc(n)}" ${id>=0?'checked':''}>${esc(title)}</label>`
}
function profile(){
 const p=C.profiles[S.profile],key=keyName(S.profile),b=C.benchmarks[key];
 let label=p?.active_material||'Full watchlist',count=matList().filter(n=>data.materials[n]).length;
 const formula=label==='LiMnxFe1-xPO4'?'LiMn<sub>x</sub>Fe<sub>1−x</sub>PO<sub>4</sub>':label.includes(' ')?esc(label):esc(label).replace(/(\d+(?:[.\/]\d+)?)/g,'<sub>$1</sub>');
 const family=S.profile.split(' — ')[1]||p?.family||'Commodity prices and user quotes';
 return `<aside class="bf-profile"><div class="between"><h2>${abbr(short(key),S.profile)}</h2><span class="formula ${label.length>19?'long':''}">${formula}</span></div>
 <div class="chem-name">${esc(family.replace(/^./,c=>c.toUpperCase()))}</div>
 <div class="rows">${b?row('Capacity',esc(b.specific_capacity?.replace(' cathode','')))+row(b.voltage?'Voltage':'Conductivity',esc(b.voltage||b.conductivity||'Varies')):''}${row('Priced inputs',count+' / '+matList().length)}</div>
 <p class="muted">${esc(b?.commercial_note||p?.benchmark||'Choose a chemistry to filter the table. Check grade and purity before comparing supplier quotes.')}</p>
 <div class="act">${p?.missing_inputs?.length?`<details class="small"><summary>Untracked inputs</summary><p class="muted">${esc(p.missing_inputs.join(' · '))}</p></details>`:''}${action('Cost model','gotoCost',key)}</div></aside>`
}
function materialTable(list,choose=true){
 return `<div class="scroll"><table><thead><tr><th>Material</th><th>Symbol</th><th class="num">USD/kg</th><th class="num">${abbr("MoM")}</th><th class="num">${abbr("YoY")}</th><th>Month</th><th>Source</th><th></th></tr></thead><tbody>${list.map(n=>{
 const pts=data.materials[n]?.points||[],[d,v]=last(pts)||[],s=matSource(n),prev=period=>{if(!d)return null;const t=new Date(d+'T00:00Z');t.setUTCMonth(t.getUTCMonth()-period);return delta(v,pts.find(a=>a[0]===t.toISOString().slice(0,10))?.[1])};
 return `<tr><td>${choose&&v?checkName(n,'materials'):`<span class="${choose?'unquoted':''}">${esc(n)}</span>`}</td><td>${symbol(n)}</td><td class="num">${usd(v,v<1?4:3)}</td><td class="num">${change(prev(1))}</td><td class="num">${change(prev(12))}</td><td>${dated(d)}</td><td class="small">${s.url?`<a target="_blank" rel="noopener noreferrer" title="${esc(s.source)}" href="${href(s.url)}">${s.source.includes('Chile')?'BCCh':s.source.includes('World Bank')?'WB Pink Sheet':esc(s.source)}</a>`:esc(s.source)}${s.note?'<div class="quote-ref">'+esc(s.note)+'</div>':''}</td><td class="num">${action(v?'Quote':'Add','quote',n)}</td></tr>`
 }).join('')}</tbody></table></div>`
}
function materials(){
 const dt=uniq(S.materials.map(n=>last(data.materials[n]?.points)?.[0]));
 return chemistryComparison()+head('Material prices','USD/kg · MoM · '+(dt.length===1?dated(dt[0]):'See individual quote dates'),select('Chemistry','profile',[...profiles,'All materials'],S.profile))+quotes('materials')+
 `<div class="split">${chart('materials')}${profile()}</div><section class="panel">${panelHead('Material inputs',action('Reset chart','resetSeries')+btn('Add quote','quote','plus'))}${materialTable(matList())}<div class="hint fine">Select up to eight series. Monthly benchmarks may differ from battery-grade quotes. Fe ore uses dry mass.</div></section>`
}


const field=(label,k,value,min=0,max=100000000)=>`<label><span>${label}</span><input type="number" data-number="${k}" min="${min}" max="${max}" step="any" value="${value}" required></label>`;
// NYSE full-day closures, including the 2025 national day of mourning.
// https://www.nyse.com/trade/hours-calendars
// https://ir.theice.com/press/news-details/2022/NYSE-Group-Announces-2023-2024-and-2025-Holiday-and-Early-Closings-Calendar/default.aspx
const stockClosures=new Set(Object.entries({
 2023:'0102 0116 0220 0407 0529 0619 0704 0904 1123 1225',
 2024:'0101 0115 0219 0329 0527 0619 0704 0902 1128 1225',
 2025:'0101 0109 0120 0217 0418 0526 0619 0704 0901 1127 1225',
 2026:'0101 0119 0216 0403 0525 0619 0703 0907 1126 1225',
 2027:'0101 0118 0215 0326 0531 0618 0705 0906 1125 1224',
 2028:'0117 0221 0414 0529 0619 0704 0904 1123 1225'
}).flatMap(([year,days])=>days.split(' ').map(d=>year+'-'+d.slice(0,2)+'-'+d.slice(2))));
// Outside the calendar above, skip weekday gaps rather than treating them as one day.
// Futures have contract-specific calendars, so use the conservative rule on every date.
function stockAdjacent(a,b,future=false){
 const start=Date.parse(a),end=Date.parse(b);
 if(!(end>start&&end-start<=4*864e5))return false;
 const closed=t=>[0,6].includes(new Date(t).getUTCDay())||(!future&&stockClosures.has(new Date(t).toISOString().slice(0,10)));
 if(closed(start)||closed(end))return false;
 for(let t=start+864e5;t<end;t+=864e5)if(!closed(t))return false;
 return true;
}
function stockDay(names){
 const end=maxDate(names.map(n=>last(data.stocks[n]?.points)?.[0])),moves=new Map();
 for(const n of uniq(names)){
  const pts=data.stocks[n]?.points,latest=last(pts),prev=pts?.at(-2);
  if(!prev||latest[0]!==end||!stockAdjacent(prev[0],end,funds[n]?.status==='Future'))continue;
  const value=delta(latest[1],prev[1]);
  if(Number.isFinite(value))moves.set(n,value);
 }
 return {end,moves};
}
function sectorSnapshot(){
 const cells=sectors.map(sector=>{
  const names=uniq(C.companies.filter(r=>r.sector===sector&&r.status!=='Private').map(r=>r.ticker));
  const {end,moves}=stockDay(names),values=[...moves.values()];
  return `<button class="sector" data-a="sector" aria-pressed="${sector===S.sector}" data-v="${esc(sector)}"><span>${esc(sector)}</span><strong>${change(values.length?values.reduce((a,b)=>a+b,0)/values.length:null)}</strong><span class="fine">${values.length}/${names.length} symbols · ${date(end,false)}</span></button>`
 });
 return `<section class="panel gap">${panelHead('Daily change by sector','<span class="fine">Equal weights · Only symbols with both closes on the two latest sessions for that sector</span>')}<div class="sectors">${cells.join('')}</div></section>`;
}
function stockQuotes(moves){
 const names=S.stocks.slice(0,4);
 if(!names.length)return '';
 const multi=uniq(companies().filter(c=>c.status!=='Private').map(c=>last(data.stocks[c.ticker]?.points)?.[0])).length>1;
 return `<div class="band quotes" style="--cols:${names.length}">${names.map((n,i)=>{
  const pts=data.stocks[n]?.points||[],[d,v]=last(pts)||[],c=colors[i],name=funds[n]?.name||n;
  return `<button class="quote-cell ${hidden.includes(n)?'subdued':''}" data-a="isolate" data-v="${esc(n)}" title="${esc(name)} · ${date(d,false)} · Click to isolate"><span class="key"><b style="color:${c}">${esc(n)}</b><span>${esc(name)}</span></span><span class="priced"><strong class="number">${usd(v)}</strong>${change(moves.get(n))}</span>${spark(pts,c)}${multi?`<small>${date(d,false)}</small>`:''}</button>`
 }).join('')}</div>`;
}
// Exact intersection for endpoint returns and daily volatility. Drawdown uses every
// available close between the matched endpoints, including another symbol's gap.
function stockComparison(){
 const names=uniq(S.stocks.filter(n=>S.tab!=='Stocks'||!hidden.includes(n)));
 const end=maxDate(names.map(n=>last(data.stocks[n]?.points)?.[0]));
 if(!end)return {rows:[],shared:0};
 const cut=chartCutoff(end,S.sr);
 const series=names.map(n=>({n,prices:new Map((data.stocks[n]?.points||[]).filter(([d,v])=>d>=cut&&v>0&&Number.isFinite(v)))}));
 const dates=[...series[0].prices.keys()].filter(d=>series.every(s=>s.prices.has(d))).sort();
 if(dates.length<2)return {rows:[],shared:dates.length};
 const from=dates[0],to=last(dates),future=names.some(n=>funds[n]?.status==='Future');
 const pairs=dates.slice(1).map((d,i)=>[dates[i],d]).filter(([a,b])=>stockAdjacent(a,b,future));
 const rows=series.map(({n,prices})=>{
  const first=prices.get(from),final=prices.get(to);
  let peak=first,drawdown=0,closes=0;
  for(const [d,v] of prices)if(d>=from&&d<=to){
   closes++;peak=Math.max(peak,v);drawdown=Math.min(drawdown,delta(v,peak));
  }
  let mean=0,m2=0,count=0;
  for(const [a,b] of pairs){
   const ret=delta(prices.get(b),prices.get(a)),diff=ret-mean;
   mean+=diff/++count;m2+=diff*(ret-mean);
  }
  const vol=count>=2?Math.sqrt(252*Math.max(0,m2)/(count-1)):null;
  return {n,first,final,closes,ret:delta(final,first),vol,drawdown};
 });
 return {rows,from,to,shared:dates.length,count:pairs.length,future};
}
function stockRiskRows(){
 const {rows,from,to,shared,count}=stockComparison();
 return [['Ticker','From','Through','Start_close_USD','End_close_USD','Price_return_pct','Annualized_volatility_pct','Max_drawdown_pct','Closes','Shared_closes','Paired_daily_returns','Sessions_per_year','Price_unit'],
  ...rows.map(r=>[r.n,from,to,r.first,r.final,r.ret,r.vol,r.drawdown,r.closes,shared,count,252,stockUnits[r.n]||'USD/share'])];
}
const stockUnits={'ALI=F':'USD/t','HG=F':'USD/lb','BZ=F':'USD/bbl'};
function stockRiskPanel(){
 const {rows,from,to,count,shared,future}=stockComparison();
 if(!rows.length)return `<section id="stock-risk" class="panel padded"><h2>Price comparison</h2><p class="muted">The visible symbols share ${shared===1?'only one closing date':'no closing dates'}. Widen the chart range or hide a symbol to compare at least two dates.</p></section>`;
 const summary=`<span class="fine">${date(from,false)} – ${date(to,false)} · ${shared} shared closes · ${count} daily ${count===1?'return':'returns'}</span>`;
 return `<section id="stock-risk" class="panel">${panelHead('Price comparison',summary+action('Export CSV','csv','risk'))}
 <div class="scroll"><table aria-label="Comparison of visible symbols"><thead><tr><th>Symbol</th><th class="num">Start</th><th class="num">End</th><th class="num">Price return</th><th class="num">${abbr('Ann. volatility','Annualized historical volatility')}</th><th class="num">Max drawdown</th><th class="num">Closes</th></tr></thead><tbody>${rows.map(r=>`<tr><td><i class="dot" style="--c:${colors[S.stocks.indexOf(r.n)]}"></i> ${esc(r.n)}${stockUnits[r.n]?' · '+stockUnits[r.n]:''}</td><td class="num">${usd(r.first)}</td><td class="num">${usd(r.final)}</td><td class="num">${change(r.ret)}</td><td class="num">${r.vol==null?'—':num(r.vol)+'%'}</td><td class="num">${change(r.drawdown)}</td><td class="num">${r.closes}</td></tr>`).join('')}</tbody></table></div>
 <details class="hint fine"><summary>Visible symbols only · Same start and end dates · ${count<2?'Too few daily returns for volatility':count<20?'Short volatility sample':'Calculation details'}</summary>
 <p>Price return compares the first and last shared closes in the chart range. Dividends and fees are excluded. Maximum drawdown is the largest decline from a prior peak using each symbol’s available closes between those dates. Missing prices can hide larger declines.</p>
 <p>Volatility uses the sample standard deviation of simple daily returns multiplied by √252. It requires at least two matching daily returns. ${future?'Futures use quoted contract units and may jump at rollover. Only consecutive weekdays count.':'Daily pairs skip weekends and scheduled U.S. equity closures for 2023–28. Outside those years, only consecutive weekdays count.'} Other gaps are skipped. Small samples can be unstable.</p></details></section>`;
}
function stocks(){
 const list=companies(),pub=list.filter(c=>c.status!=='Private'),priv=list.filter(c=>c.status==='Private'),dates=uniq(pub.map(c=>last(data.stocks[c.ticker]?.points)?.[0]));
 const caps=Object.entries(data.caps).filter(([n,c])=>funds[n]?.status==='Public'&&Number.isFinite(c.cap)&&c.cap>0).map(([,c])=>c),sum=caps.reduce((a,c)=>a+c.cap,0);
 const {end,moves}=stockDay(pub.map(c=>c.ticker));
 const movers=[...moves].map(([ticker,g])=>({ticker,g})).sort((a,b)=>Math.abs(b.g)-Math.abs(a.g));
 const scale=(label,k)=>{if(!caps.length)return '';const pct=sum/S[k]/1e10;return `<div class="padded panel"><div class="between"><h3>${label}</h3><b>${num(pct)}%</b></div><div class="flex gap"><svg width="58" height="58" viewBox="-39 -39 78 78"><circle r="32" stroke="#e5ebef" stroke-width="10" fill="none"/><circle r="32" pathLength="100" stroke="#222" stroke-width="10" fill="none" stroke-dasharray="${Math.min(100,pct)} 100" transform="rotate(-90)"/></svg><div class="fields">${field('Assumed market size ($T)',k,S[k],.01)}</div></div>${pct>100?'<div class="fine">Tracked total exceeds the assumption.</div>':''}</div>`};
 return head('Supply chain stocks','USD · 1D · '+(dates.length===1?dated(dates[0],false):'See individual dates')+' &nbsp;·&nbsp; '+pub.length+' symbols',select('Sector','sector',sectors,S.sector))+stockQuotes(moves)+
 `<div class="split">${chart('stocks')}<aside class="panel padded bf-profile"><h2>Largest 1D moves</h2><p class="sub">${esc(S.sector)} · ${date(end,false)}</p><div class="rows">${!movers.length?'<p class="fine hint">No consecutive closing prices for this date.</p>':movers.slice(0,6).map(c=>row(esc(c.ticker),change(c.g))).join('')}</div><div class="act">${action('Refresh this sector','refresh')}</div></aside></div>
 ${stockRiskPanel()}
 <section class="panel">${panelHead('Sector watchlist',action('Reset chart','resetSeries')+btn('Load history','history','sync'))}
 <div class="scroll"><table><thead><tr><th>Symbol</th><th>Company or instrument</th><th class="num">Close</th><th class="num">1 day</th><th>Last price</th><th class="num">Market cap</th><th>Cap date</th></tr></thead>
 <tbody>${pub.map(({ticker:n,name})=>{
 const a=data.stocks[n],price=last(a?.points),v=data.caps[n],unit=stockUnits[n]?.slice(3)||'';
 return `<tr><td>${a?checkName(n,'stocks'):esc(n)}</td><td>${a?link(a.url,name):esc(name)}</td><td class="num">${usd(price?.[1])}${unit}</td><td class="num">${change(moves.get(n))}</td><td>${dated(price?.[0],false)}</td><td class="num">${v?link(v.url,cap(v.cap)):'—'}</td><td>${dated(v?.date,false)}</td></tr>`}).join('')}</tbody></table></div><div class="hint fine">Select up to eight symbols. A blank daily move means a close is missing from the sector’s latest pair of sessions. “All” uses loaded dates. Load history to extend the selected series.</div></section>
 ${priv.length?`<details class="panel padded gap"><summary>Other companies on file (${priv.length})</summary><p class="muted">${priv.map(v=>esc(v.name)).join(' · ')}</p><p class="fine">Unquoted names from the original watchlist. Excluded from price and capitalization calculations.</p></details>`:''}
 ${sectorSnapshot()}<div class="between gap"><h2>Market capitalization across sectors</h2>${btn('Refresh all sectors','allStocks','sync')}</div>
 <p class="sub">${caps.length?cap(sum):'—'} across ${caps.length} unique companies · ${date(minDate(caps.map(c=>c.date)),false)} – ${date(maxDate(caps.map(c=>c.date)),false)}. Estimates may include intraday readings. Excludes funds and futures.</p>
 <div class="grid2 gap">${scale('Relative to U.S. equities','us')}${scale('Relative to world equities','world')}</div>
 <p class="fine gap">Compares whole-company values, including foreign listings, with editable market-size assumptions. These percentages do not measure battery market share.</p>`
}

const assumed={'Lithium carbonate':12,'Lithium hydroxide':13.8,Nickel:16,Cobalt:28,Manganese:2.2,Graphite:.8,Copper:9,Aluminum:2.4,'Iron ore':.12,'Phosphate rock':.15,'Sodium carbonate':.3,Sulfur:.18,Zirconium:35,Lanthanum:4,Germanium:1200,Silicon:2,'Iron phosphate':1.2};
// Extra NMC cases use the same screening convention as the supplied 622/811
// recipes. This is a mass allocation scenario, not measured electrode loading.
const defaultBOMs=['LFP','NMC622','NMC811',...Object.keys(C.boms).filter(k=>!['LFP','NMC622','NMC811'].includes(k))];
const variants=['NMC111','NMC532'];
const defaults={...C.boms};
for(const k of variants){
 const ratios=k.slice(3).split('').map(Number),metals=['Nickel','Manganese','Cobalt'];
 const mass=metals.reduce((a,n)=>a+C.boms.NMC622[M.indexOf(n)],0);
 defaults[k]=M.map((n,i)=>metals.includes(n)?mass*ratios[metals.indexOf(n)]/ratios.reduce((a,b)=>a+b):C.boms.NMC622[i]);
}
const profileOf=Object.fromEntries(profiles.map(p=>[short(keyName(p)),p]));
const customKeys=Object.keys(profileOf).filter(k=>!Object.hasOwn(defaults,k));
const availableKeys=[...defaultBOMs,...variants,...customKeys];
const configured=k=>Object.hasOwn(defaults,k)||Object.hasOwn(S.weights,k);
const pickerKeys=()=>availableKeys.filter(configured);
const storedBOMs=read('.chemistries',[]);
let comparison=Array.isArray(storedBOMs)?uniq(storedBOMs.filter(k=>availableKeys.includes(k)&&configured(k))):[];
if(!comparison.length)comparison=[...defaultBOMs];
// Keep the cost model and its exports scoped to known recipes and active scenarios.
const modelKeys=()=>uniq([...Object.keys(C.boms),...comparison,...Object.keys(S.weights).filter(k=>availableKeys.includes(k)),S.cost]);
const quantityNote=k=>variants.includes(k)?'Screening estimate. Starting quantities follow NMC622 with 0.75 kg/kWh split by mass between Ni, Mn and Co in a '+k.slice(3).split('').join('∶')+' ratio.':customKeys.includes(k)?'User recipe. Includes only the quantities entered.':'';
function recipePicker(){
 const control=k=>{
  const on=comparison.includes(k),lastChoice=on&&comparison.length===1;
  return `<label title="${esc(lastChoice?'Keep one chemistry selected':configured(k)?quantityNote(k)||recipeTitle(k):recipeTitle(k))}"><input type="checkbox" data-bom="${esc(k)}" ${on?'checked':''} ${lastChoice?'disabled':''}>${esc(recipeLabel(k))}</label>`;
 };
 const extra=customKeys.filter(k=>!configured(k)),open=$('.bom-picker')?.open??true;
 return `<details class="bom-picker" ${open?'open':''}><summary>Compare (${comparison.length})</summary>
 <div class="bom-options">${pickerKeys().map(control).join('')}
 <div class="bom-links">${extra.length?action('More chemistries','moreBOM'):''}${action('Reset','resetBOM')}</div></div>
 ${extra.length?`<div class="bom-other" ${$('.bom-other')&&!$('.bom-other').hidden?'':'hidden'}><div class="between"><span>Select a chemistry to enter its material quantities in kg/kWh.</span>${action('Close','moreBOM')}</div><div>${extra.map(control).join('')}</div></div>`:''}
 </details>`;
}
function selectBOM(k,on){
 if(!k){comparison=[...defaultBOMs];inspectChem=comparison[0]}
 else if(!availableKeys.includes(k))return;
 else if(on){
  if(!configured(k))return defineBOM(k);
  comparison=uniq([...comparison,k]);inspectChem=k;
 }else if(comparison.length>1){
  comparison=comparison.filter(v=>v!==k);
  if(!comparison.includes(inspectChem||S.cost))inspectChem=comparison[0];
 }
 save('.chemistries',comparison);
 $('#chemistry-bars').outerHTML=chemistryComparison();
 const controls=$$('[data-bom]');
 const focus=k?controls.find(el=>el.dataset.bom===k&&!el.disabled):$('[data-a=resetBOM]');
 (focus||$('.bom-picker summary')).focus({preventScroll:true});
 if(k&&on){
  const scroller=$('.bom-scroll');scroller.scrollLeft=scroller.scrollWidth;
 }else if(k)$('.bom-scroll').scrollLeft=0;
}
function defineBOM(k){
 const profile=C.profiles[profileOf[k]],tracked=profile.tracked_inputs;
 const field=n=>`<label><span>${esc(n)}</span><input type="number" name="${esc(n)}" min="0" max="1000000" step="any" placeholder="—"></label>`;
 const other=M.filter(n=>!tracked.includes(n));
 dialog(esc(k)+' quantities',`<form id="bom-create"><p class="sub">${profile.active_material==='LiMnxFe1-xPO4'?'LiMn<sub>x</sub>Fe<sub>1−x</sub>PO<sub>4</sub>':esc(profile.active_material)} · Net kg/kWh</p>
 <p class="fine">Enter the materials to include. Blank fields are excluded. You can edit quantities in Cost model.</p>
 ${tracked.map(field).join('')}
 ${other.length?`<details class="gap"><summary>Other tracked materials</summary>${other.map(field).join('')}</details>`:''}
 ${profile.missing_inputs?.length?`<p class="fine gap">Outside this model · ${esc(profile.missing_inputs.join(', '))}</p>`:''}
 <div class="between gap">${btn('Cancel','close')}<button type="submit" class="btn primary">Add to chart</button></div></form>`);
 const form=$('#bom-create');
 form.onsubmit=e=>{
  e.preventDefault();
  const weights={};
  for(const [n,v] of new FormData(form)){
   if(+v>0&&+v<1e-12){const el=form.elements.namedItem(n);el.closest('details')?.setAttribute('open','');el.setCustomValidity('Enter a quantity of at least 0.000000000001.');el.reportValidity();return}
   if(+v>0)weights[n]=+v;
  }
  if(!Object.keys(weights).length){const first=form.querySelector('input');first.setCustomValidity('Enter at least one positive quantity.');first.reportValidity();return}
  S.weights[k]=weights;save('.view',S);$('dialog').close();
  $('.bom-other').hidden=true;selectBOM(k,true);
 };
 form.oninput=()=>form.querySelectorAll('input').forEach(el=>el.setCustomValidity(''));
}

// Compute scenarios from unrounded line items. A missing price is never implicitly zero.
function model(k){
 const y=S.yieldPct/100;
 const inputs=M.map((n,i)=>{
  const series=data.materials[n]?.points;
  const quote=S.asOf?series?.find(([d])=>d===S.asOf+'-01'):last(series);
  const q=S.weights[k]?.[n]??defaults[k]?.[i]??0,override=S.prices[n]!=null;
  const price=override?S.prices[n]:quote?.[1]??(S.samples?assumed[n]:null);
  const month=override?'':quote?.[0]||'',src=month?matSource(n,month):null;
  const source=override?'Override':month?src.source+' · '+date(month):S.samples?'Example only':'Missing';
  const gross=q/y,sub=!q?0:price==null?null:gross*price;
  const hit=S.shockMaterial==='All inputs'||n===S.shockMaterial;
  const impact=!hit||!S.shock?0:sub==null?null:sub*S.shock/100;
  return {n,q,gross,price,source,sub,impact,month,url:src?.url||'',note:src?.note||''};
 });
 const used=inputs.filter(x=>x.q>0),missing=used.filter(x=>x.sub==null);
 const subtotal=used.reduce((s,x)=>s+(x.sub??0),0),complete=used.length>0&&!missing.length;
 const raw=complete?subtotal:null,total=complete?raw+S.mfg+S.delivery:null;
 const profit=complete?S.sell-total:null,margin=complete?100*profit/S.sell:null;
 const impact=used.length&&!used.some(x=>x.impact==null)?used.reduce((s,x)=>s+x.impact,0):null;
 const stress=complete?total+impact:null,stressGM=complete?100*(S.sell-stress)/S.sell:null;
 const floor=complete?total/(1-S.targetGM/100):null,stressFloor=complete?stress/(1-S.targetGM/100):null;
 for(const x of used){
  const others=used.filter(v=>v!==x);
  x.ceiling=others.some(v=>v.sub==null)?null:(S.sell*(1-S.targetGM/100)-S.mfg-S.delivery-others.reduce((s,v)=>s+v.sub,0))/x.gross;
 }
 const months=uniq(used.map(x=>x.month).filter(Boolean)).sort(),examples=used.filter(x=>x.source==='Example only').length;
 return {name:k,inputs,used,missing,subtotal,raw,total,profit,margin,impact,stress,stressGM,floor,stressFloor,months,examples};
}
// A shared zero baseline keeps different recipes comparable. Prices and quantities
// come from the cost model, including its yield, dated quotes and overrides.
let inspectChem='',bomMode='USD/kWh';
const recipeLabels={'Sodium ion':'Na-ion','Sodium solid state':'Na SSB','Lithium solid state':'Li SSB'};
const compactLabels={'NCMA / NMCA':'NCMA','LRMR / LMR':'LRMR','Li-metal SSB':'Li-metal','Sulfide SSB':'S-SSB','Oxide SSB':'O-SSB','Polymer SSB':'P-SSB','Na-ion · layered oxide':'Na-LO','Na-ion · PW':'Na-PW','Na-ion · PBA':'Na-PBA','Na-ion · polyanionic':'Na-PA','Na-ion · HC':'Na-HC','Li-ion · Si–Gr':'Si–Gr','Li-ion · Si-rich':'Si-rich','Li-ion · Gr':'Li–Gr','Li-metal anode':'Li anode'};
const recipeLabel=k=>recipeLabels[k]||compactLabels[k]||k;
const recipeTitle=k=>({'LFP':'Lithium iron phosphate',NMC811:'Nickel manganese cobalt 8:1:1',NMC622:'Nickel manganese cobalt 6:2:2'}[k]||profileOf[k]||k);
const hasPrice=r=>r.used.length>r.missing.length;
const shareOf=(r,x)=>r.subtotal>0&&x.sub!=null?100*x.sub/r.subtotal:null;
const shareLabel=p=>p==null?'—':p>0&&p<.1?'<0.1%':num(p,1)+'%';
const compactCost=v=>v==null?'—':v>=1000?'$'+new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1}).format(v):v>0&&v<.01?'<$0.01':usd(v,2);
const swatch=n=>`<i class="bom-key" style="--c:${materialColor(n)}"></i>`;
function chemistryRows(){
 return [['Chemistry','Material','Net_kg_kWh','Yield_pct','Gross_kg_kWh','USD_kg','USD_kWh','Share_pct','Priced_subtotal_USD_kWh','Missing_count','Source','Month','URL','Reference'],
  ...comparison.map(model).flatMap(r=>(r.used.length?r.used:[{source:'No inputs'}]).map(x=>[r.name,x.n,x.q,S.yieldPct,x.gross,x.price,x.sub,shareOf(r,x),hasPrice(r)?r.subtotal:null,r.missing.length,x.source,x.month,x.url,x.note]))];
}
function chemistryDetail(r){
 const priced=r.used.filter(x=>x.sub!=null).sort((a,b)=>b.sub-a.sub);
 const lines=priced.map(x=>{
  const tip=x.source+' · '+num(x.gross,3)+' kg/kWh × '+usd(x.price)+'/kg';
  return `<div class="bom-row" title="${esc(tip)}"><span>${swatch(x.n)}${esc(x.n)}${x.source==='Example only'?' *':x.source==='Override'?' †':''}</span><span>${esc(shareLabel(shareOf(r,x)))}</span><span>${usd(x.sub)}</span></div>`;
 }).join('');
 return `<aside id="bom-detail" aria-live="polite" aria-atomic="true">
 <div class="between"><h2 title="${esc(recipeTitle(r.name))}">${esc(recipeLabel(r.name))}</h2>${action('Cost model','openBOM',r.name)}</div>
 <div class="bom-sum"><strong>${esc(compactCost(hasPrice(r)?r.subtotal:null))}</strong> / kWh <span>${!r.used.length?'No inputs':!priced.length?'No prices':r.missing.length?'Subtotal':'Materials'}</span></div>
 ${priced.length?`<div class="bom-row bom-columns"><span>Material</span><span>Share</span><span>USD/kWh</span></div>${lines}`:''}
 ${r.missing.length?`<div class="bom-missing">Missing prices · ${r.missing.map(x=>action(symbols[x.n]||x.n,'quote',x.n)).join(' &nbsp; ')}</div>`:''}
 ${r.examples||priced.some(x=>x.source==='Override')?`<div class="bom-basis">${[r.examples?'* Example':'',priced.some(x=>x.source==='Override')?'† Override':''].filter(Boolean).join(' · ')}</div>`:''}
 ${quantityNote(r.name)?`<div class="bom-basis">${esc(quantityNote(r.name))}</div>`: ''}
 </aside>`;
}
function chemistryComparison(){
 const rows=comparison.map(model);
 const selected=rows.find(r=>r.name===(inspectChem||S.cost))||rows[0],relative=bomMode==='Share %';
 const months=uniq(rows.flatMap(r=>r.months)).sort();
 const period=S.asOf?date(S.asOf+'-01'):months.length>1?date(months[0])+' – '+date(last(months)):months.length?date(months[0]):'';
 const basis=[period,rows.some(r=>variants.includes(r.name))?'Includes modeled NMC ratios':'',S.yieldPct!==100?S.yieldPct+'% yield':'',rows.some(r=>r.examples)?'Includes examples':'',rows.some(r=>r.used.some(x=>x.source==='Override'))?'Includes overrides':''].filter(Boolean).join(' · ');
 const peak=Math.max(...rows.map(r=>r.subtotal))||1,unit=10**Math.floor(Math.log10(peak/5));
 const step=relative?25:unit*([1,1.5,2,2.5,3,4,5,6,8,10].find(n=>n*unit>=peak/5)||10);
 const ticks=relative?4:Math.ceil(peak/step),max=ticks*step;
 const labels=new Intl.NumberFormat('en-US',{maximumSignificantDigits:4,notation:max>=1000?'compact':max<.001?'scientific':'standard'});
 const grid=Array.from({length:ticks+1},(_,i)=>`<span class="bom-tick" style="bottom:${i*100/ticks}%"><span>${labels.format(i*step)}${relative?'%':''}</span></span>`).join('');
 const names=M.filter(n=>rows.some(r=>r.used.some(x=>x.n===n&&x.sub>0)));
 const bars=rows.map(r=>{
  const total=hasPrice(r)?r.subtotal:null,h=relative?(total?100:0):100*r.subtotal/max;
  const coverage=r.used.length?(r.used.length-r.missing.length)+'/'+r.used.length:'—';
  const pieces=r.used.filter(x=>x.sub>0).map(x=>{
   const height=relative?shareOf(r,x):100*x.sub/max;
   const tip=x.n+' · '+usd(x.sub)+'/kWh · '+shareLabel(shareOf(r,x))+' · '+x.source;
   return `<span class="bom-slice" data-material="${esc(x.n)}" data-amount="${x.sub}" title="${esc(tip)}" style="--c:${materialColor(x.n)};height:${height}%">${height>=12?`<span>${esc(symbols[x.n]||x.n)}</span>`:''}</span>`;
  }).join('');
  const label=recipeLabel(r.name)+' · '+(total==null?'Unpriced':usd(total,2)+' per kWh')+' · '+coverage+' inputs priced';
  return `<button type="button" data-a="inspectBOM" data-v="${esc(r.name)}" data-subtotal="${r.subtotal}" data-missing="${r.missing.length}" aria-pressed="${selected===r}" aria-label="${esc(label)}" aria-controls="bom-detail" title="${esc(recipeTitle(r.name))}">
   <span class="bom-stack">${pieces}</span><span class="bom-total" style="bottom:${h}%">${esc(compactCost(total))}</span>
   <span class="bom-x"><b>${esc(recipeLabel(r.name))}</b><span>${coverage}</span></span>
  </button>`;
 }).join('');
 const legend=names.map(n=>`<span title="${esc(n)}">${swatch(n)}${symbol(n)}</span>`).join('');
 const note=!names.length?'No priced inputs for this period. Add quotes or change the month in Cost model.':rows.some(r=>r.missing.length)?'Subtotals exclude missing prices. Counts show priced inputs per recipe.':'Counts show priced inputs per recipe. Manufacturing and delivery are excluded.';
 return `<section id="chemistry-bars" aria-label="Material cost by chemistry">
 ${head('Material cost by chemistry',esc(basis),`<div class="tools">${pills('bomMode',['USD/kWh','Share %'],bomMode)}<span class="sep"></span>${action('Export CSV','csv','chemistry')}</div>`)}
 ${recipePicker()}
 <div class="split"><div class="bom-chart">
 <div class="bom-scroll" style="--bars:${rows.length}">
 <div class="bom-scale" role="group" aria-label="${relative?'Share of priced materials in percent':'Priced materials in USD per kWh'}. Select a chemistry for details.">${grid}${bars}</div></div>
 <div class="bom-legend">${legend}</div>
 <div class="bom-foot"><span>${note}</span><label title="Applies to all recipes in Cost model"><input type="checkbox" data-k="samples" ${S.samples?'checked':''}>Use example prices</label></div>
 </div>${chemistryDetail(selected)}</div></section>`;
}

function priceBasis(r){
 const labels=[];
 if(!r.used.length)return 'No inputs';
 if(r.missing.length)labels.push(r.missing.length+' missing');
 if(r.examples)labels.push(r.examples+' example'+(r.examples>1?'s':''));
 const overrides=r.used.filter(x=>x.source==='Override').length;
 if(overrides)labels.push(overrides+' override'+(overrides>1?'s':''));
 if(r.months.length>1)labels.push('Mixed months');
 else if(r.months.length)labels.push(date(r.months[0]));
 return labels.join(' · ');
}
const pctText=n=>n==null?'—':num(n)+'%';
const diffText=(n,d=2)=>n==null?'—':(n>0?'+':'')+usd(n,d);
function sensitivity(r){
 const exp=r.used.filter(x=>x.sub!=null).sort((a,b)=>b.sub-a.sub);
 const detail=exp.length?exp.map(x=>`<button type="button" class="exposure" data-a="exposure" data-v="${esc(x.n)}" aria-pressed="${S.shockMaterial===x.n}" title="Apply price change to ${esc(x.n)}">
  <span>${esc(x.n)}</span><span class="exbar"><i style="background:${materialColor(x.n)};width:${100*x.sub/exp[0].sub}%"></i></span><span>${usd(x.sub,3)}</span>
  <span>${diffText(x.impact,3)}</span></button>`).join(''):'<p class="hint">Enter at least one price to see cost exposure.</p>';
 const shockName=S.shockMaterial,selected=r.used.find(x=>x.n===shockName);
 const target=selected||(shockName==='All inputs'&&r.missing.length===1?r.missing[0]:null);
 const note=target?.ceiling!=null?`<p class="fine limit"><b>${esc(target.n)}</b> · ${target.ceiling<=0?'No positive price can meet the target GM.':'Max. buy price '+usd(target.ceiling,4)+'/kg at '+num(S.targetGM,1)+'% GM, other base prices fixed.'}</p>`:'';
 const meaningful=shockName==='All inputs'||selected;
 return `<section class="panel stress gap">${panelHead('Price sensitivity',action('Export sensitivity','csv','sensitivity'))}
 <div class="fields"><label>Apply price change to<select data-k="shockMaterial">${options(['All inputs',...M],shockName)}</select></label>
 ${field('Price change (%)','shock',S.shock,-100,500)}${field('Target GM (%)','targetGM',S.targetGM,0,99)}</div>
 <div class="split scenario"><div><div class="exposure hdr"><span>Material</span><span></span><span>Base $/kWh</span><span>Δ $/kWh</span></div>${detail}
 <p class="fine hint">${r.missing.length?'Only priced inputs are shown. ':''}Select a row to change just that price. Select it again for all inputs.</p></div>
 <aside class="bf-profile"><div class="between"><h2>Scenario</h2><span class="fine">USD/kWh</span></div>
 <div class="rows">${row('Δ material cost',diffText(r.impact))}${row('Total cost',usd(r.stress,2))}${row('Gross margin',pctText(r.stressGM))}${row('ASP at target GM',usd(r.stressFloor,2))}</div>
 ${!meaningful?'<p class="fine">This recipe does not use '+esc(shockName)+'.</p>':''}${note}</aside></div></section>`;
}
function cost(){
 const r=model(S.cost);
 const metric=(label,v)=>`<div class="tile"><span class="key">${label}</span><span class="number">${v}</span></div>`;
 const edit=(v,n,kind)=>`<input type="number" min="0" max="${kind==='price'?10000000:1000000}" step="any" value="${v==null?'':v}" placeholder="—" aria-label="${esc(n)} ${kind}" data-edit="${kind}" data-n="${esc(n)}">`;
 const msgs=[];
 if(quantityNote(r.name))msgs.push(quantityNote(r.name));
 if(!r.used.length)msgs.push('Set at least one positive quantity.');
 if(r.missing.length)msgs.push('Priced subtotal '+usd(r.subtotal,2)+'/kWh · '+(r.used.length-r.missing.length)+' of '+r.used.length+' inputs. Enter '+r.missing.map(x=>esc(x.n)).join(', ')+' for a total.');
 if(S.samples)msgs.push('Example prices enabled · '+r.examples+' used in this recipe. Examples remain separate from market data.');
 if(r.months.length>1)msgs.push('Mixed quote months · '+date(r.months[0])+' to '+date(last(r.months))+'. Choose a month to match prices.');
 if(!S.asOf&&r.months.some(d=>isOld(d,true)))msgs.push('Some prices predate the last two completed months.');
 if(S.asOf)msgs.push('Exact month only. Undated overrides still apply. Historical values can include later revisions.');
 const bomKeys=modelKeys(),summary=bomKeys.map(model);
 return head('Chemistry cost model','BOM · USD/kWh',select('Recipe','cost',bomKeys,S.cost))+
 `<div class="band">${metric(abbr('BOM')+' cost',usd(r.raw,2))}${metric('Total cost',usd(r.total,2))}${metric(abbr('GP'),usd(r.profit,2))}${metric(abbr('GM'),pctText(r.margin))}</div>
 <div class="panel padded"><div class="fields">${field(abbr('ASP')+' ($/kWh)','sell',S.sell,.01)}${field(abbr('Mfg.')+' ($/kWh)','mfg',S.mfg)}${field('Logistics ($/kWh)','delivery',S.delivery)}
 ${field('Material yield (%)','yieldPct',S.yieldPct,1,100)}
 <label>Quote month<input placeholder="YYYY-MM" data-k="asOf" type="month" min="1900-01" max="${now().slice(0,7)}" value="${esc(S.asOf)}" title="Leave blank for latest available prices"></label>
 ${S.asOf?action('Use latest','latestPrices'):'<span class="fine latest">Latest available</span>'}</div>
 <div class="between rule"><label class="name"><input type="checkbox" data-k="samples" ${S.samples?'checked':''}>Use example prices for missing inputs</label><div class="tools">${action('Reset model','resetModel')}${action('Export comparison','csv','cost')}</div></div></div>
 <div class="cost-message" role="status">${msgs.length?'<div class="note warn gap">'+msgs.join(' ')+'</div>':''}</div>
 <section class="panel gap ingredients">${panelHead(esc(S.cost)+' inputs',action(S.all?'Show used inputs':'Show all 17 materials','all'))}
 <div class="scroll"><table><thead><tr><th>Material</th><th class="num">Net kg/kWh</th><th class="num">USD/kg</th><th class="num">USD/kWh</th><th>Price basis</th></tr></thead>
 <tbody>${r.inputs.filter(x=>S.all||x.q>0||S.weights[S.cost]?.[x.n]!=null).map(x=>`<tr><td>${esc(x.n)} <span class="fine">${symbol(x.n)}</span></td><td class="num">${edit(x.q,x.n,'quantity')}</td><td class="num">${edit(x.price,x.n,'price')}</td><td class="num">${usd(x.sub,3)}</td><td class="small">${x.url?link(x.url,x.source):esc(x.source)}${x.note?'<div class="quote-ref">'+esc(x.note)+'</div>':''}</td></tr>`).join('')}</tbody></table></div><div class="hint fine">Prices apply across recipes. Quantities are recipe-specific. Clear an edit to restore the default. LFP uses purchased iron phosphate.</div></section>
 ${sensitivity(r)}
 <section class="panel gap compare">${panelHead('Recipe comparison','<span class="fine">USD/kWh · '+esc(S.shockMaterial)+' '+(S.shock>0?'+':'')+num(S.shock,1)+'%</span>')}<div class="scroll"><table><thead><tr><th>Recipe</th><th>Price basis</th><th class="num">Materials</th><th class="num">Total</th><th class="num">GP</th><th class="num">GM</th><th class="num">Δ cost</th><th class="num">Scenario GM</th></tr></thead>
 <tbody>${summary.map(m=>`<tr><td>${action(m.name,'cost',m.name)}</td><td class="small">${esc(priceBasis(m))}</td><td class="num">${usd(m.raw,2)}</td><td class="num">${usd(m.total,2)}</td><td class="num">${usd(m.profit,2)}</td><td class="num">${pctText(m.margin)}</td><td class="num">${diffText(m.impact)}</td><td class="num">${pctText(m.stressGM)}</td></tr>`).join('')}</tbody></table></div>
 <details class="padded small"><summary>Formulas and limits</summary>
 <p>These editable screening recipes omit some cell components, plant costs and scrap recovery. Commodity benchmarks can differ from delivered battery-grade inputs. Validate quantities and quotes before using a result for procurement.</p>
 <p>BOM = Σ (net kg/kWh × price per kg) / material yield. Use 100% if quantities already include scrap. Manufacturing and logistics are per saleable kWh and remain fixed. GP = ASP − total cost. GM = GP / ASP.</p>
 <p>Δ cost = price change × the affected material cost. A known change can be shown even if an unrelated price is missing. Target ASP = scenario cost / (1 − target GM). The maximum buy price divides the remaining base material budget by the purchased kg/kWh of the selected input.</p>
 <p>For more detailed manufacturing assumptions, see ${link('https://www.anl.gov/cse/electrochemical-chemical-TEA/BatPaC','Argonne’s BatPaC model')}. These recipes are independent estimates.</p></details></section>`;
}
function scenarioCSV(kind){
 const bomKeys=modelKeys();
 const shared=['Quote_month','Material_yield_pct','Target_GM_pct','Shocked_input','Price_change_pct'];
 const settings=[S.asOf||'Latest',S.yieldPct,S.targetGM,S.shockMaterial,S.shock];
 if(kind==='cost')return [['Chemistry','Materials_USD_kWh','Manufacturing','Logistics','Total_USD_kWh','Selling_price','Profit','Margin_percent','Missing','Uses_example_prices',...shared,'Basis','Priced_subtotal_USD_kWh','Base_target_ASP','Delta_USD_kWh','Scenario_USD_kWh','Scenario_GM_pct','Scenario_target_ASP'],
 ...bomKeys.map(model).map(m=>[m.name,m.raw,S.mfg,S.delivery,m.total,S.sell,m.profit,m.margin,m.missing.map(x=>x.n).join(', '),!!m.examples,...settings,priceBasis(m),m.subtotal,m.floor,m.impact,m.stress,m.stressGM,m.stressFloor])];
 return [['Chemistry','Material','kg_per_kWh','USD_per_kg','USD_per_kWh','Price_basis','Price_month','URL','Reference','Purchased_kg_per_kWh',...shared,'ASP','Manufacturing','Logistics','Delta_USD_per_kWh','Max_buy_USD_kg','Target_infeasible','Scenario_USD_per_kWh'],
 ...bomKeys.map(model).flatMap(m=>m.inputs.filter(x=>kind==='inputs'||x.q).map(x=>[m.name,x.n,x.q,x.price,x.sub,x.source,x.month,x.url,x.note,x.gross,...settings,S.sell,S.mfg,S.delivery,x.impact,x.ceiling>0?x.ceiling:null,x.ceiling==null?null:x.ceiling<=0,x.sub==null?null:x.sub+x.impact]))];
}

const selectedPapers=()=>data.research.filter(r=>(S.researchKind==='All'||S.researchKind===r.kind)&&(S.topic==='All topics'||S.topic===r.topic)&&[r.title,r.source,r.note,r.topic].join(' ').toLowerCase().includes(S.search.trim().toLowerCase()));
function records(){
 const items=selectedPapers(),papers=items.filter(r=>r.kind==='Paper').length;
 if(!items.length)return '<div class="blank">No matches. Clear the filters or try a new search.</div>';
 const row=r=>{
   const note=/^(Headline (via|from)|Journal article indexed by|Crossref metadata|Journal record via)/.test(r.note||'')?'':r.note;
   const via=(r.note||'').match(/(?:via|from) (Bing News|Google News|Crossref)/)?.[1]||'';
   const topic=r.topic===S.topic?'':' · '+esc(r.topic);
   return `<article class="record">
    <time datetime="${esc(r.date)}">${date(r.date,false)}</time>
    <div class="record-main"><h3>${link(r.url,r.title)}</h3>
     <div class="citation">${esc(r.source)}${topic}${via?' · via '+esc(via):''}</div>
     ${note?`<p>${esc(note)}</p>`:''}
    </div><span class="kind">${r.kind==='Paper'?'Paper':'News'}</span>
   </article>`;
 };
 return `<div class="result-count"><span>${items.length} results · ${papers} ${papers===1?'paper':'papers'} · ${items.length-papers} news</span><span>Newest first</span></div>${items.map(row).join('')}`;
}
function news(){
 return `<div class="head news-head"><div><h1>News</h1><span class="sub">Industry &amp; research</span></div>
 <form class="flex" id="searchForm"><input id="query" aria-label="Online search" class="search" maxlength="120" required value="${esc(S.query)}"><button class="btn primary" type="submit" ${busy?'disabled':''}>Search online</button></form></div>
 <div class="topics"><span>Topics</span>${Object.entries({'Li–S':'lithium sulfur battery','LMFP':'LMFP cathode','Na-ion':'sodium ion battery','SSB':'solid state electrolyte','Li supply':'lithium supply','Recycling':'battery recycling'}).map(([label,phrase])=>action(label,'topicQuery',phrase)).join('')}</div>
 <div class="flex filters">${pills('researchKind',['All','Paper','News'],S.researchKind)}
 ${select('Topic','topic',['All topics',...uniq(data.research.map(r=>r.topic))],S.topic)}
 <input class="search" id="search" maxlength="2048" aria-label="Filter saved results" placeholder="Filter saved articles" value="${esc(S.search)}"></div>
 <section id="records">${records()}</section>
 <p class="fine hint news-hint">Search sends the query to public paper and news feeds. Filtering saved articles stays in this browser.</p>`;
}

const files={chemistry:['Material cost by chemistry','Contributions, price coverage and shares for each recipe'],sensitivity:['Price sensitivity','Base costs, buy limits and changes by input'],audit:['Feed checks','Observations and local refresh attempts'],materials:['Material prices','Monthly history in USD/kg'],sources:['Material sources','Provenance by material and month'],stocks:['Stock prices','Daily closes for all loaded symbols'],caps:['Market capitalization','Dated company values in USD'],cost:['Cost comparison','All six recipes and current assumptions'],inputs:['Model inputs','Quantities, prices and cost contributions'],research:['Research library','Titles, dates, links and notes'],manual:['Your material quotes','Only the values you entered']};
// Analysis format v1. Include the reference data for audit, but never run the
// dashboard against imported reference rows. Only matching snapshots can load.
const snapshotLimit=8*1024*1024;
const scenarioDefaults={yieldPct:100,shock:20,shockMaterial:'All inputs',targetGM:20,asOf:''};
function validateSnapshot(doc){
 const check=(ok,msg='Invalid analysis data. Choose an unmodified Battery Finance JSON file.')=>{if(!ok)throw Error(msg)};
 const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const shape=(x,fields)=>check(object(x)&&Object.keys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k)));
 const each=(o,keys,fn)=>{check(object(o));for(const [k,v] of Object.entries(o)){check(keys.includes(k));fn(v,k)}};
 const numIn=(x,lo,hi)=>check(Number.isFinite(x)&&x>=lo&&x<=hi);
 const str=(x,max=512,empty=false)=>check(typeof x==='string'&&x.length<=max&&(empty||x.trim())&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]|<[a-z!/?]/i.test(x));
 const day=(d,month=false)=>check(typeof d==='string'&&/^(19|20)\d\d-\d\d-\d\d$/.test(d)&&d<=now()&&(!month||d.endsWith('-01'))&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d);
 const source=r=>{
  str(r.source);str(r.url,8192);check(/^https?:\/\/[^\s"'<>\\]+$/i.test(r.url));
  let u;try{u=new URL(r.url)}catch{}check(u&&!u.username&&!u.password);
 };
 // Ordering of object keys can differ between the web and Python editions.
 const same=(a,b)=>a===b||(a!==null&&typeof a==='object'&&b!==null&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&same(a[k],b[k])));
 shape(doc,['format','version','seed','view','manual','quoteNotes','updates']);
 check(doc.format==='battery-finance-analysis'&&doc.version===1,'Unsupported analysis format or version.');
 check(same(seed,doc.seed),'The reference data differ. Open this file in the dashboard edition that created it.');
 const {view:v,manual:q,updates:u}=doc,stocks=Object.keys(funds);
 shape(u,['materials','stocks','caps','research']);
 each(q,M,months=>{check(object(months));for(const [d,x] of Object.entries(months)){day(d,true);numIn(x,1e-12,1e7)}});
 each(doc.quoteNotes,M,(notes,n)=>{check(object(notes));for(const [d,text] of Object.entries(notes)){check(Object.hasOwn(q[n]||{},d));str(text,240,true)}});
 for(const k of ['materials','stocks'])each(u[k],k==='materials'?M:stocks,r=>{
  shape(r,['points','source','url']);source(r);
  check(Array.isArray(r.points)&&r.points.length>0&&r.points.length<40000);
  let previous='';
  for(const p of r.points){check(Array.isArray(p)&&p.length===2);day(p[0],k==='materials');check(p[0]>previous);previous=p[0];numIn(p[1],1e-12,1e10)}
 });
 each(u.caps,stocks,(r,n)=>{
  shape(r,['date','ticker','cap','source','url']);check(r.ticker===n&&funds[n].status==='Public');
  source(r);day(r.date);numIn(r.cap,.01,1e17)
 });
 check(Array.isArray(u.research)&&u.research.length<=300);
 for(const r of u.research){
  shape(r,['date','kind','source','topic','title','url','note']);day(r.date);source(r);
  check(['Paper','News'].includes(r.kind));str(r.title,2000);str(r.topic,256);str(r.note,6000,true);
 }
 const choices={size:resolution,tab:tabNames,profile:[...profiles,'All materials'],sector:sectors,cost:availableKeys,
  mr:['6M','1Y','3Y','5Y','All'],sr:['1M','3M','6M','1Y','All'],mm:['Indexed','USD/kg'],sm:['Indexed','Price'],
  researchKind:['All','News','Paper'],shockMaterial:['All inputs',...M]};
 const bounds={sell:[.01,1e8],mfg:[0,1e8],delivery:[0,1e8],us:[.01,1e8],world:[.01,1e8],yieldPct:[1,100],shock:[-100,500],targetGM:[0,99]};
 shape(v,[...Object.keys(choices),...Object.keys(bounds),'stocks','materials','prices','weights','all','samples','query','search','topic','asOf']);
 for(const [k,items] of Object.entries(choices))check(items.includes(v[k]));
 for(const [k,range] of Object.entries(bounds))numIn(v[k],...range);
 for(const k of ['all','samples'])check(typeof v[k]==='boolean');
 str(v.query,120,true);str(v.search,2048,true);str(v.topic,256);
 if(v.asOf!==''){check(typeof v.asOf==='string');day(v.asOf+'-01',true)}
 each(v.prices,M,x=>numIn(x,1e-12,1e7));
 each(v.weights,availableKeys,w=>each(w,M,x=>numIn(x,x===0?0:1e-12,1e6)));
 for(const k of ['stocks','materials']){
  const allowed=k==='stocks'?C.companies.filter(c=>c.sector===v.sector&&c.status!=='Private').map(c=>c.ticker):C.profiles[v.profile]?.tracked_inputs||M;
  check(Array.isArray(v[k])&&v[k].length>=1&&v[k].length<=8&&uniq(v[k]).length===v[k].length);
  for(const n of v[k])check(allowed.includes(n)&&(seed[k][n]||u[k][n]||(k==='materials'&&Object.keys(q[n]||{}).length)));
 }
 return doc;
}
function saveSnapshot(){
 try{
  if(busy)throw Error('Wait for the current refresh to finish.');
  const doc=validateSnapshot({format:'battery-finance-analysis',version:1,seed,view:{...scenarioDefaults,...S},manual,quoteNotes,updates:extra});
  const file=new Blob([JSON.stringify(doc)],{type:'application/json'});
  if(file.size>snapshotLimit)throw Error('This analysis exceeds 8 MiB. Use CSV exports to save each data table.');
  const a=document.createElement('a'),url=URL.createObjectURL(file);
  a.href=url;a.download='battery_analysis_'+now()+'.json';root.append(a);
  try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
 }catch(e){dialog('Could not save analysis','<p class="sub">'+esc(e.message)+'</p>')}
}
function restoreSnapshot(){
 if(busy)return dialog('Refresh in progress','<p>Wait for it to finish before restoring an analysis.</p>');
 dialog('Restore analysis','<p class="sub">Choose a Battery Finance JSON file up to 8 MiB. It stays in this browser.</p><label>Analysis file<input type="file" id="snapshotFile" accept=".json,application/json"></label><div id="snapshotPreview" class="gap" role="status"></div>');
 const input=$('#snapshotFile'),preview=$('#snapshotPreview');let generation=0;
 input.onchange=async()=>{
  const token=++generation,file=input.files[0];preview.replaceChildren();if(!file)return;
  try{
   if(!file.size||file.size>snapshotLimit)throw Error('Choose a nonempty file up to 8 MiB.');
   const raw=await file.text();if(generation!==token||!input.isConnected)return;
   let parsed;try{parsed=JSON.parse(raw.replace(/^\uFEFF/,''))}catch{throw Error('This file is not valid JSON.')}
   const doc=validateSnapshot(parsed),v=doc.view;
   const count=Object.values(doc.manual).reduce((a,x)=>a+Object.keys(x).length,0);
   preview.innerHTML='<p><b>'+esc(v.cost)+'</b> · '+esc(v.asOf||'Latest prices')+' · '+usd(v.sell,2)+'/kWh selling price</p><p>'+count+' manual quotes · '+Object.keys(v.prices).length+' price overrides · '+Object.keys(doc.updates.stocks).length+' saved stock series</p><p class="note warn">Restoring replaces your current settings, saved quotes and refreshed data in this browser. Save your current analysis first if you need it.</p><button type="button" class="btn primary gap" id="confirmSnapshot">Restore and replace</button>';
   $('#confirmSnapshot').onclick=()=>{
    if(generation!==token||!input.isConnected||busy)return;
    const old={S,extra,manual,quoteNotes,hidden,data,notice,ephemeral},written=[];
    try{
     const writes=['updates','manual','quoteNotes','view'].map(k=>({name:key+'.'+k,value:JSON.stringify(doc[k]),prev:localStorage.getItem(key+'.'+k)}));
     // Shrink entries first. Roll back in reverse order on quota or write failure.
     const growth=r=>r.value.length-(r.prev?.length||0);
     for(const r of writes.sort((a,b)=>growth(a)-growth(b))){
      if(r.value!==r.prev){localStorage.setItem(r.name,r.value);written.push(r)}
     }
     S=v;manual=doc.manual;quoteNotes=doc.quoteNotes;extra=doc.updates;hidden=[];ephemeral=false;
     combine();inspectChem='';comparison=comparison.filter(configured);if(!comparison.length)comparison=[...defaultBOMs];notice=['ok','Analysis restored.'];checks={};save('.checks',checks);render();
    }catch{
     let rolledBack=true;
     for(const r of written.reverse())try{if(r.prev===null)localStorage.removeItem(r.name);else localStorage.setItem(r.name,r.prev)}catch{rolledBack=false}
     ({S,extra,manual,quoteNotes,hidden,data,notice,ephemeral}=old);
     if(!input.isConnected)render();
     const msg=rolledBack?'Restore failed. Your previous analysis is unchanged. Check available browser storage.':'Storage failed during restore. Save the current analysis before closing this page.';
     if(input.isConnected)preview.textContent=msg;else dialog('Restore failed','<p>'+msg+'</p>');
    }
   };
  }catch(e){if(generation===token&&input.isConnected)preview.textContent=e.message}
 };
}

function dataPage(){
 const edits=Object.entries(manual).flatMap(([n,v])=>Object.entries(v).map(([d,p])=>[n,d,p]));
 return head('Data & exports','Saved in this browser &nbsp;·&nbsp; Export your changes before switching devices',`<div class="tools">${btn('Import CSV','import','folder')+btn('Export','exports','down','primary')}</div>`)+
 `<div class="between padded"><div><h2>Analysis files</h2><p class="sub">Save quotes, sources, model settings and downloaded data in a local JSON file.</p></div>
 <div class="tools">${action('Restore analysis','restoreSnapshot')+btn('Save analysis','saveSnapshot','down')}</div></div>
 ${feedAudit()}
 <section class="panel">${panelHead('Material sources',btn('Add quote','quote','plus'))}${materialTable(M,false)}</section>
 <details class="panel padded gap" ${edits.length?'open':''}><summary>My quotes (${edits.length})</summary>
 <p class="muted">Your monthly inputs take precedence over provider prices. Removing an entry restores the original observation when available.</p>
 ${edits.map(([n,d,p])=>row(esc(n)+' · '+date(d)+(quoteNotes[n]?.[d]?' · '+esc(quoteNotes[n][d]):''),usd(p,4)+' &nbsp; '+action('Remove','remove',n+'|'+d))).join('')}</details>
 <section class="panel padded gap"><h2>Sources and coverage</h2>
 <p class="muted gap"><b>Abbreviations.</b> MoM and YoY compare the prior month and year. WB is the World Bank. BCCh is Banco Central de Chile. BOM means bill of materials, ASP is average selling price, GP is gross profit and GM is gross margin.</p>
 <p class="muted gap"><b>Monthly materials.</b> The World Bank Pink Sheet supplies copper, aluminum, nickel, phosphate rock and iron ore. USD per metric ton is divided by 1,000. Iron ore uses spot prices per dry ton from December 2008. Lithium carbonate is the mean of published daily 99.5% minimum FOB South America quotes from Asian Metal via Banco Central de Chile. Monthly means require at least 10 published trading days and exclude the current month. Late quotes can revise prior averages.</p>
 <p class="muted gap"><b>Market data.</b> Yahoo Finance supplies daily closes. Market caps use dated Stock Analysis snapshots or the provider listed in the CSV. An ETF or a future has no operating-company cap. ELVR replaces the former PLL listing. This watchlist includes companies with other lines of business.</p>
 <p class="muted gap"><b>Research.</b> The initial reading list includes journals and company releases. New queries use Crossref and news feeds. Each headline names its provider. Dates and links accompany each record. Capacity and voltage notes are indicative references from the original dashboard. Verify chemistry, electrode basis and test conditions before using them.</p>
 <p class="muted gap"><b>Refresh.</b> ${!remote?'This offline edition uses the included snapshot. Restore a newer analysis from the online dashboard.':'Each page checks its own data on request. Stocks refresh by sector. The Data page refreshes materials. Responses can be reused for up to an hour for monthly data or ten minutes for stocks and News. The dates shown are observation dates. A provider error keeps existing values.'}</p>
 <div class="flex rule">${btn('Refresh materials','refresh','sync')+btn('Refresh all stocks','allStocks','sync')}</div></section>`;
}
function csv(kind){
 let a=[],names=kind==='stocks'?Object.keys(data.stocks):M;
 if(['materials','manual','stocks'].includes(kind)){
  const map=new Map();
  names.forEach((n,i)=>{
   const pts=kind==='manual'?Object.entries(manual[n]||{}):data[kind][n]?.points||[];
   pts.forEach(([d,v])=>{if(!map.has(d))map.set(d,Array(names.length).fill(''));map.get(d)[i]=v})
  });
  a=[['Date',...names],...[...map.keys()].sort().map(d=>[d,...map.get(d)])];
 }else if(kind==='sources'){
  a=[['Date','Material','USD_per_kg','Source','URL','Reference'],...M.flatMap(n=>(data.materials[n]?.points||[]).map(([d,v])=>{let s=matSource(n,d);return [d,n,v,s.source,s.url,s.note]}))];
 }else if(kind==='chemistry')a=chemistryRows();
 else if(kind==='risk')a=stockRiskRows();
 else if(kind==='audit')a=[['Type','Series','Observation','State','Source','URL','Last_attempt_UTC','Last_success_UTC','Result','Quote_reference'],...feedRows()];
 else if(kind==='caps')a=[['Ticker','Date','Market cap USD','Source','URL'],...Object.entries(data.caps).map(([n,c])=>[n,c.date,c.cap,c.source,c.url])];
 else if(['cost','inputs','sensitivity'].includes(kind))a=scenarioCSV(kind);
 else a=[['Date','Type','Topic','Title','Source','URL','Note'],...data.research.map(r=>[r.date,r.kind,r.topic,r.title,r.source,r.url,r.note])];
 const encode=x=>{let v=String(x??'');if(typeof x==='string'&&/^\s*[=+\-@]/.test(v))v="'"+v;return '"'+v.replaceAll('"','""')+'"'};
 const url=URL.createObjectURL(new Blob(['\ufeff',a.map(r=>r.map(encode).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 let anchor=document.createElement('a');anchor.href=url;anchor.download='battery_'+kind+'_'+now()+'.csv';root.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function parseCSV(txt){
 const t=txt.replace(/^\uFEFF/,'').trim(),lines=t.split(/\r?\n/);
 if(lines.length<2||lines.length>2501)throw Error('Use one header and 1–2,500 monthly rows.');
 const split=line=>line.split(',').map(s=>s.trim().replace(/^"(.*)"$/,'$1').trim());
 const headers=split(lines.shift());
 if(headers[0]!=='Date'||headers.length<2||headers.slice(1).some(h=>!M.includes(h))||uniq(headers).length!==headers.length)throw Error('Use Date first, followed by unique material names from the template.');
 let additions=[],seen=new Set();
 lines.forEach((s,i)=>{
  const a=split(s),d=a[0].length===7?a[0]+'-01':a[0];
  if(!/^(19|20)\d\d-(0[1-9]|1[0-2])-01$/.test(d)||d>now()||seen.has(d)||a.length!==headers.length)throw Error('Check the columns and month on row '+(i+2)+'. Use one row per month through today.');
  seen.add(d);
  a.slice(1).forEach((x,k)=>{if(x==='')return;if(!/^\d*\.?\d+(e[+-]?\d+)?$/i.test(x)||!(+x>=1e-12&&+x<=1e7))throw Error('Use a positive USD/kg price or a blank cell on row '+(i+2)+'.');additions.push([headers[k+1],d,+x])})
 });
 if(!additions.length)throw Error('The file contains no prices.');
 return additions;
}
function dialog(title,body){
 const dlg=$('dialog');
 dlg.innerHTML=`<div class="between"><h2>${title}</h2><button data-a="close" aria-label="Close">${icon('close',21)}</button></div>${body}`;
 if(!dlg.open)dlg.showModal();
}
function imports(){
 dialog('Import monthly quotes',`<p class="sub">Use a Date column (YYYY-MM-01) and one or more material columns. Enter USD/kg. Blank cells leave observations unchanged.</p><p class="gap">${action('Download CSV template','csv','manual')}</p><label>Reference for this batch (optional)<input id="batchRef" maxlength="240" placeholder="Supplier, grade, delivery terms"></label><label>Choose CSV<input type="file" accept=".csv,text/csv" id="upload"></label><div id="preview" class="gap small" role="status"></div>`);
 $('#upload').onchange=async e=>{
 const el=e.target,f=el.files[0],preview=$('#preview');preview.replaceChildren();if(!f)return;
 try{
  if(f.size>2e6)throw Error('Use a file under 2 MB.');
  const raw=await f.text();if(!el.isConnected||f!==el.files[0])return;
  const additions=parseCSV(raw),over=additions.filter(([n,d])=>data.materials[n]?.points.some(p=>p[0]===d)).length;
  $('#preview').innerHTML=`<p>${additions.length} quotes · ${over} replace existing values in this browser. Imported values override later provider refreshes.</p><div class="gap">${btn('Confirm import','commit','plus','primary')}</div>`;
  $('[data-a=commit]').onclick=()=>{
   const input=$('#batchRef'),note=input.value.trim();
   if(/<[a-z!/?]/i.test(note)){input.setCustomValidity('Use plain text only.');input.reportValidity();input.oninput=()=>input.setCustomValidity('');return}
   addQuotes(additions,note)
  };
 }catch(err){if(el.isConnected&&f===el.files[0])preview.textContent=err.message}
 };
}
function addQuotes(list,reference=''){
 for(const [n,d,v] of list){
  manual[n]??={};
  if(reference){quoteNotes[n]??={};quoteNotes[n][d]=reference}
  else if(quoteNotes[n]&&manual[n][d]!==v)delete quoteNotes[n][d];
  manual[n][d]=v;
 }
 save('.quoteNotes',quoteNotes);
 save('.manual',manual);combine();notice=['ok',list.length+' quote'+(list.length===1?'':'s')+' applied. Manage your quotes under Data.'];render()
}
function quote(n,month=''){
 dialog('Enter a material quote',`<form id="manual"><label>Material<select name="material">${options(M,n||matList()[0])}</select></label><label>Quote month<input name="month" type="month" min="1900-01" max="${now().slice(0,7)}" value="${esc(month||now().slice(0,7))}" required></label><label>Price (USD/kg)<input name="price" type="number" step="any" min="0.00000001" max="10000000" required></label><label>Reference (optional)<input name="reference" maxlength="240" placeholder="Supplier, grade, delivery terms"></label><p class="fine gap">This value takes precedence for that month. You can remove it under Data.</p><button type="submit" class="btn primary gap">Save quote</button></form>`);
 $('#manual').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);if(/^\d{4}-(0[1-9]|1[0-2])$/.test(f.get('month'))&&f.get('month')<=now().slice(0,7)){
  const note=f.get('reference').trim();if(/<[a-z!/?]/i.test(note)){e.target.elements.reference.setCustomValidity('Use plain text only.');e.target.reportValidity();e.target.elements.reference.oninput=()=>e.target.elements.reference.setCustomValidity('');return}
  addQuotes([[f.get('material'),f.get('month')+'-01',+f.get('price')]],note);
 }}
}
async function refresh(kind,period='1y'){
 if(busy)return;
 if(!remote){notice=['','Offline copy. Restore an analysis from Data to load newer observations.'];render();return}
 busy=true;notice=null;
 const jobs=[];
 if(kind==='research')jobs.push({kind,query:S.query.trim()});
 else if(kind==='materials')jobs.push({kind});
 else{
  const symbols=kind==='allStocks'?Object.keys(funds):kind==='history'?S.stocks:uniq(companies().filter(c=>c.status!=='Private').map(c=>c.ticker));
  for(let i=0;i<symbols.length;i+=6)jobs.push({kind:'stocks',tickers:symbols.slice(i,i+6),period});
 }
 let count=0,errors=[],added=0,capCount=0,changed=0;
 for(let i=0;i<jobs.length;i++){
  const job=jobs[i],k=job.kind,expected=k==='materials'?Object.keys(seed.materials):job.tickers||[];
  notice=['','Checking '+(kind==='research'?'Crossref and news feeds':kind==='materials'?'monthly material feeds':'market data')+(jobs.length>1?' · batch '+(i+1)+' of '+jobs.length:'')+'…'];render();
  const received=new Set(),caps=new Set();
  try{
   const res=await remote(job);if(disposed)return;errors.push(...(res.errors||[]));
   for(const n of expected){
    const s=res[k]?.[n];
    if(!s)continue;
    if(!validSeries(s,k==='materials')){errors.push(n+' returned invalid observations.');continue}
    const latest=maxDate([last(extra[k][n]?.points)?.[0],last(seed[k][n]?.points)?.[0]]);
    if(latest&&last(s.points)[0]<latest&&kind!=='history'){errors.push(n+' returned an older quote.');continue}
    const existing=new Map([...(seed[k][n]?.points||[]),...(extra[k][n]?.points||[])]);
    const points=kind==='history'&&last(s.points)[0]<latest?s.points.filter(([d])=>!existing.has(d)):s.points;
    if(points.length){
     if(points.some(([d,v])=>existing.get(d)!==v))changed++;
     extra[k][n]=mergeSeries(extra[k][n],{source:s.source,url:s.url,points});
    }
    count++;received.add(n);
   }
   if(k==='stocks')for(const [ticker,c] of Object.entries(res.caps||{})){
    if(!expected.includes(ticker)||funds[ticker]?.status!=='Public'||!c||!Number.isFinite(c.cap)||c.cap<0.01||c.cap>1e17||!validSeries({...c,points:[[c.date,1]]},false)||c.date<(data.caps[ticker]?.date||''))continue;
    extra.caps[ticker]={source:c.source,url:c.url,ticker,date:c.date,cap:c.cap};capCount++;caps.add(ticker)
   }
   if(k==='research'&&res.research?.length){
    const result=res.research,seen=new Set(data.research.map(r=>r.title.trim().toLowerCase()));
    added=result.filter(r=>!seen.has(r.title.trim().toLowerCase())).length;
    extra.research=[...result,...extra.research.filter(old=>!result.some(r=>r.title===old.title))].slice(0,300);
    count+=result.length;S.search='';S.topic=result[0].topic;S.researchKind='All';
   }
   combine();save('.updates',extra)
  }catch{if(disposed)return;errors.push('Provider unavailable. Previously loaded values remain in place.')}
  if(k!=='research'){
   for(const n of expected){
    observe(k,n,received.has(n),'Previous kept');
    if(k==='stocks'&&funds[n]?.status==='Public')observe('caps',n,caps.has(n),'Previous kept');
   }
   save('.checks',checks);
   if(received.size<expected.length&&!errors.length)errors.push('Some series were unavailable. Previous values retained.');
  }
 }
 busy=false;
 if(kind==='history'&&count)S.sr='All';
 const summary=kind==='research'?count+' records returned · '+added+' new.':count+' price series checked · '+changed+' changed'+(kind!=='materials'?' · '+capCount+' caps received':'')+'.';
 notice=[errors.length||!count?'warn':'ok',summary+' '+uniq(errors).slice(0,3).join(' ')+(errors.length>3?' Other missing results kept their previous values.':'')];render();
}

function render(){
 observer?.disconnect();save('.view',S);plotData=null;
 root.style.setProperty('--size',resolution.includes(S.size)?parseInt(S.size)/100:1.1);
 const navPosition=$('.nav')?.scrollLeft||0,sc=$$('.scroll').map(e=>e.scrollLeft);
 root.innerHTML=`<header><div class="top wrap"><div class="brand">Battery Finance</div><nav class="nav">${tabNames.map(t=>`<button data-a="tab" data-v="${t}" ${S.tab===t?'aria-current="page"':''}>${t}</button>`).join('')}</nav><div class="tools"><a class="bf-return" href="/archive" aria-label="Back to the project archive">Archive</a>${scaleControl()}<button class="btn" aria-label="Refresh" data-a="refresh" ${busy?'disabled':''}>${icon('sync',14,busy?'spinning':'')}${busy?'Checking':'Refresh'}</button><button class="btn icon" data-a="exports" aria-label="Export data" title="Export data">${icon('down',15)}<span>CSV</span></button></div></div></header>
 <main class="wrap">${ephemeral?'<div class="note toast warn">Browser storage is unavailable or full. Export changes before closing.</div>':''}
 ${notice?`<div role="status" class="note toast between ${notice[0]}"><span>${esc(notice[1])}</span>${busy?'':`<button data-a="dismiss" aria-label="Dismiss">${icon('close')}</button>`}</div>`:''}
 ${({'Materials':materials,'Stocks':stocks,'Cost model':cost,'News':news,'Data':dataPage})[S.tab]()}</main><dialog></dialog>`;
 $('.nav').scrollLeft=navPosition;$$('.scroll').forEach((e,i)=>e.scrollLeft=sc[i]||0);
 if($('#plot')){observer=new ResizeObserver(draw);observer.observe($('#plot'));draw()}
 if($('#search'))$('#search').oninput=e=>{S.search=e.target.value;save('.view',S);$('#records').innerHTML=records()};
 if($('#query'))$('#query').oninput=e=>{S.query=e.target.value};
 if($('#searchForm'))$('#searchForm').onsubmit=e=>{e.preventDefault();if(S.query.trim())refresh('research')};
 if(!remote){
  $$('.top [data-a=refresh],[data-a=history],[data-a=allStocks],[data-a=refresh],.news-head form,.topics,.news-hint').forEach(el=>el.hidden=true);
  $('.top .tools').insertAdjacentHTML('afterbegin','<span class="fine">Offline</span>');
 }
 if(busy)$$('[data-a="refresh"],[data-a="history"],[data-a="allStocks"]').forEach(b=>b.disabled=true);
}
root.onclick=e=>{
 const b=e.target.closest('button[data-a]');if(!b)return;
 let {a,v}=b.dataset,k=active();
 if(a==='tab'){S.tab=v;hidden=[];if(!busy)notice=null;render();const nav=$('.nav'),current=$('[aria-current]');if(current.offsetLeft+current.offsetWidth>nav.clientWidth||nav.scrollLeft>current.offsetLeft-18)nav.scrollLeft=current.offsetLeft-nav.offsetLeft-10;return}
 if(a==='refresh'||a==='allStocks')return refresh(a==='refresh'?(S.tab==='News'?'research':k):a);
 if(a==='close')return $('dialog').close();
 if(a==='csv')return csv(v);
 if(a==='exports')return dialog('Export CSV',`<p class="sub">Downloads reflect current data and overrides.</p><div class="gap">${Object.entries(files).map(([k,[title,sub]])=>`<button class="choice" data-a="csv" data-v="${k}">${icon('down')}<span><b>${title}</b><span class="fine">${sub}</span></span></button>`).join('')}</div>`);
 if(a==='resetBOM')return selectBOM('',false);
 if(a==='moreBOM'){const panel=$('.bom-other');panel.hidden=!panel.hidden;const trigger=$('.bom-links [data-a=moreBOM]');trigger.setAttribute('aria-expanded',String(!panel.hidden));if(panel.hidden)trigger.focus({preventScroll:true});return}
 if(a==='inspectBOM'){
  inspectChem=v;
  for(const bar of $$('[data-a=inspectBOM]'))bar.setAttribute('aria-pressed',String(bar===b));
  $('#bom-detail').outerHTML=chemistryDetail(model(v));
  return;
 }
 if(a==='bomMode'){
  bomMode=v;
  $('#chemistry-bars').outerHTML=chemistryComparison();
  $('[data-a=bomMode][aria-pressed=true]').focus({preventScroll:true});
  return;
 }
 if(a==='openBOM'){S.cost=v;if(customKeys.includes(v)&&!model(v).used.length)S.all=true;inspectChem=v;S.tab='Cost model';hidden=[];if(!busy)notice=null;render();$('header').scrollIntoView();return}
 if(a==='saveSnapshot')return saveSnapshot();
 if(a==='restoreSnapshot')return restoreSnapshot();
 if(a==='latestPrices')S.asOf='';
 if(a==='exposure')S.shockMaterial=S.shockMaterial===v?'All inputs':v;
 if(a==='quote')return quote(v,b.closest('#bom-detail')?S.asOf:'');
 if(a==='import')return imports();
 if(a==='history')return dialog('Load closing prices',`<p class="sub">${esc(S.stocks.join(', '))} · History depends on listing dates and provider availability.</p><div class="flex gap">${['2y','5y','10y','max'].map(t=>btn(t==='max'?'Max':t.toUpperCase(),'extend','','',t)).join('')}</div>`);
 if(a==='extend')return refresh('history',v);
 if(a==='remove')return dialog('Remove this quote?',`<p class="sub">${esc(v.replace('|',' · '))}</p><div class="gap">${btn('Remove quote','delete','','primary',v)}</div>`);
 if(a==='delete'){const [n,d]=v.split('|');delete manual[n][d];if(quoteNotes[n])delete quoteNotes[n][d];save('.quoteNotes',quoteNotes);save('.manual',manual);combine();S.materials=S.materials.filter(x=>data.materials[x]);if(!S.materials.length)resetSeries('materials');hidden=[];notice=null}
 if(a==='resetModel')return dialog('Reset all recipes?',`<p class="sub">This clears quantity edits, user recipes and scenario overrides. Material quotes are preserved.</p><div class="gap">${btn('Reset assumptions','clearModel','','primary')}</div>`);
 if(a==='clearModel'){inspectChem='';S.cost=init.cost;comparison=[...defaultBOMs];save('.chemistries',comparison)}
 if(a==='clearModel')Object.assign(S,{...scenarioDefaults,prices:{},weights:{},samples:false,sell:95,mfg:25,delivery:4,all:false});
 if(a==='dismiss')notice=null;
 if(a==='all')S.all=!S.all;
 if(a==='sector'){S.sector=v;resetSeries('stocks');render();$('header').scrollIntoView();return}
 if(a==='topicQuery'){S.query=v;$('#query').value=v;$('#query').focus();return}
 if(a==='isolate')hidden=hidden.length===S[k].length-1&&!hidden.includes(v)?[]:S[k].filter(n=>n!==v);
 if(a==='unhide')hidden=[];
 if(a==='toggle'){if(hidden.includes(v))hidden=hidden.filter(n=>n!==v);else if(hidden.length<S[k].length-1)hidden.push(v);else hidden=[]}
 if(a==='resetSeries')resetSeries(k);
 if(['mr','sr','mm','sm','cost','researchKind'].includes(a))S[a]=v;
 if(a==='gotoCost'){
  const direct={'LFP':'LFP','NMC 811':'NMC811','NMC 622':'NMC622'}[v];
  if(direct)S.cost=direct;
  S.tab='Cost model';notice=direct?null:['','No dedicated '+v+' recipe. Showing the separate '+S.cost+' scenario.'];hidden=[];
 }
 render();
 if(['gotoCost','cost','extend'].includes(a))$('header').scrollIntoView();
};
// Keep editable nodes in place when a change is committed by Tab or by clicking the next cell.
function updateFigures(el){
 const box=document.createElement('div'),costTab=S.tab==='Cost model';
 box.innerHTML=costTab?cost():stocks();
 const frag=selector=>box.querySelector(selector);
 const patch=selector=>{const current=$(selector),next=frag(selector);if(current&&next)current.innerHTML=next.innerHTML};
 if(costTab){
  const before=$$('.ingredients tbody tr'),after=Array.from(box.querySelectorAll('.ingredients tbody tr'));
  if(before.length!==after.length){render();return}
  for(let i=0;i<before.length;i++){
   const row=before[i],replacement=after[i];
   for(const idx of [3,4])row.cells[idx].innerHTML=replacement.cells[idx].innerHTML;
   if(el.dataset.edit&&el.closest('tr')===row&&el.value===''){
    el.value=replacement.querySelector('[data-edit="'+el.dataset.edit+'"]').value;
   }
  }
  patch('.band');patch('.cost-message');patch('.scenario');patch('.compare tbody');
  patch('.compare .panel-title');
 }else{
  const dest=$$('.grid2 .panel'),src=box.querySelectorAll('.grid2 .panel');
  for(let i=0;i<dest.length;i++){
   for(const sel of ['b','svg'])dest[i].querySelector(sel).innerHTML=src[i].querySelector(sel).innerHTML;
   const old=dest[i].querySelector('.fine'),tip=src[i].querySelector('.fine');
   if(old)old.remove();if(tip)dest[i].append(tip);
  }
 }
 save('.view',S);if(ephemeral&&!$('.toast'))render();
}
root.onkeydown=e=>{
 if(e.key!=='Enter'||!e.target.matches('input[data-edit],input[data-number]'))return;
 e.preventDefault();e.target.blur();
};

root.onchange=e=>{
 const el=e.target,{k,pick,edit,n,number}=el.dataset;
 if(el.dataset.bom){const id=el.dataset.bom;if(!configured(id)){el.checked=false;return defineBOM(id)}return selectBOM(id,el.checked)}
 if(k){
  if(k==='asOf'&&(el.validity.badInput||!el.checkValidity()||(el.value&&(!/^(19|20)\d\d-(0[1-9]|1[0-2])$/.test(el.value)||el.value>now().slice(0,7))))){el.value=S.asOf;dialog('Check quote month','<p class="sub">Choose a valid month through today or clear for latest prices.</p>');return}
  S[k]=el.type==='checkbox'?el.checked:el.value;
  if(k==='sector'||k==='profile')resetSeries(active());
  if(k==='cost')inspectChem=S.cost;
 }else if(pick){
  let arr=S[active()];hidden=[];
  if(el.checked&&arr.length>=8||!el.checked&&arr.length===1){el.checked=!el.checked;dialog('Chart selection','<p class="sub">Choose between one and eight series. Change the other selections first.</p>');return}
  S[active()]=el.checked?[...arr,pick]:arr.filter(x=>x!==pick);
 }else if(edit||number){
  if(el.validity.badInput||!el.checkValidity()||(edit==='quantity'&&+el.value>0&&+el.value<1e-12)||(edit==='price'&&el.value!==''&&+el.value<1e-12)){dialog('Check the value','<p class="sub">Enter a value between '+esc(el.min)+' and '+esc(el.max)+'. Prices must be positive. Your last valid value was kept.</p>');$('dialog').onclose=render;return}
  if(number)S[number]=+el.value;
  else{const dest=edit==='price'?S.prices:(S.weights[S.cost]??={});if(el.value==='')delete dest[n];else dest[n]=+el.value}
  return updateFigures(el);
 }else return;
 render();
};
render();
return {destroy(){
 disposed=true;
 observer?.disconnect();
 root.onclick=root.onchange=root.onkeydown=null;
 root.replaceChildren();
}};
}

export { battery };
