"use strict";
/* ============================================================================
   New parts added in v2: app shell (side menu / bottom bar), long-list drawing,
   focus timer + study-hours log, spaced revision, test analysis, mistake notebook,
   doubts, weekly review, milestones. The planner logic itself stays in app.js.
   ============================================================================ */
Object.assign(V,{fs:'phy',fch:'',fm:'pomo',dbs:'phy',dbf:'open',misQ:'',misH:false,rw:null});
const fmtMin=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60;return h?(r?`${h}h ${r}m`:`${h}h`):`${r}m`};
const clock=ms=>{const s=Math.max(0,Math.round(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return(h?h+':'+pad(m):m)+':'+pad(s%60)};
const sw=(act,on,label)=>`<button class="sw" role="switch" data-act="${act}" aria-checked="${!!on}" aria-label="${label}"><i></i></button>`;
const ymOf=dn=>toIso(dn).slice(0,7);

/* ---------- results that stay valid until their data changes ----------
   Every save or sync names the parts it touched ('foc-2026-11', 'ch-phy', …). A kept result is reused until one of the parts it depends on changes,
   so long histories (thousands of sessions, mistakes, doubts) are sorted once, not on every tap. */
const DV={},KEEP={};
const bump=k=>{const p=String(k).split('-')[0];DV[p]=(DV[p]||0)+1};
function keep(name,deps,fn,extra){const sig=deps.map(d=>DV[d]||0).join('.')+'|'+(extra||'');const c=KEEP[name];if(c&&c.sig===sig)return c.v;const v=fn();KEEP[name]={sig,v};return v}
{const mark=store.mark.bind(store);store.mark=(...ks)=>{ks.forEach(bump);mark(...ks)};const apply=applyDoc;applyDoc=function(k,v,own){bump(k);return apply(k,v,own)}}

/* ---------- shell: side menu on wide screens, bottom bar on phones ---------- */
const NAV=[['today','Today','today'],['week','Week','week'],['month','Month','month'],['focus','Focus','focus'],['revise','Revise','repeat'],['tests','Tests','target'],
  ['dash','Insights','bars'],['mistakes','Mistakes','search'],['doubts','Doubts','doubt'],['syllabus','Syllabus','book'],['settings','Settings','gear']];
const NAVG=[['Plan',['today','week','month']],['Study',['focus','revise','tests']],['Review',['dash','mistakes','doubts']],['Setup',['syllabus','settings']]];
const SHELL={
  build(){const by=Object.fromEntries(NAV.map(n=>[n[0],n]));
    $('sidenav').innerHTML=NAVG.map(([g,ts])=>`<div class="ng"><span>${g}</span>${ts.map(t=>`<button data-act="go" data-tab="${t}">${icon(by[t][2])}<b>${by[t][1]}</b></button>`).join('')}</div>`).join('');
    $('tabbar').innerHTML=[['today','Today','today'],['week','Plan','week'],['focus','Focus','focus'],['tests','Tests','target']].map(([t,n,i])=>`<button data-act="go" data-tab="${t}"${t==='focus'?' class="fab"':''}>${icon(i)}<b>${n}</b></button>`).join('')+`<button data-act="more">${icon('more')}<b>More</b></button>`},
  sync(){const t=V.tab;document.querySelectorAll('#sidenav [data-tab]').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===t?'page':'false'));
    const mt=t==='month'?'week':t;let hit=false;document.querySelectorAll('#tabbar [data-tab]').forEach(b=>{const on=b.dataset.tab===mt;hit=hit||on;b.setAttribute('aria-current',on?'page':'false')});
    const mb=document.querySelector('#tabbar [data-act="more"]');if(mb)mb.setAttribute('aria-current',hit?'false':'page');
    const n=NAV.find(x=>x[0]===t);const tt=$('toptitle');if(tt)tt.textContent=n?n[1]:'';TM.paint()}};

/* ---------- long lists: only the rows on screen are drawn ----------
   Every row has the same height, so a list of 20,000 items costs the same as a list of 20. */
const VL={reg:{},n:0,raf:0,
  make(items,row,h,cls){const id='vl'+(++this.n);this.reg[id]={items,row,h};return`<div class="vl ${cls||''}" data-vl="${id}" style="height:${items.length*h}px;--rh:${h}px"><div class="vl-in"></div></div>`},
  mount(){const live={};document.querySelectorAll('[data-vl]').forEach(el=>{live[el.dataset.vl]=1;this.draw(el)});Object.keys(this.reg).forEach(k=>{if(!live[k])delete this.reg[k]})},
  draw(el){const r=this.reg[el.dataset.vl];if(!r)return;const top=el.getBoundingClientRect().top,vh=innerHeight,n=r.items.length;
    /* rows are drawn in blocks of 8, with spare rows above and below, so normal scrolling redraws only now and then */
    const a=clamp(Math.floor((-top-vh*.7)/r.h/8)*8,0,n),b=clamp(Math.ceil((-top+vh*1.7)/r.h/8)*8,0,n);if(el._a===a&&el._b===b)return;el._a=a;el._b=b;
    const inn=el.firstElementChild;inn.style.transform=`translateY(${a*r.h}px)`;inn.innerHTML=ICO(r.items.slice(a,b).map(r.row).join(''))},
  scroll(){if(this.raf)return;this.raf=requestAnimationFrame(()=>{this.raf=0;document.querySelectorAll('[data-vl]').forEach(el=>this.draw(el))})}};
addEventListener('scroll',()=>VL.scroll(),{passive:true});addEventListener('resize',()=>VL.scroll(),{passive:true});

/* ---------- number count-up when a screen opens ---------- */
const FXN={count(m){if(FX.reduced())return;m.querySelectorAll('.big.num,.hchip .num').forEach(el=>{const tn=el.firstChild;if(!tn||tn.nodeType!==3)return;const txt=tn.nodeValue.trim();if(!/^\d{1,6}$/.test(txt))return;const to=+txt;if(to<2)return;
    const t0=performance.now(),D=650;const step=now=>{if(!tn.isConnected)return;const k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,3);tn.nodeValue=String(Math.round(to*e));if(k<1)requestAnimationFrame(step)};tn.nodeValue='0';requestAnimationFrame(step)})}};

/* ---------- study-hours log ---------- */
function focAll(){return keep('fa',['foc'],()=>Object.values(S.foc).flat().filter(Boolean).sort((a,b)=>b.t-a.t))}
function focDays(){return keep('fd',['foc'],()=>{const v=new Map();focAll().forEach(x=>{let r=v.get(x.d);if(!r)v.set(x.d,r={tot:0,phy:0,chem:0,zoo:0,bot:0});r.tot+=x.m;r[x.s]=(r[x.s]||0)+x.m});return v})}
const NOFOC={tot:0,phy:0,chem:0,zoo:0,bot:0};
const focDay=dn=>focDays().get(dn)||NOFOC;
function focLog(min,s,ch,dn,t){const ym=ymOf(dn);(S.foc[ym]=S.foc[ym]||[]).push({id:uid(),d:dn,t:t||Date.now(),m:min,s,ch:ch||''});store.mark('foc-'+ym)}

/* ---------- focus timer ----------
   The timer stores its start time, not a ticking counter, so it stays correct if the screen sleeps or the app is reopened. */
