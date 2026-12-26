// Connects the page to the phone: the same names the page already uses, backed by Android.
{
// ---- a second copy of your progress, kept by the phone itself. Whichever is newer wins.
{const N=window.Native,L=localStorage,P=Storage.prototype,set=P.setItem,del=P.removeItem,mine=k=>String(k).startsWith('otra');let t=0;
try{const k=JSON.parse(N.kept()||'null');if(k&&k.at>Number(L.getItem('otra-at')||0)){for(const x of Object.keys(L))if(mine(x)&&!(x in k.d)&&!/^otra-(day|dayat|bad)$/.test(x))del.call(L,x);for(const x in k.d)set.call(L,x,k.d[x]);set.call(L,'otra-at',String(k.at))}
  // Progress that can't be read is never thrown away or written over: the phone's copy steps in, then yesterday's. What was there is kept as otra-bad.
  const obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),read=s=>{try{const o=JSON.parse(s);return obj(o)&&obj(o.prog)?o:null}catch{return null}},was=L.getItem('otra');let o=read(was);
  if(was&&!o){set.call(L,'otra-bad',was);const from=[k?.d?.otra,L.getItem('otra-day')].find(read);del.call(L,'otra-ses');if(from){set.call(L,'otra',from);o=read(from)}else del.call(L,'otra')}
  if(o){const now=Date.now(),d=new Date(now).toDateString(),before=JSON.stringify(o),p=o.prog;
    // one odd value can't take the app down with it: each part has to be the kind of thing it should be
    for(const x of ['done','days','sk','wm','off','mem','rd','hw','taught'])if(x in p&&!obj(p[x]))delete p[x];for(const x of ['mine','missed','right'])if(x in p&&!Array.isArray(p[x]))delete p[x];
    if('ab' in p&&!(obj(p.ab)&&isFinite(p.ab.say)&&isFinite(p.ab.ear)&&p.ab.say!==null&&p.ab.ear!==null))delete p.ab;for(const x of ['lv','rounds'])if(x in p&&typeof p[x]!=='number')delete p[x];
    if(!obj(o.about))o.about={};if('into' in o.about&&!(Array.isArray(o.about.into)&&o.about.into.length))delete o.about.into;for(const x of ['name','from','work','likes'])if(x in o.about&&typeof o.about[x]!=='string')delete o.about[x];
    // and nothing was practiced in the future: a clock that was wrong for a day would stop the reviews for as long
    for(const w in p.wm||{}){const m=p.wm[w];if(!Array.isArray(m)||!(m[0]>0)||typeof m[1]!=='number')delete p.wm[w];else if(m[1]>now)m[1]=now}
    if(!obj(o.phr))o.phr={};for(const x in o.phr){const q=o.phr[x];if(!obj(q)||typeof q.es!=='string'||!q.es||typeof q.en!=='string')delete o.phr[x];else{if(!(q.h>0))q.h=.6;if(!(q.last<=now))q.last=now}}
    const after=JSON.stringify(o);if(after!==before)set.call(L,'otra',after);
    // a copy from the start of each day, to go back to
    if(L.getItem('otra-dayat')!==d){set.call(L,'otra-day',after);set.call(L,'otra-dayat',d)}}
}catch(e){console.warn('progress',e)}
const keep=()=>{clearTimeout(t);t=0;const d={},at=Date.now();for(const x of Object.keys(L))if(mine(x)&&!/^otra-(at|day|dayat|bad)$/.test(x))d[x]=L.getItem(x);if(!d.otra)return;set.call(L,'otra-at',String(at));N.keep(JSON.stringify({at,d}))};
const soon=()=>{t||=setTimeout(keep,120)};
P.setItem=function(k,v){set.call(this,k,v);if(this===L&&mine(k))soon()};P.removeItem=function(k){del.call(this,k);if(this===L&&mine(k))soon()};
window.__keepNow=()=>{if(t)keep()};if(L.getItem('otra')&&!N.kept())keep()}
// ---- one app again: what was done in the separate Otra test app is added to what is here. Nothing is lost from either.
try{const N=window.Native,L=localStorage,o=JSON.parse(N.other?.()||'null');if(o?.d?.otra&&o.at>Number(L.getItem('otra-joined')||0)){
  const mine=JSON.parse(L.getItem('otra')||'{}'),his=JSON.parse(o.d.otra),last=x=>Object.keys(x.prog?.days||{}).sort().at(-1)||'',n=x=>Object.keys(x.prog?.done||{}).length;
  // the one used last, or further along, decides where the two disagree
  const newer=last(his)!==last(mine)?last(his)>last(mine):n(his)>=n(mine),hi=newer?his:mine,lo=newer?mine:his,p=hi.prog||{},q=lo.prog||{};
  const both=(a={},b={},f=(x,y)=>y)=>{const r={...a};for(const k in b)r[k]=k in r?f(r[k],b[k]):b[k];return r},list=(a=[],b=[],k='t')=>{const s=new Set();return[...a,...b].filter(x=>{const y=x?.[k]??JSON.stringify(x);return!s.has(y)&&s.add(y)})};
  const later=(x,y)=>(y?.[1]||0)>=(x?.[1]||0)?y:x,prog={...q,...p,done:both(q.done,p.done),days:both(q.days,p.days),wm:both(q.wm,p.wm,later),off:both(q.off,p.off),hw:both(q.hw,p.hw),taught:both(q.taught,p.taught),rd:both(q.rd,p.rd,(x,y)=>(y?.n||0)>=(x?.n||0)?y:x),
    mem:both(q.mem,p.mem,(x,y)=>({...x,...y,n:Math.max(x.n||0,y.n||0),f:list(x.f,y.f)})),mine:list(q.mine,p.mine,'id'),missed:list(q.missed,p.missed),rounds:Math.max(p.rounds||0,q.rounds||0)};
  const about={...lo.about};for(const k in hi.about||{})if(hi.about[k])about[k]=hi.about[k];
  if(L.getItem('otra')&&!L.getItem('otra-before'))L.setItem('otra-before',L.getItem('otra'));
  L.setItem('otra',JSON.stringify({prog,about,phr:both(lo.phr,hi.phr,(x,y)=>(y?.last||0)>=(x?.last||0)?y:x)}));
  if(newer&&o.d['otra-ses'])L.setItem('otra-ses',o.d['otra-ses']);
  for(const k in o.d)if(!/^otra(-(at|ver|updno|joined|before|ses))?$/.test(k)&&L.getItem(k)===null)L.setItem(k,o.d[k]);
  L.setItem('otra-joined',String(o.at))}}catch(e){console.warn('join',e)}