const TM={key:'neet27-timer',st:null,iv:null,wl:null,
  cfg(){return Object.assign({f:25,b:5,l:15,n:4},S.settings.pomo||{})},
  round(){try{const o=JSON.parse(localStorage.getItem('neet27-round'));if(o&&o.d===today())return o.r}catch(e){}return 1},
  load(){try{this.st=JSON.parse(localStorage.getItem(this.key)||'null')}catch(e){this.st=null}if(this.st){this.loop();this.tick()}},
  keep(){try{this.st?localStorage.setItem(this.key,JSON.stringify(this.st)):localStorage.removeItem(this.key)}catch(e){}},
  elapsed(){const s=this.st;return s?s.acc+(s.seg?Date.now()-s.seg:0):0},
  left(){const s=this.st;return s&&s.dur?s.dur*60000-this.elapsed():0},
  study(){const s=this.st;return!!s&&(s.mode==='focus'||s.mode==='watch')},
  start(mode,o){o=o||{};const c=this.cfg();const dur=mode==='focus'?c.f:mode==='break'?c.b:mode==='long'?c.l:0;
    this.st={mode,dur,acc:0,seg:Date.now(),t0:Date.now(),s:o.s||V.fs,ch:o.ch||'',round:o.round||1,rem:Date.now()};this.keep();this.loop();this.wake(true);this.paint()},
  pause(){const s=this.st;if(!s)return;if(s.seg){s.acc+=Date.now()-s.seg;s.seg=0;this.wake(false)}else{s.seg=Date.now();s.rem=Date.now();this.wake(true)}this.keep();this.paint()},
  loop(){clearInterval(this.iv);this.iv=setInterval(()=>this.tick(),500)},
  tick(){const s=this.st;if(!s){clearInterval(this.iv);return}
    if(s.dur&&s.seg&&this.left()<=0){this.finish(true);return}
    const rm=+S.settings.remind||0;if(s.mode==='watch'&&s.seg&&rm>0&&Date.now()-s.rem>=rm*60000){s.rem=Date.now();this.keep();SND.play('breakend');toast(`☕ ${rm} minutes done. Take a short break.`);this.notify('Time for a short break',`${fmtMin(this.elapsed()/60000)} of focus so far.`)}
    this.paint()},
  finish(auto){const s=this.st;if(!s)return;const el=s.dur?Math.min(this.elapsed(),s.dur*60000):this.elapsed(),min=Math.round(el/60000),study=this.study();this.wake(false);
    if(study){if(min>=1)focLog(min,s.s,s.ch,today(),s.t0);
      if(auto){const c=this.cfg(),long=s.round%c.n===0;SND.play('alarm');toast(`⏲️ Focus done · ${fmtMin(min)} logged. ${long?'Long break':'Break'} started.`);this.notify('Focus session complete',`${fmtMin(min)} of ${SBY[s.s].n} logged. Break time.`);
        this.st=null;this.start(long?'long':'break',{s:s.s,ch:s.ch,round:s.round})}
      else{this.st=null;this.keep();toast(min>=1?`⏲️ ${fmtMin(min)} of ${SBY[s.s].n} logged`:'Less than 1 minute, so nothing was logged')}}
    else{this.st=null;this.keep();try{localStorage.setItem('neet27-round',JSON.stringify({d:today(),r:s.round+1}))}catch(e){}
      if(auto){SND.play('breakend');toast('☕ Break over. Ready for the next focus session.');this.notify('Break over','Start your next focus session.')}}
    if(!this.st){clearInterval(this.iv);ZEN.close()}else if(ZEN.on)ZEN.open();
    softRender();this.paint();FEAT.after('tm')},
  paint(){const s=this.st,chip=$('tmchip');if(chip){chip.hidden=!s;if(s)chip.className='tmchip '+(this.study()?'c-'+s.s:'brk')+(s.seg?'':' paused')}
    if(!s){if(document.title!=='NEET 2027 Planner')document.title='NEET 2027 Planner';return}
    const txt=s.dur?clock(this.left()):clock(this.elapsed());const frac=s.dur?clamp(this.elapsed()/(s.dur*60000),0,1):(this.elapsed()%3600000)/3600000;
    document.querySelectorAll('[data-tm="time"]').forEach(e=>{if(e.textContent!==txt)e.textContent=txt});
    document.querySelectorAll('[data-tm="ring"]').forEach(e=>e.style.strokeDashoffset=(+e.dataset.c*(1-frac)).toFixed(1));
    document.title=(s.seg?txt+' · ':'Paused · ')+(this.study()?'Focus':'Break')},
  async wake(on){try{if(on){if(S.settings.wake!==false&&'wakeLock' in navigator&&document.visibilityState==='visible'&&this.study())this.wl=await navigator.wakeLock.request('screen')}else if(this.wl){await this.wl.release();this.wl=null}}catch(e){}},
  async notify(title,body){if(!S.settings.notif||!('Notification' in window)||Notification.permission!=='granted')return;
    const o={body,tag:'neet-timer',renotify:true,icon:'icons/icon-192.png',badge:'icons/favicon-32.png',vibrate:[220,120,220]};
    try{const reg='serviceWorker' in navigator?await navigator.serviceWorker.getRegistration():null;if(reg)await reg.showNotification(title,o);else new Notification(title,o)}catch(e){}}};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&TM.st){TM.tick();if(TM.st&&TM.st.seg)TM.wake(true)}});
function tmFace(big){const s=TM.st;const R=big?128:84,C=2*Math.PI*R,W=2*R+26;const study=TM.study();const f=s.ch&&findCh(s.ch);
  const lab=s.mode==='focus'?`Focus · round ${s.round}`:s.mode==='watch'?'Stopwatch':s.mode==='long'?'Long break':'Break';
  return`<div class="tmface ${study?sc(s.s):'brk'} ${big?'big':''}"><svg viewBox="0 0 ${W} ${W}" aria-hidden="true"><circle class="tr" cx="${W/2}" cy="${W/2}" r="${R}"/><circle class="vl" data-tm="ring" data-c="${C.toFixed(1)}" cx="${W/2}" cy="${W/2}" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}"/></svg>
    <div class="tmin"><small>${lab}</small><b data-tm="time" class="num">0:00</b><span>${study?esc(SBY[s.s].n)+(f?' · '+esc(f.c.name):''):'Rest your eyes, drink water'}</span></div></div>`}
const tmBtns=()=>`<div class="tmbtns"><button class="btn" data-act="tmpause">${TM.st.seg?'⏸️ Pause':'▶️ Resume'}</button><button class="btn pri" data-act="tmstop">${TM.study()?'⏹️ Stop and save':'Skip break'}</button>`;
/* Focus mode: the timer alone on a dark screen. Nothing else to tap. */
const ZEN={get on(){return document.documentElement.classList.contains('zen-on')},
  open(){if(!TM.st)return;const z=$('zen');z.innerHTML=ICO(`<div class="zen-in">${tmFace(true)}${tmBtns()}</div>
    <div class="zendb"><input type="text" id="zendb" placeholder="A doubt came up? Park it here and keep going" maxlength="300" aria-label="Park a doubt"><button class="btn sm" data-act="dbzen">💭 Park</button></div>
    <button class="linkbtn" data-act="zenx">Leave focus mode (the timer keeps running)</button></div>`);z.hidden=false;document.documentElement.classList.add('zen-on');TM.paint()},
  close(){const z=$('zen');if(z){z.hidden=true;z.innerHTML=''}document.documentElement.classList.remove('zen-on')}};

function vFocus(){const s=TM.st,c=TM.cfg(),td=today();let h='';
  if(s)h+=`<div class="card tmcard">${tmFace()}${tmBtns()}<button class="btn ghost" data-act="zen">🧘 Focus mode</button></div></div>`;
  else{const cs=S.ch[V.fs]||[];
    h+=`<div class="card tmcard stack"><div class="sec-h" style="margin:0"><h2>⏲️ Start a focus session</h2><span class="sub">Focus ${c.f} min · break ${c.b} min · long break ${c.l} min after ${c.n} rounds</span></div>
      <div class="chips">${SUBJ.map(x=>`<button class="chip ${sc(x.k)}" data-act="fs" data-v="${x.k}" aria-pressed="${V.fs===x.k}">${x.e} ${x.n}</button>`).join('')}</div>
      <label class="f">Chapter (optional)<select data-chg="fch"><option value="">No chapter</option>${cs.map(x=>`<option value="${x.id}" ${V.fch===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>
      <div class="seg">${[['pomo',`⏲️ Pomodoro · ${c.f} min`],['watch','⏱️ Stopwatch']].map(([k,n])=>`<button data-act="fm" data-v="${k}" aria-pressed="${V.fm===k}">${n}</button>`).join('')}</div>
      <button class="btn pri full bigbtn" data-act="tmstart">▶️ Start focus</button>
      <div class="small muted">The timer keeps counting if you move to another screen. Change the minutes in Settings → Focus timer.</div></div>`}
  const d=focDay(td),goal=+S.settings.goalMin||0;
  h+=`<section class="sec"><div class="sec-h"><h2>🕒 Today</h2><span class="sub">${goal?`Goal ${fmtMin(goal)}`:'No daily goal set yet'}</span></div><div class="card row" style="gap:16px;flex-wrap:nowrap">${goal?ring(Math.min(100,pct(d.tot,goal)),'var(--acc)'):''}<div class="grow stack" style="gap:8px"><div class="big num">${fmtMin(d.tot)}</div>
    ${SUBJ.map(x=>`<div class="hb ${sc(x.k)}"><span class="hl">${x.e} ${x.n}</span><div class="ht"><i style="width:${pct(d[x.k]||0,Math.max(d.tot,1))}%"></i></div><b class="num">${fmtMin(d[x.k]||0)}</b></div>`).join('')}</div></div></section>`;
  /* last 7 days, stacked by subject */
  const days=[];for(let k=6;k>=0;k--)days.push(td-k);const mx=Math.max(60,Math.ceil(Math.max(...days.map(x=>focDay(x).tot))/60)*60);
  const W=innerWidth<600?360:640,H=190,pl=46,pr=8,pt=14,pb=30,bw=(W-pl-pr)/7;const y=v=>pt+(mx-v)*(H-pt-pb)/mx;
  let g=`<svg class="chart vbar" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Study time for the last 7 days">`;
  [0,mx/2,mx].forEach(v=>g+=`<line class="gl" x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}"/><text x="${pl-6}" y="${y(v)+4}" text-anchor="end">${fmtMin(v)}</text>`);
  let wkTot=0;days.forEach((dn,k)=>{const r=focDay(dn);wkTot+=r.tot;const bx=pl+k*bw+bw*.22,bwid=bw*.56;let base=y(0);const segs=SUBJ.filter(q=>r[q.k]>0);
    segs.forEach((q,j)=>{const hg=y(0)-y(r[q.k]),top=base-hg;g+=j===segs.length-1?`<path class="sg ${sc(q.k)}" d="${topBar(bx,top,bwid,hg,5)}"/>`:`<rect class="sg ${sc(q.k)}" x="${bx}" y="${top}" width="${bwid}" height="${hg}"/>`;base=top});
    g+=`<rect class="hit" x="${pl+k*bw}" y="${pt}" width="${bw}" height="${H-pt-pb}" data-tip="${esc(fShort(dn)+' · '+fmtMin(r.tot)+(r.tot?': '+SUBJ.filter(q=>r[q.k]).map(q=>q.n+' '+fmtMin(r[q.k])).join(', '):''))}"/><text x="${pl+k*bw+bw/2}" y="${H-10}" text-anchor="middle">${dn===td?'Today':fmt(dn,{weekday:'short'})}</text>`});
  h+=`<section class="sec"><div class="sec-h"><h2>📊 Last 7 days</h2><span class="sub">${fmtMin(wkTot)} in total</span></div><div class="card"><div class="vleg">${SUBJ.map(q=>`<span class="${sc(q.k)}"><i></i>${q.n}</span>`).join('')}</div>${g}</svg></div></section>`;
  /* 12-week heatmap of study time */
  const wk=12,end=td+((7-wd(td))%7),a=end-7*wk+1;let hmx=60;for(let i=0;i<wk*7;i++)hmx=Math.max(hmx,focDay(a+i).tot);let cells='',mons='';
  for(let w=0;w<wk;w++){const ws=a+w*7;const first=[0,1,2,3,4,5,6].some(i=>fmt(ws+i,{day:'numeric'})==='1');mons+=`<span>${w===0||first?fmt(ws+6,{month:'short'}):''}</span>`;
    for(let i=0;i<7;i++){const dn=ws+i,n=focDay(dn).tot;const lv=dn>td?'fut':n===0?0:Math.min(4,Math.ceil(4*n/hmx));cells+=`<i class="lv${lv}${dn===td?' now':''}" data-tip="${esc(fShort(dn)+' · '+(dn>td?'upcoming':fmtMin(n)+' studied'))}"></i>`}}
  h+=`<section class="sec"><div class="sec-h"><h2>🟪 Study heatmap</h2><span class="sub">12 weeks · brighter = more time</span></div><div class="card"><div class="heat" style="--wk:${wk}"><div class="hm">${mons}</div><div class="hd">${['Mon','','Wed','','Fri','','Sun'].map(x=>`<span>${x}</span>`).join('')}</div><div class="hg">${cells}</div></div>
    <div class="hleg"><span>Less</span><i class="lv0"></i><i class="lv1"></i><i class="lv2"></i><i class="lv3"></i><i class="lv4"></i><span>More</span></div></div></section>`;
  h+=`<section class="sec"><details class="card"><summary>➕ Add study time by hand</summary><div class="stack" style="margin-top:12px"><div class="fgrid"><label class="f">Subject<select id="flsub">${SUBJ.map(x=>`<option value="${x.k}" ${V.fs===x.k?'selected':''}>${x.n}</option>`).join('')}</select></label>
    <label class="f">Minutes<input type="number" id="flmin" min="1" max="600" inputmode="numeric" placeholder="e.g. 45"></label><label class="f">Date<input type="date" id="fldate" value="${toIso(td)}" max="${toIso(td)}"></label></div><div id="flerr" class="err" hidden></div><button class="btn pri" data-act="focadd">Add to log</button></div></details></section>`;
  const all=focAll();
  h+=`<section class="sec"><div class="sec-h"><h2>🗒️ Session log</h2><span class="sub">${all.length} session${all.length===1?'':'s'}</span></div>${all.length?VL.make(all,x=>{const f=x.ch&&findCh(x.ch);
    return`<div class="vrow ${sc(x.s)}"><span class="dot"></span><div class="grow"><b class="clamp1">${SBY[x.s]?SBY[x.s].n:''} · ${fmtMin(x.m)}</b><div class="small muted clamp1">${fShort(x.d)}${f?' · '+esc(f.c.name):''}</div></div><button class="x" data-act="focrm" data-id="${x.id}" data-m="${ymOf(x.d)}" aria-label="Delete session">✕</button></div>`},64):emptyBox('No sessions yet. Start the timer above, or add time by hand.')}</section>`;
  return h}

/* ---------- spaced revision ----------
   A chapter comes back for revision after growing gaps (Settings → Revision spacing). The count is the number of "Revised" ticks. */
function srGaps(){const a=(S.settings.sriv||[]).map(Number).filter(n=>n>=1&&n<=365);return a.length?a:[1,3,7,14,30,60]}
function srData(){return keep('sr',['ch','days','settings'],srBuild,today())}
function srBuild(){let v;const td=today(),iv=srGaps(),tdItems=new Set((dayRec(td)?.items||[]).filter(i=>i.k==='rev').map(i=>i.ch));
  v={over:[],today:[],soon:[],later:[],early:[],all:[]};
  SUBJ.forEach(s=>S.ch[s.k].forEach(c=>{const revs=c.revs||[];let st=0;for(const n in c.p||{}){const p=c.p[n];for(const k in p)if(p[k]>st)st=p[k]}if(c.sheet>st)st=c.sheet;if(c.done>st)st=c.done;
    if(!revs.length&&!st)return;const row={c,s:s.k,n:revs.length,last:revs.length?Math.max(...revs):0,on:tdItems.has(c.id),done:revs.includes(td)};
    if(!revs.length&&st<=EARLY){row.due=null;v.early.push(row);return}
    const base=row.last||st;row.gap=iv[Math.min(row.n,iv.length-1)];row.due=base+row.gap;v.all.push(row);
    (row.due<td?v.over:row.due===td?v.today:row.due<=td+7?v.soon:v.later).push(row)}));
  ['over','today','soon','later'].forEach(k=>v[k].sort((a,b)=>a.due-b.due));return v}
/* subject panels; long lists draw their first rows at once and the rest a moment later */
function srGroups(list,row){const g={};list.forEach(x=>(g[x.s]=g[x.s]||[]).push(x));return`<div class="sgrid">${SUBJ.filter(s=>g[s.k]).map(s=>`<div class="subj ${sc(s.k)}"><div class="subj-h"><span>${s.e}</span><h3>${s.n}</h3><span class="grow"></span><span class="pill">${plural(g[s.k].length,'chapter')}</span></div><div class="sublist">${MORE.list(g[s.k].map(x=>()=>row({x})),5)}</div></div>`).join('')}</div>`}
function vRevise(){const d=srData(),td=today(),gaps=srGaps();
  const row=({x})=>{const od=x.due!=null&&x.due<td;const lab=x.due==null?'<span class="pill warnp">Studied earlier, never revised</span>':od?`<span class="pill red">Overdue by ${plural(td-x.due,'day')}</span>`:x.due===td?'<span class="pill ink">Due today</span>':`<span class="pill">Due ${fDM(x.due)} · in ${plural(x.due-td,'day')}</span>`;
    return`<div class="lrow ${od?'backlog':''}"><div class="lmain"><b>${esc(x.c.name)}</b><div class="pills">${lab}<span class="pill">🔁 Revised ${x.n}×</span></div><div class="small muted">${x.last?'Last revised '+fDM(x.last):'Not revised yet'}${x.gap?` · gap now ${plural(x.gap,'day')}`:''}</div></div>
      <div class="lside">${x.done?'<span class="pill ok">✅ Revised today</span>':x.on?'<span class="pill planp">📌 On today’s list</span>':`<button class="btn sm" data-act="sradd" data-id="${x.c.id}">＋ Today</button>`}</div></div>`};
  const sect=(title,sub,list,empty)=>`<section class="sec"><div class="sec-h"><h2>${title}</h2><span class="sub">${sub}</span></div>${list.length?srGroups(list,row):empty?`<div class="muted small">${empty}</div>`:''}</section>`;
  const due=[...d.over,...d.today],todo=due.filter(x=>!x.on&&!x.done);
  let h=`<div class="grid2 kpis k3"><div class="card"><div class="small muted">🔴 Overdue</div><div class="big num" style="color:var(--red)">${d.over.length}</div></div><div class="card"><div class="small muted">📅 Due today</div><div class="big num">${d.today.length}</div></div><div class="card"><div class="small muted">🕒 Next 7 days</div><div class="big num">${d.soon.length}</div></div></div>
    <div class="card note" style="margin-top:12px">A chapter returns after ${gaps.join(', ')} days, one step each time you tick <b>Revised</b> on Today. These are suggestions for the evening revision; you still choose what goes on your day.${todo.length?`<div style="margin-top:10px"><button class="btn pri" data-act="sraddall">＋ Add all ${todo.length} due to today’s revision</button></div>`:''}</div>`;
  if(!d.all.length&&!d.early.length)return h+emptyBox('Nothing to revise yet. Chapters appear here once you study them.');
  h+=sect('🔴 Overdue',plural(d.over.length,'chapter'),d.over,'Nothing overdue.');
  h+=sect('📅 Due today',plural(d.today.length,'chapter'),d.today,'Nothing due today.');
  h+=sect('🕒 Coming in the next 7 days',plural(d.soon.length,'chapter'),d.soon,'Nothing in the next 7 days.');
  if(d.later.length)h+=sect('📆 Later',plural(d.later.length,'chapter'),d.later);
  if(d.early.length)h+=sect('⚠️ Studied before using the app, never revised','No date known, so pick these yourself',d.early);
  return h}

/* ---------- test analysis ---------- */
function vAnalysis(){return keep('ana',['mis','tests','ch'],anaBuild,innerWidth<600)}
function anaBuild(){const g=S.tests.filter(t=>t.given&&scorePct(t)!=null).sort((a,b)=>a.given-b.given),n=g.length;
  let h=`<section class="sec"><div class="sec-h"><h2>📊 Test analysis</h2><span class="sub">From the marks and mistakes you entered</span></div>`;
  if(!n)h+=emptyBox('No marks entered yet. After a test, tap “Mark as given” and enter your score. The analysis builds itself from there.');
  else{const ps=g.map(scorePct),avg=ps.reduce((a,b)=>a+b,0)/n,best=Math.max(...ps),last=ps[n-1],prev=n>1?ps[n-2]:null,dl=prev==null?null:Math.round((last-prev)*10)/10;
    h+=`<div class="grid2 kpis"><div class="card"><div class="small muted">🎯 Tests with marks</div><div class="big num">${n}</div></div><div class="card"><div class="small muted">📈 Average score</div><div class="big num">${avg.toFixed(1)}<span class="unit">%</span></div></div>
      <div class="card"><div class="small muted">🏆 Best score</div><div class="big num">${best}<span class="unit">%</span></div></div><div class="card"><div class="small muted">🕒 Last test</div><div class="big num">${last}<span class="unit">%</span></div><div class="small ${dl==null?'muted':dl>=0?'upt':'dnt'}">${dl==null?'first test':(dl>=0?'▲ ':'▼ ')+Math.abs(dl)+' points vs the test before'}</div></div></div>`;
    const sub=SUBJ.map(s=>{const v=g.map(t=>t.m[s.k]).filter(x=>x!=null);return{s,n:v.length,avg:v.length?v.reduce((a,b)=>a+b,0)/v.length:null,last:v.length?v[v.length-1]:null}});const smx=Math.max(1,...sub.map(x=>x.avg||0));
    h+=`</section><section class="sec"><div class="sec-h"><h2>🧭 Subject-wise marks</h2><span class="sub">Average of the subject marks you entered</span></div><div class="card hbars">${sub.some(x=>x.n)?sub.map(x=>`<div class="hb ${sc(x.s.k)}" data-tip="${esc(x.s.n+': '+(x.n?'average '+x.avg.toFixed(1)+' over '+plural(x.n,'test')+', last '+x.last:'no subject marks entered'))}"><span class="hl">${x.s.e} ${x.s.n}</span><div class="ht"><i style="width:${x.avg?pct(x.avg,smx):0}%"></i></div><b class="num">${x.avg==null?'–':x.avg.toFixed(1)}</b></div>`).join(''):'<div class="muted small">Enter subject-wise marks when you save a test to see this.</div>'}</div>`}
  h+=`</section>`;
  const all=allMis(),tm=all.filter(x=>x.src&&x.src.startsWith('Test:'));const rank=l=>{const m={};l.forEach(x=>{const k=x.s+'|'+x.ch;(m[k]=m[k]||{s:x.s,name:x.ch,n:0}).n++});return Object.values(m).sort((a,b)=>b.n-a.n)};
  const wk=rank(tm).slice(0,10),wmx=wk[0]?.n||1;
  h+=`<section class="sec"><div class="sec-h"><h2>⚠️ Weak chapters in tests</h2><span class="sub">Most mistakes logged from tests</span></div><div class="card stack">${wk.length?wk.map(x=>`<div class="${sc(x.s)}"><div class="row"><span class="dot"></span><span class="grow">${esc(x.name)}</span><b class="num">${x.n}</b></div><div class="bar" style="margin-top:5px"><i style="width:${pct(x.n,wmx)}%"></i></div></div>`).join(''):'<div class="muted small">No mistakes logged from a test yet. Open a test’s marks and tap “Log mistakes from this test”.</div>'}</div></section>`;
  /* repeated mistakes: same chapter and same topic logged twice or more; or one chapter with 3+ mistakes of one type */
  const rp={};all.forEach(x=>{const tp=(x.topic||'').trim().toLowerCase();if(!tp)return;const k=x.s+'|'+x.ch+'|'+tp;(rp[k]=rp[k]||{s:x.s,ch:x.ch,topic:x.topic,n:0,last:0}).n++;rp[k].last=Math.max(rp[k].last,x.d)});
  const reps=Object.values(rp).filter(x=>x.n>=2).sort((a,b)=>b.n-a.n||b.last-a.last).slice(0,12);
  const ty={};all.forEach(x=>{const k=x.s+'|'+x.ch+'|'+x.type;(ty[k]=ty[k]||{s:x.s,ch:x.ch,type:x.type,n:0}).n++});const tys=Object.values(ty).filter(x=>x.n>=3).sort((a,b)=>b.n-a.n).slice(0,8);
  h+=`<section class="sec"><div class="sec-h"><h2>🔁 Repeated mistakes</h2><span class="sub">The same thing going wrong again</span></div><div class="card stack">${reps.length||tys.length?reps.map(x=>`<div class="row ${sc(x.s)}" style="flex-wrap:nowrap"><span class="dot"></span><div class="grow"><b>${esc(x.topic)}</b><div class="small muted">${esc(x.ch)} · last ${fDM(x.last)}</div></div><span class="pill red">${x.n}×</span></div>`).join('')+tys.map(x=>{const t=MTYPES.find(m=>m.k===x.type)||MTYPES[0];return`<div class="row ${sc(x.s)}" style="flex-wrap:nowrap"><span class="dot"></span><div class="grow"><b>${esc(x.ch)}</b><div class="small muted">${t.e} ${t.n} keeps happening in this chapter</div></div><span class="pill warnp">${x.n}×</span></div>`}).join(''):'<div class="muted small">No repeats found. A repeat shows when the same topic is logged twice, or one chapter collects 3 mistakes of the same type.</div>'}</div></section>`;
  return h}

/* ---------- doubts ---------- */
function dbAll(){return keep('db',['dbt'],()=>Object.values(S.dbt).flat().filter(Boolean).sort((a,b)=>b.t-a.t))}
function dbSave(q,s){const td=today(),ym=ymOf(td);(S.dbt[ym]=S.dbt[ym]||[]).push({id:uid(),d:td,t:Date.now(),s,q,ok:0});store.mark('dbt-'+ym)}
function dbFind(d){return(S.dbt[d.m]||[]).find(x=>x.id===d.id)}
function vDoubts(){const all=dbAll(),open=all.filter(x=>!x.ok),done=all.filter(x=>x.ok),list=V.dbf==='done'?done:open;
  let h=`<div class="card stack"><div class="sec-h" style="margin:0"><h2>💭 Capture a doubt</h2><span class="sub">Write it, park it, ask later</span></div>
    <div class="chips">${SUBJ.map(x=>`<button class="chip ${sc(x.k)}" data-act="dbs" data-v="${x.k}" aria-pressed="${V.dbs===x.k}">${x.e} ${x.n}</button>`).join('')}</div>
    <textarea id="dbq" placeholder="Type the doubt exactly as it came to you" maxlength="500" aria-label="Doubt"></textarea><div id="dberr" class="err" hidden></div><button class="btn pri" data-act="dbadd">Save doubt</button></div>
    <div class="seg" style="margin-top:16px"><button data-act="dbf" data-v="open" aria-pressed="${V.dbf==='open'}">💭 Open <span class="cnt">${open.length}</span></button><button data-act="dbf" data-v="done" aria-pressed="${V.dbf==='done'}">✅ Resolved <span class="cnt">${done.length}</span></button></div><section class="sec" style="margin-top:12px">`;
  h+=list.length?VL.make(list,x=>`<div class="vrow ${sc(x.s)} ${x.ok?'fixed':''}"><span class="dot"></span><button class="grow vtxt" data-act="dbview" data-id="${x.id}" data-m="${ymOf(x.d)}"><b class="clamp2">${esc(x.q)}</b><span class="small muted">${SBY[x.s]?SBY[x.s].n:''} · ${fDM(x.d)}</span></button><button class="x ${x.ok?'ok':''}" data-act="dbtog" data-id="${x.id}" data-m="${ymOf(x.d)}" aria-label="${x.ok?'Reopen':'Mark resolved'}" title="${x.ok?'Reopen':'Mark resolved'}">✓</button><button class="x" data-act="dbrm" data-id="${x.id}" data-m="${ymOf(x.d)}" aria-label="Delete">✕</button></div>`,78)
    :emptyBox(V.dbf==='done'?'No resolved doubts yet.':'No open doubts. When one comes up while studying, park it here and keep going.');
  return h+`</section>`}
function mDoubt(){openM({title:'💭 Park a doubt',st:{s:V.dbs,q:''},body(){const st=this.st;return`<div class="stack"><div class="chips">${SUBJ.map(x=>`<button class="chip ${sc(x.k)}" data-act="dbqs" data-v="${x.k}" aria-pressed="${st.s===x.k}">${x.e} ${x.n}</button>`).join('')}</div>
  <textarea id="dbq2" placeholder="Type the doubt, then get back to work" maxlength="500" aria-label="Doubt">${esc(st.q)}</textarea><div id="dberr2" class="err" hidden></div><button class="btn pri full" data-act="dbqsave">Save doubt</button></div>`}})}

/* ---------- weekly review ---------- */
function vReview(){const td=today(),cur=monOf(td),ws=V.rw==null?cur:V.rw,we=ws+6,iso=toIso(ws);const m=actMap(ws,we);let lec=0,rev=0,tst=0,ticks=0,act=0,full=0,min=0;
  for(let d=ws;d<=we;d++){const r=m[d];if(r){lec+=Object.values(r.lec).reduce((a,b)=>a+b,0);rev+=r.rev;tst+=r.test;ticks+=r.n;if(r.n)act++}if(dayPct(d)===100)full++;min+=focDay(d).tot}
  const mis=allMis().filter(x=>x.d>=ws&&x.d<=we).length;const r=S.rvw[iso]||{};const T=(f,lab,ph)=>`<label class="f">${lab}<textarea data-chg="rvw" data-w="${iso}" data-f="${f}" placeholder="${ph}">${esc(r[f]||'')}</textarea></label>`;
  let h=`<div class="monthbar" style="margin-top:14px"><button class="iconbtn" data-act="rw" data-d="-1" aria-label="Previous week">‹</button><h1>${fDM(ws)} – ${fDM(we)}${ws===cur?' · this week':''}</h1><button class="iconbtn" data-act="rw" data-d="1" aria-label="Next week" ${ws>=cur?'disabled':''}>›</button></div>
    <div class="grid2 kpis k3" style="margin-top:12px"><div class="card"><div class="small muted">🎬 Lectures done</div><div class="big num">${lec}</div></div><div class="card"><div class="small muted">🔁 Revisions</div><div class="big num">${rev}</div></div><div class="card"><div class="small muted">🎯 Tests given</div><div class="big num">${tst}</div></div>
    <div class="card"><div class="small muted">🕒 Study time</div><div class="big num">${fmtMin(min)}</div></div><div class="card"><div class="small muted">✅ 100% days</div><div class="big num">${full}<span class="unit">/7</span></div></div><div class="card"><div class="small muted">🔍 Mistakes logged</div><div class="big num">${mis}</div></div></div>
    <section class="sec"><div class="sec-h"><h2>📝 Your review</h2><span class="sub">Three short answers, once a week</span></div><div class="card stack">${T('good','What went well?','e.g. Finished Genetics lectures on time')}${T('slip','What slipped, and why?','e.g. Skipped revision on two evenings')}${T('next','One change for next week','e.g. Start the evening revision by 8:30 sharp')}
    <button class="btn pri" data-act="savenow">💾 Save the review</button></div></section>`;
  const past=Object.keys(S.rvw).filter(k=>k!==iso&&Object.values(S.rvw[k]||{}).some(Boolean)).sort().reverse().slice(0,8);
  if(past.length)h+=`<section class="sec"><div class="sec-h"><h2>🗒️ Earlier reviews</h2></div><div class="stack">${past.map(k=>{const p=S.rvw[k],a=toDn(k);return`<div class="card stack" style="gap:6px"><b>${fDM(a)} – ${fDM(a+6)}</b>${p.good?`<div class="small"><span class="muted">Went well:</span> ${esc(p.good)}</div>`:''}${p.slip?`<div class="small"><span class="muted">Slipped:</span> ${esc(p.slip)}</div>`:''}${p.next?`<div class="small"><span class="muted">Change:</span> ${esc(p.next)}</div>`:''}</div>`}).join('')}</div></section>`;
  return h}

/* ---------- milestones ---------- */
const MS=[['st',[7,30,100],n=>`${n}-day streak`,'🔥'],['lec',[25,100,250,500],n=>`${n} lectures done`,'🎬'],['hr',[10,50,100,250,500],n=>`${n} study hours`,'🕒'],['chp',[5,20,50],n=>`${n} chapters complete`,'🏁'],['tst',[5,15,30],n=>`${n} tests given`,'🎯'],['rev',[25,100,250],n=>`${n} revisions`,'🔁']];
function msTotals(){return keep('ms',['ch','tests','foc','days','plans'],msBuild,today())}
function msBuild(){const v={st:streak(),lec:0,hr:0,chp:0,tst:0,rev:0};
  SUBJ.forEach(s=>S.ch[s.k].forEach(c=>{for(let n=1;n<=c.lec;n++)if(lecDone(c,s.k,n)>EARLY)v.lec++;if(c.done>EARLY)v.chp++;v.rev+=(c.revs||[]).length}));
  v.tst=S.tests.filter(t=>t.given).length;v.hr=Math.floor(focAll().reduce((a,x)=>a+x.m,0)/60);return v}
function msList(){const t=msTotals(),had=S.settings.ms||[];return MS.flatMap(([k,th,name,e])=>th.map(n=>({id:k+n,name:name(n),e,n,cur:t[k],got:t[k]>=n||had.includes(k+n)})))}

/* ---------- pieces the planner screens ask for ---------- */
const FEAT={gOn:false,t:0,
  goalRing(dn){const goal=+S.settings.goalMin||0,min=focDay(dn).tot;if(!goal)return`<div class="hring"><button class="ringset" data-act="go" data-tab="settings" aria-label="Set a daily study goal">${icon('plus')}</button><small>Set study goal</small></div>`;
    return`<div class="hring">${ring(Math.min(100,pct(min,goal)),'var(--acc2)','onb')}<small>${fmtMin(min)} / ${fmtMin(goal)}</small></div>`},
  todayExtra(dn){if(dn!==today())return'';const sr=srData(),due=[...sr.over,...sr.today].filter(x=>!x.done).length,s=TM.st,db=dbAll().filter(x=>!x.ok).length;
    return`<div class="quick"><button class="qk" data-act="go" data-tab="focus">⏲️<span><b>${s?'<span data-tm="time" class="num">0:00</span>':'Start focus'}</b><small>${s?(s.seg?(TM.study()?'Focus running':'Break running'):'Timer paused'):fmtMin(focDay(dn).tot)+' studied today'}</small></span></button>
      <button class="qk ${due?'warnq':''}" data-act="go" data-tab="revise">🔁<span><b>${due?plural(due,'chapter')+' due':'Revision on track'}</b><small>Spaced revision</small></span></button>
      <button class="qk" data-act="dbquick">💭<span><b>Park a doubt</b><small>${db?db+' open':'None open'}</small></span></button></div>`},
  overviewExtra(){const td=today(),ws=monOf(td);let wk=0;for(let i=0;i<7;i++)wk+=focDay(ws+i).tot;const tot=focAll().reduce((a,x)=>a+x.m,0),ml=msList(),got=ml.filter(x=>x.got).length;
    return`<section class="sec"><div class="grid2"><div class="card"><div class="small muted">🕒 Study time this week</div><div class="big num">${fmtMin(wk)}</div><div class="small muted">from the focus timer</div></div><div class="card"><div class="small muted">⏲️ Total study time</div><div class="big num">${Math.floor(tot/60)}<span class="unit">h</span></div><div class="small muted">${focAll().length} sessions</div></div></div></section>
      <section class="sec"><div class="sec-h"><h2>🏅 Milestones</h2><span class="sub">${got} of ${ml.length} reached</span></div><div class="card msgrid">${ml.map(x=>`<div class="ms ${x.got?'got':''}" data-tip="${esc(x.name+' · '+(x.got?'reached':x.cur+' so far'))}">${x.e}<b>${x.name}</b></div>`).join('')}</div></section>`},
  vReview,vAnalysis,
  misAll(f){const q=V.misQ.trim().toLowerCase();return keep('ma',['mis'],()=>allMis().filter(x=>(f==='all'||x.s===f)&&(!V.misH||!x.fx)&&(!q||(x.ch+' '+(x.topic||'')+' '+(x.note||'')).toLowerCase().includes(q))).sort((a,b)=>b.d-a.d),f+'|'+q+'|'+V.misH)},
  misTools(){return`<div class="row tools"><input type="search" class="grow" data-chg="misq" value="${esc(V.misQ)}" placeholder="Search chapter, topic or note" aria-label="Search mistakes"><button class="chip" data-act="mish" aria-pressed="${V.misH}">Hide fixed</button></div>`},
  misList(all){if(!all.length)return'';return VL.make(all,x=>{const t=MTYPES.find(m=>m.k===x.type)||MTYPES[0],mm=ymOf(x.d);
    return`<div class="vrow ${sc(x.s)} ${x.fx?'fixed':''}"><span class="dot"></span><div class="grow"><b class="clamp1">${esc(x.ch)}${x.topic?' · '+esc(x.topic):''}</b><div class="small muted clamp1">${t.e} ${t.n} · ${esc(x.src||'')} · ${fDM(x.d)}</div>${x.note?`<div class="small clamp1 mnote">💡 ${esc(x.note)}</div>`:''}</div>
      <button class="x ${x.fx?'ok':''}" data-act="misfix" data-id="${x.id}" data-m="${mm}" aria-label="${x.fx?'Mark as not fixed':'Mark as fixed'}" title="${x.fx?'Fixed. Tap to undo':'Mark as fixed'}">✓</button><button class="x" data-act="rmmis" data-id="${x.id}" data-m="${mm}" aria-label="Delete">✕</button></div>`},88)},
  soundHtml(){const st=S.settings,on=st.sound!==false,v=Math.round((st.vol??.7)*100);
    return`<section class="sec"><div class="sec-h"><h2>🔊 Sound</h2></div><div class="card stack"><div class="srow"><div class="grow"><b>Sounds</b><div class="small muted">Taps, ticks, celebrations and the timer alarm.</div></div>${sw('mutetog',on,'Sounds on')}</div>
      <label class="f">Volume <span class="num muted">${v}%</span><input type="range" min="5" max="100" step="5" value="${v}" data-chg="vol" ${on?'':'disabled'} aria-label="Volume"></label>
      <div class="row"><button class="btn sm" data-act="sndtest" ${on?'':'disabled'}>▶️ Play the sounds</button><button class="btn sm" data-act="sndalarm" ${on?'':'disabled'}>🔔 Play the timer alarm</button></div></div></section>`},
  settingsHtml(){const st=S.settings,p=TM.cfg(),np=('Notification' in window)?Notification.permission:'none';const num=(lab,f,v,a,b)=>`<label class="f">${lab}<input type="number" min="${a}" max="${b}" inputmode="numeric" data-chg="pomo" data-f="${f}" value="${v}"></label>`;
    return`<section class="sec"><div class="sec-h"><h2>🎯 Daily study goal</h2></div><div class="card stack"><label class="f">Minutes of focused study per day<input type="number" min="0" max="1200" step="5" inputmode="numeric" data-chg="goal" value="${st.goalMin||''}" placeholder="Not set"></label><div class="small muted">The second ring on Today fills from your focus-timer log. Leave empty for no goal.</div></div></section>
    <section class="sec"><div class="sec-h"><h2>⏲️ Focus timer</h2></div><div class="card stack"><div class="fgrid">${num('Focus minutes','f',p.f,1,180)}${num('Break minutes','b',p.b,1,60)}${num('Long break minutes','l',p.l,1,90)}${num('Rounds before a long break','n',p.n,1,12)}</div>
      <label class="f">Stopwatch: remind me to take a break every … minutes (0 = off)<input type="number" min="0" max="240" inputmode="numeric" data-chg="remind" value="${+st.remind||0}"></label>
      <div class="srow"><div class="grow"><b>Keep the screen on during focus</b><div class="small muted">Stops the phone from locking while the timer runs, so the alarm can ring.</div></div>${sw('wake',st.wake!==false,'Keep the screen on during focus')}</div>
      <div class="srow"><div class="grow"><b>Timer notifications</b><div class="small muted">${np==='none'?'This browser does not support notifications.':np==='denied'?'Blocked for this app. Allow notifications in the browser’s site settings, then switch this on.':'A notification when a focus session or a break ends.'}</div></div>${sw('notif',st.notif&&np==='granted','Timer notifications')}</div>
      <div class="note"><b>What works when</b><br>App open on screen: sound, vibration and notification all work.<br>App in the background: on a PC the alarm is on time or a few seconds late. On Android it can be late or silent.<br>Phone locked: Android pauses the app, so nothing rings until you unlock. Your study time is still counted correctly. Keeping the screen on avoids this.</div></div></section>
    <section class="sec"><div class="sec-h"><h2>🔁 Revision spacing</h2></div><div class="card stack"><label class="f">Days between revisions, in order<input type="text" inputmode="numeric" data-chg="sriv" value="${esc(srGaps().join(', '))}"></label><div class="small muted">After you study a chapter it comes back after the first gap; each Revised tick moves it to the next gap. The last gap repeats.</div></div></section>
    <section class="sec"><div class="sec-h"><h2>🔄 Start fresh, keep my lists</h2></div><div class="card backlog stack"><div class="lab">Clears ALL progress: lecture ticks, practice sheets, completed chapters, revisions, test marks, plans, day lists, mistakes, study log, doubts and reviews. Your chapters (with their lecture counts) and your tests stay. Export a backup first.</div>
      <label class="f">Type RESET to confirm<input type="text" id="rpin" autocomplete="off"></label><button class="btn danger" data-act="resetprog">Reset progress only</button></div></section>`},
  googleBtn(){return FEAT.gOn?`<button class="btn full" data-act="gsignin">👤 Continue with Google</button>`:`<div class="small muted">Google sign-in is not switched on in this app’s Supabase project yet, so email and password is the way in for now.</div>`},
  async gcheck(){try{FEAT.gOn=localStorage.getItem('neet27-g')==='1'}catch(e){}if(!CLOUD.on||!navigator.onLine)return;
    try{const r=await fetch(NEET_CFG.url+'/auth/v1/settings',{headers:{apikey:NEET_CFG.key}});const j=await r.json();FEAT.gOn=!!(j.external&&j.external.google);localStorage.setItem('neet27-g',FEAT.gOn?'1':'0')}catch(e){}},
  /* runs a moment after every tap: new milestones are celebrated once */
  after(){clearTimeout(this.t);this.t=setTimeout(()=>{if(store.mode==='pending')return;const had=S.settings.ms||[];const nw=msList().filter(x=>x.cur>=x.n&&!had.includes(x.id));if(!nw.length)return;
    S.settings.ms=[...had,...nw.map(x=>x.id)];store.mark('settings');FX.x=innerWidth/2;FX.y=innerHeight/3;FX.burst(2);toast(`🏅 Milestone reached: ${nw.map(x=>x.name).join(', ')}`,'milestone');if(V.tab==='dash')softRender()},500)}};

Object.assign(VIEWS,{focus:vFocus,revise:vRevise,doubts:vDoubts});
Object.assign(DEFSND,{more:'open',fs:'tap',fm:'tap',zen:'open',zenx:'close',tmpause:'tap',dbs:'tap',dbf:'nav',dbqs:'tap',dbview:'open',dbquick:'open',mish:'tap',rw:'nav',look:'tap',sradd:'add',sraddall:'add',focrm:'remove',dbrm:'remove'});
Object.assign(A,{
  more:()=>openM({title:'More',body(){return`<div class="moregrid">${['revise','dash','mistakes','doubts','month','syllabus','settings'].map(t=>{const n=NAV.find(x=>x[0]===t);return`<button data-act="go" data-tab="${t}">${icon(n[2])}<b>${n[1]}</b></button>`}).join('')}</div>`}}),
  look:d=>{S.settings.look=d.v;applyTheme();store.mark('settings');render()},
  mutetog:()=>{S.settings.sound=S.settings.sound===false;store.mark('settings');render();if(S.settings.sound)SND.play('on')},
  sndtest:()=>{const ks=['tap','on','off','lecture','chapter','test','milestone'];SND.demo=true;ks.forEach((k,i)=>setTimeout(()=>SND.play(k),i*900));setTimeout(()=>SND.demo=false,ks.length*900);SND.played=true},
  sndalarm:()=>{SND.demo=true;SND.play('alarm');setTimeout(()=>SND.demo=false,3500)},
  wake:()=>{S.settings.wake=S.settings.wake===false;store.mark('settings');render()},
  notif:async()=>{if(!('Notification' in window)){toast('This browser does not support notifications','err');return}
    if(S.settings.notif&&Notification.permission==='granted'){S.settings.notif=false}else{const p=await Notification.requestPermission();if(p!=='granted'){toast('Notifications are blocked for this app. Allow them in the browser’s site settings.','err');render();return}S.settings.notif=true;TM.notify('Notifications are on','You will see this when a focus session or break ends.')}
    store.mark('settings');render()},
  fs:d=>{V.fs=d.v;V.fch='';render()}, fm:d=>{V.fm=d.v;render()},
  tmstart:()=>{TM.start(V.fm==='watch'?'watch':'focus',{s:V.fs,ch:V.fch,round:TM.round()});render();SND.play('open')},
  tmpause:()=>{TM.pause();if(ZEN.on)ZEN.open();else render()},
  tmstop:()=>TM.finish(false),
  zen:()=>ZEN.open(), zenx:()=>{ZEN.close();render()},
  focadd:()=>{const e=$('flerr'),min=parseInt($('flmin').value,10),dd=$('fldate').value;if(!(min>=1&&min<=600)){e.textContent='Enter the minutes (1 to 600).';e.hidden=false;return}if(!dd||toDn(dd)>today()){e.textContent='Choose today or an earlier date.';e.hidden=false;return}
    focLog(min,$('flsub').value,'',toDn(dd),Date.UTC(...dd.split('-').map((x,i)=>i===1?+x-1:+x),12));render();toast(`${fmtMin(min)} added to the study log`,'add')},
  focrm:d=>{const a=S.foc[d.m];if(!a)return;S.foc[d.m]=a.filter(x=>x.id!==d.id);store.mark('foc-'+d.m);render()},
  sradd:d=>{const r=dayRec(today(),true);if(!r.items.some(x=>x.k==='rev'&&x.ch===d.id))r.items.push({k:'rev',ch:d.id});store.mark(dayKey(today()));render();toast('Added to today’s revision. Tick it on Today when done.')},
  sraddall:()=>{const sr=srData(),r=dayRec(today(),true);let k=0;[...sr.over,...sr.today].forEach(x=>{if(!x.done&&!r.items.some(i=>i.k==='rev'&&i.ch===x.c.id)){r.items.push({k:'rev',ch:x.c.id});k++}});store.mark(dayKey(today()));render();toast(`${plural(k,'chapter')} added to today’s revision`)},
  dbs:d=>{const q=$('dbq')?.value||'';V.dbs=d.v;render();if($('dbq'))$('dbq').value=q}, dbf:d=>{V.dbf=d.v;render()},
  dbadd:()=>{const q=($('dbq').value||'').trim(),e=$('dberr');if(!q){e.textContent='Type the doubt first.';e.hidden=false;return}dbSave(q,V.dbs);V.dbf='open';render();toast('Doubt parked 💭','add')},
  dbtog:d=>{const x=dbFind(d);if(!x)return;x.ok=x.ok?0:today();store.mark('dbt-'+d.m);render();SND.play(x.ok?'on':'off')},
  dbrm:d=>{const a=S.dbt[d.m];if(!a)return;S.dbt[d.m]=a.filter(x=>x.id!==d.id);store.mark('dbt-'+d.m);if(M)closeM();else render()},
  dbview:d=>{const x=dbFind(d);if(!x)return;openM({title:'💭 Doubt',body(){return`<div class="stack ${sc(x.s)}"><div class="small muted">${SBY[x.s]?SBY[x.s].n:''} · ${fLong(x.d)}${x.ok?' · resolved '+fDM(x.ok):''}</div><div class="dbfull">${esc(x.q)}</div><button class="btn pri full" data-act="dbtog2" data-id="${x.id}" data-m="${d.m}">${x.ok?'Reopen':'✅ Mark resolved'}</button><button class="btn danger full" data-act="dbrm" data-id="${x.id}" data-m="${d.m}">Delete</button></div>`}})},
  dbtog2:d=>{const x=dbFind(d);if(!x)return;x.ok=x.ok?0:today();store.mark('dbt-'+d.m);closeM();SND.play(x.ok?'on':'off')},
  dbquick:()=>mDoubt(),
  dbqs:d=>{M.st.q=$('dbq2')?.value||'';M.st.s=d.v;renderM()},
  dbqsave:()=>{const q=($('dbq2').value||'').trim(),e=$('dberr2');if(!q){e.textContent='Type the doubt first.';e.hidden=false;return}V.dbs=M.st.s;dbSave(q,M.st.s);closeM();toast('Doubt parked 💭','add')},
  dbzen:()=>{const el=$('zendb'),q=(el.value||'').trim();if(!q)return;dbSave(q,TM.st?TM.st.s:V.dbs);el.value='';toast('Doubt parked 💭 Back to focus.','add')},
  misfix:d=>{const x=(S.mis[d.m]||[]).find(y=>y.id===d.id);if(!x)return;x.fx=x.fx?0:today();store.mark('mis-'+d.m);render();SND.play(x.fx?'on':'off')},
  mish:()=>{V.misH=!V.misH;render()},
  rw:d=>{const cur=monOf(today());V.rw=Math.min(cur,(V.rw==null?cur:V.rw)+7*+d.d);ENTER=+d.d>0?'l':'r';render()},
  gsignin:()=>{location.href=NEET_CFG.url+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(location.origin+location.pathname)},
  resetprog:()=>{if(($('rpin').value||'').trim()!=='RESET'){toast('Type RESET first','err');return}
    SUBJ.forEach(s=>S.ch[s.k].forEach(c=>{c.p={};c.sheet=0;c.done=0;c.revs=[]}));S.tests.forEach(t=>{t.given=0;t.m=null});S.plans={};MDOCS.forEach(p=>S[p]={});S.rvw={};S.settings.ms=[];
    store.markAll();V.day=today();render();toast('Progress cleared. Your chapters and tests are kept.','save')},
});
Object.assign(C,{
  vol:el=>{S.settings.vol=clamp(+el.value/100,.05,1);store.mark('settings');render();SND.play('on')},
  goal:el=>{S.settings.goalMin=clamp(parseInt(el.value,10)||0,0,1200);store.mark('settings')},
  pomo:el=>{const lim={f:[1,180],b:[1,60],l:[1,90],n:[1,12]}[el.dataset.f];const p=TM.cfg();p[el.dataset.f]=clamp(parseInt(el.value,10)||lim[0],lim[0],lim[1]);S.settings.pomo=p;store.mark('settings')},
  remind:el=>{S.settings.remind=clamp(parseInt(el.value,10)||0,0,240);store.mark('settings')},
  sriv:el=>{const a=el.value.split(/[^0-9]+/).map(Number).filter(n=>n>=1&&n<=365);if(!a.length){toast('Enter day gaps like 1, 3, 7, 14','err');softRender();return}S.settings.sriv=a.slice(0,12);store.mark('settings');toast('Revision spacing saved')},
  fch:el=>{V.fch=el.value},
  misq:el=>{V.misQ=el.value;render()},
  rvw:el=>{const w=el.dataset.w;(S.rvw[w]=S.rvw[w]||{})[el.dataset.f]=el.value.trim();store.mark('rvw')},
});

/* ---------- start ---------- */
(async function start(){SHELL.build();
  let oauth=null;if(/access_token=/.test(location.hash)){oauth=Object.fromEntries(new URLSearchParams(location.hash.slice(1)));history.replaceState(null,'',location.pathname)}
  await boot();TM.load();SHELL.sync();FEAT.gcheck().then(()=>{if(V.tab==='settings')softRender()});
  if(oauth&&oauth.access_token){/* returning from Google sign-in */
    try{CLOUD.sess={at:oauth.access_token,rt:oauth.refresh_token,exp:Date.now()+50*60000,email:'',uid:''};const u=await CLOUD.call('/auth/v1/user');
      await CLOUD.keep({access_token:oauth.access_token,refresh_token:oauth.refresh_token,expires_in:+oauth.expires_in||3600,user:u});await store.connect();toast('Signed in with Google. Synced ☁️','save')}
    catch(e){console.error(e);CLOUD.sess=null;toast('Google sign-in did not finish. Please try again.','err')}}
})();