const N=window.Native,H={s:[],p:[],f:[]},fire=(k,v)=>H[k].forEach(h=>h(v));let seq=0;
// ---- mic. One listen = one thing said. A call re-opens it on your turn, so it never hears the character.
let hints='[]',on=0,live=0,kept=0,paused=0,part='',go=null,timer=0;
// After a pause many phones start their running transcript again from nothing. Notice that, and keep what came before.
let head='',cur='',at=0,deaf=0,lastWord=0,tryN=0,heard=0;
// figures and words are the same thing said once: "cuatro" may come back as "4" (__norm is the page's norm)
const W=t=>window.__norm?window.__norm(t):String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(Boolean),
 glue=(a,b)=>(a+' '+b).replace(/\s+/g,' ').trim(),alike=(a='',b='')=>a===b||(a.length>2&&a.slice(0,3)===b.slice(0,3)),
 holds=(b,a)=>a.length?a.filter(w=>b.some(x=>alike(w,x))).length/a.length:1;
const fresh=()=>{head='';cur='';at=0};
function running(t){const a=W(cur),b=W(t),gap=Date.now()-at,same=alike(a[0],b[0]);
  if(a.length&&holds(b,a)<.6&&((!same&&(gap>600||b.length<=a.length/2))||(same&&gap>600&&b.length<a.length)))head=glue(head,cur);
  cur=t;at=lastWord=Date.now();return glue(head,cur)}
function settled(t,alts){const h=W(head),a=W(cur),b=W(t);let whole=t,pre='';if(t)lastWord=Date.now();
  if(!t)whole=glue(head,cur);
  else if(h.length){if(holds(b,h)<.6)pre=head}
  else if(a.length>1&&b.length<a.length*.6){if(holds(a,b)>=.99)whole=cur;else pre=cur}
  if(pre)whole=glue(pre,t);fresh();return[whole,(alts||[]).map(x=>pre&&holds(W(x),W(pre))<.6?glue(pre,x):x)]}
const idle=reason=>{on=0;live=0;clearTimeout(timer);if(!window.__keep)N.awake(false);fire('s',{state:'idle',reason})};
const reopen=ms=>{clearTimeout(timer);timer=setTimeout(()=>{if(on&&live&&!paused)N.listen(hints)},ms)};
const dictation={
  start(o={}){on=1;tryN=0;kept=0;live=o.live?1:0;paused=0;part='';fresh();deaf=0;hints=JSON.stringify((o.hints||[]).filter(Boolean));N.want?.(o.want||'');N.awake(true);if(live)window.__jot?.('mic',N.mic?.()||'old');fire('s',{state:'starting'});N.listen(hints);
    return new Promise((ok,no)=>{go={ok,no}})},
  async stop(){N.stopListen();if(on)idle('stopped')},
  more(){if(on&&!live){kept=1;part='';fresh();N.listen(hints)}},
  hint(l){hints=JSON.stringify((l||[]).filter(Boolean).slice(0,40))},
  // forget everything said so far and listen from the top
  again(){if(!on)return;kept=0;part='';fresh();deaf=1;clearTimeout(timer);N.stopListen();fire('s',{state:'starting'});N.listen(hints)},
  // true if the phone will send its finished version shortly
  finish(){if(on&&!paused&&part&&N.finishListen){N.finishListen();return true}return false},
  pause(){paused=1;part='';fresh();clearTimeout(timer);N.stopListen()},
  resume(){paused=0;part='';fresh();heard=0;if(on)N.listen(hints)},
  onState:h=>H.s.push(h),onPartial:h=>H.p.push(h),onFinal:h=>H.f.push(h)};
// ---- voice
const say={};
Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>N.hasVoice()?[{lang:'es-MX'},{lang:'en-US'}]:[],cancel(){for(const k in say)delete say[k];N.hush()},speak(u){const id='u'+(++seq);say[id]=u;N.speakAs(id,u.text,u.rate||1,u.who||'',!!u.male,u.lang||'')}}});
window.SpeechSynthesisUtterance=function(t){this.text=t;this.rate=1};
window.__ev=e=>{
  if(e.type==='ear-ready'){deaf=0;setTimeout(()=>{if(on)tryN=0},4000);go?.ok();go=null;if(on)fire('s',{state:'listening'})}
  else if(e.type==='partial'){if(on&&!paused&&!deaf){part=running(e.text);fire('p',{text:part})}}
  else if(e.type==='talking'){heard=1;if(on&&!paused&&!deaf)window.__talking?.()}
  else if(e.type==='final'){if(!on||paused||deaf)return;if(!e.text&&live&&!cur&&!head)return window.__ev({type:'ear-error',code:7});heard=0;const[t,al]=settled(e.text||'',e.alts);part='';if(t&&(e.second||e.peak!=null))window.__jot?.((e.second?'the second ear got it':'mic got it')+(e.peak!=null?' (loudness '+e.peak+')':''),t);fire('p',{text:''});if(t)fire('f',{text:' '+t,alts:al.filter(x=>x&&x!==t)});if(live)reopen(80);else if(!t&&!kept)idle('silence')}
  else if(e.type==='ear-error'){const c=e.code;if(e.voice)heard=1;if(!paused){window.__jot?.(c===6||c===7?(heard?'mic heard a voice but no words'+(e.peak!=null?' (loudness '+e.peak+(e.second?', second ear':'')+(e.ms?', '+(e.ms/1000).toFixed(1)+' s':'')+')':''):'mic heard nothing'+(e.peak!=null?' (loudness '+e.peak+')':'')):'mic error '+c);if(live&&heard&&!deaf&&(c===6||c===7))window.__missed?.();if(live&&(c===6||c===7))window.__nothing?.()}heard=0;if(deaf){deaf=0;if(on)setTimeout(()=>{if(on&&!paused)N.listen(hints)},200);return} // it failed before it even opened: try again, don't go silent
    if(kept&&on&&!live){if(window.__quiet?.(Date.now()-lastWord))setTimeout(()=>{if(on&&kept&&!deaf)N.listen(hints)},120);return} // still inside their pause: keep the mic open
    if((c===6||c===7)&&live&&on){go?.ok();go=null;return paused?0:reopen(20)}
    // a blip, not the end of the call: try again a few times before saying so
    if(live&&on&&c!==9&&c!==-1&&tryN<4){tryN++;go?.ok();go=null;return paused?0:reopen(300*tryN*tryN)}
    tryN=0;const r=c===9?'not_granted':c===6||c===7?'silence':c===1||c===2||c===4?'offline':c===-1?'no_ears':'failed';
    const g=go;go=null;if(on)idle(r);g?.no({code:r})}
  else if(e.type==='level'){const m=document.getElementById('mic')||document.querySelector('.call.hear .pic');if(m)m.style.boxShadow=`0 0 0 ${Math.max(0,Math.min(26,(e.db+2)*2.4))}px #19b3a855`}
  else if(e.type==='second')window.__jot?.('no second ear on this phone, error '+e.code);
  else if(e.type==='update')window.__upd?.();
  else if(e.type==='live')window.__liveUp?.();
  else if(e.type==='file')window.__file?.(e);
  else if(e.type==='nudge')window.__nudged?.();
  else if(e.type==='away'){window.__keepNow?.();if(on)idle('hidden');window.__away?.()}
  else if(e.type==='said'){const u=say[e.id];delete say[e.id];u?.onend?.()}};
// ---- the page didn't come up: say so, and give a way back in. Never just an empty screen
setTimeout(()=>{const a=document.getElementById('app');if(a&&a.children.length)return;const L=localStorage,day=L.getItem('otra-day'),o=document.createElement('div');o.id='rescue';o.style.cssText='position:fixed;inset:0;z-index:99;background:#8a0c44;color:#fff;font:17px/1.5 Figtree,sans-serif;padding:80px 26px';
  o.innerHTML='<h1 style="font-size:30px;line-height:1.15;margin:0 0 12px">Otra didn’t start</h1><p style="margin:0 0 22px">Your progress is saved on this phone.</p>';
  const btn=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='display:block;width:100%;margin:0 0 12px;padding:15px;border:0;border-radius:14px;background:#ffc02e;color:#2a0a1a;font:700 18px Figtree,sans-serif';b.onclick=f;o.append(b)};
  btn('Try again',()=>{L.removeItem('otra-ses');location.reload()});if(day&&day!==L.getItem('otra'))btn('Go back to how it was this morning',()=>{L.setItem('otra-bad',L.getItem('otra')||'');L.setItem('otra',day);L.removeItem('otra-ses');window.__keepNow?.();location.reload()});document.body.append(o)},8000);
window.claude={use:async n=>({dictation})[n]||null};
}
