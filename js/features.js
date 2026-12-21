// ---------- boot ----------
// ---------- expansion: calendar, coach sessions, trials, matches, chat, notifications, map, coupons, assistant ----------
const X={cal:{mode:'week',anchor:null},tq:{sport:'',area:''},mq:{sport:'',area:''},av:null,ai:{msgs:[],busy:false,prop:null},mapSel:null,pf:{}};
const uuid=()=>crypto.randomUUID();
const hr=x=>{const k=((+x%24)+24)%24;const ap=k<12?(lang==='ar'?'ص':'AM'):(lang==='ar'?'م':'PM');return (k%12||12)+':00 '+ap};
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const nowH=()=>new Date().getHours();
const dow=d=>new Date(d+'T12:00:00').getDay();
const ERRS=['slot_taken','past_date','coach_unavailable','coach_not_approved','self_booking','minors_not_allowed','guardian_required','age_range','trial_closed','trial_full','match_full','match_closed','self_join','blocked_by_user','rate_limited','bad_coupon','bad_players','slot_closed','rate_not_allowed','bad_time','photo_required','phone_required','too_late_cancel','too_soon','too_far','bad_unit','pay_plan_required'];
const ex=e=>{const m=(e&&e.message)||'';const k=ERRS.find(k=>m.includes(k));return k?t('x_e_'+k):t('error')};
const isMinor=p=>!!p&&(p.ageGroup==='minor'||(+p.age>0&&+p.age<18));
const blockedAt=(ref,day,h0)=>{const c=S.courts.find(x=>x.id===ref);if(c)return Array.isArray(c.blocked)&&c.blocked.some(b=>b.day===day&&b.start<=h0&&h0<b.start+(b.dur||1));const pr=S.profiles[ref]||(ref===S.uid?S.profile:null);const av=pr&&pr.avail;return !!av&&Array.isArray(av.blocked)&&av.blocked.some(b=>b.day===day&&b.start<=h0&&h0<b.start+(b.dur||1))};
const unitsOf=ref=>Math.min(3,Math.max(1,+((S.courts.find(x=>x.id===ref)||{}).units)||1));
const busyAt=(kind,ref,day,h0,unit)=>{if(blockedAt(ref,day,h0))return true;const n=kind==='court'?unitsOf(ref):1;const hit=u=>S.slots.some(s=>s.kind===kind&&s.ref===ref&&s.day===day&&s.start<=h0&&h0<s.start+s.dur&&(n===1||(+s.unit||1)===u));if(unit)return hit(unit);for(let u=1;u<=n;u++)if(!hit(u))return false;return true};
const waitKey=(ref,day,h0)=>ref+'_'+day+'_'+h0+'_'+S.uid;
const stT=s=>t('x_st_'+s);
const stCls=s=>s==='approved'||s==='completed'||s==='accepted'?'ok':s==='rejected'||s==='cancelled'||s==='withdrawn'?'no':'wait';
const backBtn=(to,label,arg)=>h('button',{class:'btn out sm',onclick:()=>go(to,arg)},h('span',{style:'display:inline-flex'+(lang==='ar'?'':';transform:scaleX(-1)')},ico('back')),label);
const userLink=id=>{const p=S.profiles[id];return h('a',{href:'#',style:'font-weight:900;color:var(--b)',onclick:e=>{e.preventDefault();go('user',id)}},p?p.name:'—')};
const chatId=(a,b)=>[a,b].sort().join('_');
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const vrating=id=>{const r=S.prate.filter(x=>x.targetId===id);return r.length?{avg:(r.reduce((s,x)=>s+x.stars,0)/r.length).toFixed(1),n:r.length}:null};
const vrBadge=id=>{const r=vrating(id);return r?h('span',{class:'pill ok'},'★ '+r.avg+' ('+r.n+') · ✔ '+t('x_verifiedR')):h('span',{class:'mute'},t('x_noRatings'))};
const xUnread=()=>S.notifs.filter(n=>n.to===S.uid&&!n.read).length;
const onlyMine=(arr,f)=>arr.filter(f);
document.head.append(h('style',null,`.cg{display:grid;gap:4px}.cl{border:1px solid #334155;border-radius:10px;min-height:38px;font-weight:700;font-size:13px;background:var(--s);color:var(--b);padding:2px;font-family:inherit}
.cl.free{border-color:var(--o);color:var(--o);background:rgba(132,204,22,.08)}.cl.busy{background:repeating-linear-gradient(135deg,#131B2E 0 6px,#0F1626 6px 12px);color:#64748B;border-color:#334155}.cl.wt{background:rgba(56,189,248,.15);border-color:var(--m);color:var(--m)}.cl.past,.cl.closed{opacity:.35;background:transparent}
.bar{height:14px;background:var(--o);border-radius:6px;min-width:2px}.xt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.xt .tile{padding:10px 4px;font-size:13px}
.msgb{max-width:82%;padding:8px 12px;border-radius:16px;border:1px solid var(--bd);background:var(--s);word-break:break-word;white-space:pre-wrap}.msgb.me{background:var(--o);border-color:var(--o);color:var(--ink)}`));

// ----- availability calendar (day / week / month, realtime via the public "slots" mirror) -----
function calendarPage(){const a=S.arg||{};const kind=a.kind,ref=a.ref;const C=X.cal;if(!C.anchor)C.anchor=today();
 const court=kind==='court'?S.courts.find(c=>c.id===ref):null;const coach=kind==='coach'?S.profiles[ref]:null;if(!court&&!coach)return h('div',null,t('loading'));
 const av=coach&&coach.avail;let H0=8,H1=24;if(coach){H0=av?av.from:6;H1=av?av.to:23}
 const state=(d,hh)=>{if(d<today()||(d===today()&&hh<=nowH()))return'past';if(court&&(court.closed||[]).includes(d))return'closed';
  if(coach&&(!av||!(av.days||[]).includes(dow(d))||(av.closed||[]).includes(d)||hh<av.from||hh>=av.to))return'closed';return busyAt(kind,ref,d,hh)?'busy':'free'};
 const waiting=(d,hh)=>S.waits.some(w=>w.id===waitKey(ref,d,hh));
 const canBook=S.profile.role==='player'&&(court?visible(court):(coach&&coach.id!==S.uid));
 const click=async(d,hh)=>{const s=state(d,hh);if(s==='free'){if(!canBook)return;C.pick={day:d,start:hh};render(true);setTimeout(()=>{const e=document.getElementById('wz');if(e)e.scrollIntoView({behavior:'smooth',block:'center'})},60)}
  else if(s==='busy'){const k=waitKey(ref,d,hh);try{if(waiting(d,hh))await S.db.doc('waits/'+k).delete();else await S.db.doc('waits/'+k).set({courtId:ref,day:d,start:hh,uid:S.uid,kind});soft()}catch(e){alert(t('error'))}}};
 const cell=(d,hh,label)=>{const s=state(d,hh);const w=s==='busy'&&waiting(d,hh);const sel=C.pick&&C.pick.day===d&&C.pick.start===hh;return h('button',{class:'cl '+(w?'wt':s)+(sel?' pick':''),disabled:s==='past'||s==='closed',onclick:()=>click(d,hh)},label!=null?label:(s==='busy'?(w?'⏳':'✕'):s==='free'?'✓':''))};
 const wdn=d=>t('x_wd')[dow(d)];const hours=[];for(let x=H0;x<H1;x++)hours.push(x);
 const mv=n=>{C.pick=null;C.anchor=C.mode==='month'?addDays(C.anchor,30*n):addDays(C.anchor,(C.mode==='week'?7:1)*n);render(true)};
 let body;
 if(C.mode==='day')body=h('div',{class:'cg'},hours.map(x=>{const s=state(C.anchor,x);return h('div',{style:'display:grid;grid-template-columns:60px 1fr;gap:6px;align-items:center'},h('b',null,hr(x)),cell(C.anchor,x,s==='free'?t('x_free'):s==='busy'?(waiting(C.anchor,x)?t('x_waiting'):t('x_busyJoin')):s==='closed'?t('x_closedS'):'—'))}));
 else if(C.mode==='week'){const st=addDays(C.anchor,-dow(C.anchor));const days=Array.from({length:7},(_,i)=>addDays(st,i));
  body=h('div',{class:'cg',style:'grid-template-columns:42px repeat(7,1fr);overflow:auto'},h('div'),days.map(d=>h('div',{style:'text-align:center;font-size:12px;font-weight:900'},wdn(d),h('br'),d.slice(8))),hours.map(x=>[h('b',{style:'font-size:12px'},hr(x).slice(0,2)),...days.map(d=>cell(d,x))]))}
 else{const f=C.anchor.slice(0,8)+'01';const n=new Date(+f.slice(0,4),+f.slice(5,7),0).getDate();const days=Array.from({length:n},(_,i)=>f.slice(0,8)+String(i+1).padStart(2,'0'));
  body=h('div',{class:'cg',style:'grid-template-columns:repeat(7,1fr)'},Array.from({length:dow(f)},()=>h('div')),days.map(d=>{const c=S.slots.filter(s=>s.kind===kind&&s.ref===ref&&s.day===d).reduce((q,s)=>q+s.dur,0);const cl=d<today()||(court&&(court.closed||[]).includes(d));
   return h('button',{class:'cl '+(cl?'closed':c>=hours.length?'busy':c?'wt':'free'),disabled:cl,onclick:()=>{C.mode='day';C.anchor=d;render(true)}},d.slice(8)+(c?' · '+c+'h':''))}))}
 return h('div',null,backBtn(kind==='court'?'court':'coachbook',t('x_back'),ref),h('h1',null,t('x_calendar')+' — '+(court?court.name:coach.name)),
  h('div',{class:'row'},['day','week','month'].map(m=>h('button',{class:'chip'+(C.mode===m?' on':''),onclick:()=>{C.pick=null;C.mode=m;render(true)}},t('x_cal_'+m)))),
  h('div',{class:'row',style:'justify-content:space-between;margin:8px 0'},h('button',{class:'btn out sm',onclick:()=>mv(-1)},'‹'),h('b',null,C.anchor),h('button',{class:'btn out sm',onclick:()=>mv(1)},'›')),
  body,h('div',{class:'mute',style:'margin-top:10px'},t('x_calLegend')),
  C.pick&&canBook&&state(C.pick.day,C.pick.start)==='free'?(court?courtWizard(court,S.profiles[court.ownerId],C.pick,true):coachWizard(coach,av,C.pick,true)):null)}

// ----- coach: availability editor + request session + sessions list -----
Object.assign(D.ar,{venue:'وصف مكان التدريب',venueHint:'اسم المكان والعنوان وإيه الموجود فيه (ملعب، صالة، ...)'});Object.assign(D.en,{venue:'Training place description',venueHint:'Place name, address and what is there (court, gym, ...)'});
function avSignup(f){const wrap=h('div');const draw=()=>{wrap.replaceChildren(h('h3',null,t('x_availT')),h('div',{class:'row'},[0,1,2,3,4,5,6].map(d=>h('button',{type:'button',class:'chip'+(f.avD.includes(d)?' on':''),onclick:()=>{const i=f.avD.indexOf(d);i>=0?f.avD.splice(i,1):f.avD.push(d);draw()}},t('x_wd')[d]))),
 h('div',{class:'grid2'},field(t('x_from'),h('select',{onchange:e=>f.avF=+e.target.value},Array.from({length:18},(_,i)=>i+6).map(x=>h('option',{value:x,selected:x===f.avF},hr(x))))),field(t('x_to'),h('select',{onchange:e=>f.avT=+e.target.value},Array.from({length:18},(_,i)=>i+7).map(x=>h('option',{value:x,selected:x===f.avT},hr(x)))))))};draw();return wrap}
function coachAvail(){const p=S.profile;if(p.role!=='coach')return null;if(!X.av)X.av={days:[...((p.avail||{}).days||[])],from:(p.avail||{}).from??16,to:(p.avail||{}).to??22};const A=X.av;const msg=h('div',{style:'font-weight:900;color:var(--o)'});
 const wrap=h('div');const draw=()=>{wrap.replaceChildren(h('h3',null,t('x_availT')),h('div',{class:'row'},[0,1,2,3,4,5,6].map(d=>h('button',{type:'button',class:'chip'+(A.days.includes(d)?' on':''),onclick:()=>{const i=A.days.indexOf(d);i>=0?A.days.splice(i,1):A.days.push(d);draw()}},t('x_wd')[d]))),
  h('div',{class:'grid2'},field(t('x_from'),h('select',{onchange:e=>A.from=+e.target.value},Array.from({length:18},(_,i)=>i+6).map(x=>h('option',{value:x,selected:x===A.from},hr(x))))),field(t('x_to'),h('select',{onchange:e=>A.to=+e.target.value},Array.from({length:18},(_,i)=>i+7).map(x=>h('option',{value:x,selected:x===A.to},hr(x)))))),
  h('button',{class:'btn',onclick:async()=>{if(!A.days.length||A.to<=A.from)return msg.textContent=t('required');try{await S.db.doc('profiles/'+S.uid).update({avail:{...((S.profile&&S.profile.avail)||{}),days:[...A.days].sort(),from:A.from,to:A.to}});msg.textContent='✓'}catch(e){msg.textContent=t('error')}}},t('save')),msg)};draw();return h('div',{class:'card'},wrap)}
function coachBook(){const p=S.profiles[S.arg];if(!p||p.role!=='coach')return h('div',null,t('loading'));const av=p.avail;const pre=S.pre;
 const b={day:(S.pre&&S.pre.day)||'',start:(S.pre&&S.pre.start)||(av?av.from:8),dur:1,note:''};S.pre=null;const msg=h('div',{class:'err'});const info=h('div',{class:'mute'});const sel=h('select',{onchange:e=>b.start=+e.target.value});
 const fill=()=>{const ok=[];if(av&&b.day&&(av.days||[]).includes(dow(b.day)))for(let x=av.from;x<av.to;x++){if(!(b.day===today()&&x<=nowH())&&!busyAt('coach',p.id,b.day,x))ok.push(x)}
  sel.replaceChildren(...ok.map(x=>h('option',{value:x,selected:x===+b.start},hr(x))));if(ok.length&&!ok.includes(+b.start))b.start=ok[0];if(!ok.length)b.start=null;info.textContent=ok.length||!b.day?'':t('x_noSlots')};
 const bt=h('button',{class:'btn full'},t('x_reqSession'));
 bt.onclick=async()=>{msg.textContent='';if(!b.day||b.start==null)return msg.textContent=t('x_pickSlot');bt.disabled=true;
  try{await S.db.doc('cbookings/'+uuid()).set({coachId:p.id,coachName:p.name,playerId:S.uid,playerName:S.profile.name,day:b.day,start:+b.start,dur:+b.dur,note:b.note.slice(0,300),status:'pending',created:Date.now()});S.editing=false;go('sessions')}catch(e){msg.textContent=ex(e);bt.disabled=false}};
 const el=h('div',null,backBtn('training',t('training')),h('div',{class:'card row',style:'flex-wrap:nowrap'},avatar(p,64),h('div',null,h('h3',null,p.name),vrBadge(p.id),priceChips(p))),
  p.venue?h('div',{class:'card'},h('b',null,t('venue')),h('div',null,p.venue)):null,av?h('div',{class:'card'},h('b',null,t('x_availT')),h('div',null,(av.days||[]).map(d=>t('x_wd')[d]).join(' · ')+' · '+hr(av.from)+' → '+hr(av.to))):h('div',{class:'card'},h('div',{class:'err'},t('x_noAvail'))),
  h('div',{class:'row',style:'margin:8px 0'},h('button',{class:'btn out',onclick:()=>go('calendar',{kind:'coach',ref:p.id})},ico('cal'),' '+t('x_calendar')),h('button',{class:'btn out',onclick:()=>go('chat',p.id,true)},ico('chat'),' '+t('x_chat')),h('button',{class:'btn out',onclick:()=>go('user',p.id)},t('x_profile'))),
  av&&p.id!==S.uid?coachWizard(p,av,pre):null);
 fill();return el}
function rateBox(refId,target){let stars=5;const c=h('input',{placeholder:t('x_comment'),maxlength:200});const err=h('div',{class:'err'});const w=h('div',{class:'card',style:'box-shadow:none'});
 const draw=()=>w.replaceChildren(h('b',null,t('x_rateThis')),h('div',{class:'row'},[1,2,3,4,5].map(n=>h('button',{type:'button',class:'chip'+(stars===n?' on':''),onclick:()=>{stars=n;draw()}},'★'.repeat(n)))),c,err,h('button',{class:'btn sm',style:'margin-top:6px',onclick:async()=>{try{await S.db.doc('prate/'+refId+'_'+S.uid).set({refId,raterId:S.uid,targetId:target,stars,comment:c.value.trim(),created:Date.now()});}catch(e){err.textContent=ex(e)}}},t('submit')));draw();return w}
function sessionCard(b){const coachSide=b.coachId===S.uid;const other=coachSide?b.playerId:b.coachId;const upd=(s,extra)=>S.db.doc('cbookings/'+b.id).update({status:s,...(extra||{})}).catch(e=>alert(ex(e)));
 const rated=S.prate.some(r=>r.id===b.id+'_'+S.uid);
 return h('div',{class:'card'},h('div',{class:'row',style:'justify-content:space-between'},h('b',null,fmtDate(b.day)+' · '+hr(b.start)+' ('+b.dur+'h)'),h('span',{class:'pill '+stCls(b.status)},stT(b.status))),
  coachSide?idBlock(b,other,true):h('div',null,userLink(other)),b.note?h('div',{class:'mute'},b.note):null,payRow(b,'cbookings',coachSide),b.reason?h('div',{class:'err'},b.reason):null,
  h('div',{class:'row',style:'margin-top:8px'},coachSide&&b.status==='pending'?[h('button',{class:'btn sm',onclick:()=>upd('approved')},t('approve')),rejectBox(r=>upd('rejected',{reason:r}))]:null,
   coachSide&&b.status==='approved'?h('button',{class:'btn sm',onclick:()=>upd('completed')},t('x_markDone')):null,
   b.status==='pending'||b.status==='approved'?h('button',{class:'btn out sm',onclick:()=>{if(confirm(t('x_confirmCancel')))upd('cancelled')}},t('x_cancel')):null,
   h('button',{class:'btn out sm',onclick:()=>go('chat',other,true)},ico('chat'),t('x_chat'))),
  b.status==='completed'&&!rated?rateBox(b.id,other):null)}
function sessions(){const list=S.cbookings.filter(b=>b.playerId===S.uid||b.coachId===S.uid).sort((a,b)=>b.day.localeCompare(a.day)||b.start-a.start);
 return h('div',null,h('h1',null,t('x_sessions')),list.length?list.map(sessionCard):empty(t('x_noSessions'),'train'))}

// ----- public sports profile -----
function sportsEditor(){const p=S.profile;if(!(p.sports||[]).length)return null;const sp={...(p.sp||{})};const msg=h('span',{style:'font-weight:900;color:var(--o)'});
 return h('div',{class:'card'},h('h3',null,t('x_sportsProfile')),(p.sports||[]).map(s=>{sp[s]=sp[s]||{level:'beginner',pos:''};return h('div',{class:'row',style:'flex-wrap:nowrap;margin:6px 0'},h('b',{style:'min-width:90px'},sportName(s)),
   h('select',{onchange:e=>sp[s].level=e.target.value},['beginner','intermediate','advanced','pro'].map(l=>h('option',{value:l,selected:sp[s].level===l},t('x_lv_'+l)))),h('input',{placeholder:t('x_pos'),maxlength:30,value:sp[s].pos||'',oninput:e=>sp[s].pos=e.target.value}))}),
  h('button',{class:'btn sm',onclick:async()=>{try{await S.db.doc('profiles/'+S.uid).update({sp});msg.textContent=' ✓'}catch(e){msg.textContent=' '+t('error')}}},t('save')),msg,
  h('div',{class:'mute',style:'margin-top:6px'},t('x_myStats')+': '+S.bookings.filter(b=>b.playerId===S.uid&&b.status==='completed').length+' · '+vrBadge(S.uid).textContent))}
function userPage(){const p=S.profiles[S.arg];if(!p)return h('div',null,t('loading'));const me=p.id===S.uid;const blocked=S.blocks.some(b=>b.id===S.uid+'_'+p.id);const rs=S.prate.filter(r=>r.targetId===p.id).sort((a,b)=>b.created-a.created);
 return h('div',null,backBtn('home',t('home')),h('div',{class:'hero'},h('div',{class:'row',style:'flex-wrap:nowrap'},avatar(p,76),h('div',null,h('div',{class:'sub'},t(p.role).toUpperCase()),h('h1',null,p.name),p.username?h('div',{dir:'ltr',style:'font-weight:800;opacity:.8'},'@'+p.username):null))),
  h('div',{class:'card'},h('div',{class:'meta'},h('span',null,ico('pinmap'),areaName(p.area))),vrBadge(p.id),(p.sports||[]).map(s=>{const d=(p.sp||{})[s]||{};return h('div',{class:'row',style:'margin-top:6px'},h('span',{class:'chip on'},sportName(s)),d.level?h('span',{class:'pill'},t('x_lv_'+d.level)):null,d.pos?h('span',{class:'mute'},d.pos):null)}),p.bio?h('div',{style:'margin-top:6px'},p.bio):null,p.venue?h('div',{class:'meta',style:'margin-top:6px'},h('span',null,ico('pinmap'),p.venue)):null),
  p.role==='coach'&&!me?h('button',{class:'btn full',style:'margin-bottom:8px',onclick:()=>go('coachbook',p.id,true)},ico('train'),' '+t('x_reqSession')):null,
  !me?h('div',{class:'row'},h('button',{class:'btn',onclick:()=>go('chat',p.id,true)},ico('chat'),t('x_chat')),h('button',{class:'btn out',onclick:async()=>{try{if(blocked)await S.db.doc('blocks/'+S.uid+'_'+p.id).delete();else await S.db.doc('blocks/'+S.uid+'_'+p.id).set({by:S.uid,target:p.id,at:Date.now()});soft()}catch(e){alert(t('error'))}}},blocked?t('x_unblock'):t('x_block')),h('button',{class:'btn out',onclick:()=>go('report',p.id,true)},t('x_report'))):null,
  rs.length?h('h2',null,t('x_ratings')):null,rs.slice(0,10).map(r=>h('div',{class:'card'},'★'.repeat(r.stars),r.comment?h('div',null,r.comment):null)))}
function reportPage(){const id=S.arg;const p=S.profiles[id];if(!p)return h('div',null,t('loading'));let inc=false;const r=h('textarea',{rows:3,maxlength:500,placeholder:t('x_reportWhy'),style:'width:100%'});const err=h('div',{class:'err'});const ok=h('div',{style:'font-weight:900;color:var(--o)'});
 return h('div',null,backBtn('user',t('x_back'),id),h('h1',null,t('x_report')+' — '+p.name),h('div',{class:'mute'},t('x_reportNote')),r,
  h('label',{style:'display:block;margin:8px 0'},h('input',{type:'checkbox',style:'width:auto;min-height:0',onchange:e=>inc=e.target.checked}),' '+t('x_reportInclude')),err,ok,
  h('button',{class:'btn',onclick:async()=>{if(r.value.trim().length<5)return err.textContent=t('required');const ex2=inc?S.msgs.filter(m=>m.chatId===chatId(S.uid,id)).sort((a,b)=>a.at-b.at).slice(-10).map(m=>({from:m.from===S.uid?'reporter':'other',text:(m.text||'').slice(0,300),at:m.at})):[];
   try{await S.db.doc('reports/'+uuid()).set({by:S.uid,byName:S.profile.name,target:id,targetName:p.name,reason:r.value.trim(),excerpt:ex2,status:'open',at:Date.now()});ok.textContent=t('x_reportSent');r.value=''}catch(e){err.textContent=t('error')}}},t('submit')))}

// ----- chat -----
const lastRead=o=>+lsGet('cb_cr_'+S.uid+'_'+o)||0;
function chatsPage(){const by={};S.msgs.forEach(m=>{(by[m.chatId]=by[m.chatId]||[]).push(m)});
 const rows=Object.values(by).map(a=>{a.sort((x,y)=>x.at-y.at);const l=a[a.length-1];const other=l.from===S.uid?l.to:l.from;return{other,l,unread:a.filter(m=>m.to===S.uid&&m.at>lastRead(other)).length}}).sort((a,b)=>b.l.at-a.l.at);
 return h('div',null,h('h1',null,t('x_chats')),rows.length?rows.map(r=>h('div',{class:'card cc link',onclick:()=>go('chat',r.other,true)},h('div',{class:'row',style:'flex-wrap:nowrap'},avatar(S.profiles[r.other],44),h('div',{style:'flex:1;min-width:0'},h('b',null,(S.profiles[r.other]||{}).name||'—'),h('div',{class:'mute',style:'overflow:hidden;text-overflow:ellipsis;white-space:nowrap'},(r.l.from===S.uid?'↩ ':'')+(r.l.text||'📷'))),r.unread?h('span',{class:'badge'},r.unread):null))):empty(t('x_noChats'),'chat'))}
function chatPage(){const other=S.arg;const p=S.profiles[other];if(!p)return h('div',null,t('loading'));const cid=chatId(S.uid,other);const box=h('div',{style:'height:55vh;overflow:auto;border:2px solid var(--line);border-radius:16px;padding:8px;margin:10px 0'});const err=h('div',{class:'err'});
 const iBlocked=()=>S.blocks.some(b=>b.id===S.uid+'_'+other);const blockedMe=()=>S.blocks.some(b=>b.id===other+'_'+S.uid);
 const inp=h('input',{placeholder:t('x_typeMsg'),maxlength:2000,style:'flex:1',onkeydown:e=>{if(e.key==='Enter')send()}});
 const draw=()=>{if(!box.isConnected&&box.dataset.d){S.chatRefresh=null;return}box.dataset.d='1';const ms=S.msgs.filter(m=>m.chatId===cid).sort((a,b)=>a.at-b.at);
  box.replaceChildren(...ms.map(m=>h('div',{style:'display:flex;justify-content:'+(m.from===S.uid?'flex-end':'flex-start')+';margin:4px 0'},h('div',{class:'msgb'+(m.from===S.uid?' me':'')},m.img?img(m.img,'big'):null,m.text||'',h('div',{style:'font-size:11px;opacity:.6'},new Date(m.at).toLocaleTimeString(lang==='ar'?'ar-EG':'en-GB',{hour:'2-digit',minute:'2-digit'}))))));
  box.scrollTop=box.scrollHeight;lsSet('cb_cr_'+S.uid+'_'+other,String(Date.now()))};
 const send=async(imgId)=>{err.textContent='';const text=inp.value.trim();if(!text&&!imgId)return;if(iBlocked())return err.textContent=t('x_youBlocked');inp.value='';
  try{await S.db.doc('msgs/'+uuid()).set({chatId:cid,from:S.uid,to:other,text,img:imgId||'',at:Date.now()});draw()}catch(e){err.textContent=ex(e)}};
 const file=h('input',{type:'file',accept:'image/*',hidden:true,onchange:async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{send(await upload(f,false))}catch(x){err.textContent=t('error')}}});
 S.chatRefresh=draw;
 const el=h('div',null,backBtn('chats',t('x_chats')),h('div',{class:'row',style:'flex-wrap:nowrap;margin-top:8px'},avatar(p,44),h('b',null,p.name),h('button',{class:'btn out sm',onclick:()=>go('user',other)},t('x_profile'))),
  h('div',{class:'mute'},t('x_privateNote')),blockedMe()||iBlocked()?h('div',{class:'err'},iBlocked()?t('x_youBlocked'):t('x_blockedMe')):null,box,
  h('div',{class:'row',style:'flex-wrap:nowrap'},h('button',{class:'btn out',onclick:()=>file.click()},'📷'),inp,h('button',{class:'btn',onclick:()=>send()},t('supSend'))),file,err);
 draw();return el}

// ----- notifications -----
function nText(n){const p=n.p||{};let s=t('x_n_'+n.kind);if(s==='x_n_'+n.kind)s=n.kind;return s.replace(/\{(\w+)\}/g,(_,k)=>k==='start'&&p.start!=null?hr(+p.start):k==='from'?((S.profiles[p.from]||{}).name||''):p[k]!=null?p[k]:'')+(p.reason?' — '+p.reason:'')}
function nGo(n){const k=n.kind,p=n.p||{};if(/^(new_booking|booking_)/.test(k))go('bookings');else if(/cbooking/.test(k))go('sessions');else if(/tapp|trial/.test(k))go('trial',p.trial,true);else if(k==='match_join')go('matches');else if(k==='new_msg')go('chat',p.from,true);else if(k==='ticket_reply')go('support',null,true);else if(k==='slot_free')go(p.court&&S.courts.some(c=>c.id===p.court)?'court':'coachbook',p.court,true);else if(k==='smart_match')go(p.what==='court'?'court':p.what==='trial'?'trial':'matches',p.ref,p.what!=='match')}
function notifsPage(){const l=S.notifs.filter(n=>n.to===S.uid).sort((a,b)=>b.at-a.at).slice(0,80);
 return h('div',null,h('div',{class:'row',style:'justify-content:space-between'},h('h1',null,t('x_notifs')),l.some(n=>!n.read)?h('button',{class:'btn out sm',onclick:()=>l.filter(n=>!n.read).forEach(n=>S.db.doc('notifs/'+n.id).update({read:true}))},t('x_markAll')):null),
  l.length?l.map(n=>h('div',{class:'card cc link'+(n.read?'':' sel'),onclick:()=>{if(!n.read)S.db.doc('notifs/'+n.id).update({read:true});nGo(n)}},h('div',{class:'row',style:'flex-wrap:nowrap;gap:8px'},/cancel|noshow|unpaid/.test(n.kind)?h('span',{class:'pill x'},t('x_cancelledTag')):null,h('div',{style:'flex:1;min-width:0'},nText(n))),h('div',{class:'mute'},new Date(n.at).toLocaleString(lang==='ar'?'ar-EG':'en-GB')))):empty(t('x_noNotifs'),'bell'))}
// ----- trials (clubs / academies) -----
const sportSel=(get,set)=>h('select',{onchange:e=>set(e.target.value)},[['',t('sport')],...SPORTS.map(s=>[s[0],sportName(s[0])])].map(([v,l])=>h('option',{value:v,selected:get()===v},l)));
const areaSel=(get,set,ph)=>h('select',{onchange:e=>set(e.target.value)},[['',ph||t('area')],...allAreas().map(a=>[a.en,a.ar+' / '+a.en])].map(([v,l])=>h('option',{value:v,selected:get()===v},l)));
function trials(){const Q2=X.tq;const l=S.trials.filter(x=>(!Q2.sport||x.sport===Q2.sport)&&(!Q2.area||x.area===Q2.area)&&x.date>=today()&&!x.closed).sort((a,b)=>a.date.localeCompare(b.date));const canAdd=S.profile.role==='owner'||S.profile.role==='coach';
 const mineT=S.trials.filter(x=>x.ownerId===S.uid);
 return h('div',null,h('div',{class:'row',style:'justify-content:space-between'},h('h1',null,t('x_trials')),canAdd?h('button',{class:'btn sm',onclick:()=>go('addtrial',null,true)},ico('plus'),t('x_addTrial')):null),
  h('div',{class:'grid2'},sportSel(()=>Q2.sport,v=>{Q2.sport=v;render(true)}),areaSel(()=>Q2.area,v=>{Q2.area=v;render(true)})),
  mineT.length?h('div',{class:'mute',style:'margin-top:8px'},t('x_myTrials')+': ',mineT.map(x=>h('a',{href:'#',style:'font-weight:800;color:var(--o);margin-inline-end:8px',onclick:e=>{e.preventDefault();go('trial',x.id,true)}},x.title))):null,
  l.length?l.map(x=>h('div',{class:'card cc link',onclick:()=>go('trial',x.id,true)},h('h3',null,x.title),h('div',{class:'meta'},h('span',null,sportName(x.sport)),h('span',null,fmtDate(x.date)),h('span',null,ico('pinmap'),areaName(x.area))),
   h('div',{class:'mute'},(x.ownerName||'')+' · '+t('x_ages')+' '+(x.ageMin||'—')+'-'+(x.ageMax||'—')+' · '+t('x_capacity')+' '+x.capacity),x.minorsAllowed?h('span',{class:'pill ok'},t('x_minorsOk')):null)):empty(t('x_noTrials'),'trophy'))}
function addTrial(){const f={title:'',sport:'football',area:S.profile.area||'',date:'',place:'',ageMin:'',ageMax:'',capacity:'',minors:false,desc:''};const err=h('div',{class:'err'});const bt=h('button',{class:'btn full',style:'margin-top:12px'},t('save'));
 const bind=(k,type,ex2)=>h('input',{type:type||'text',value:f[k],oninput:e=>f[k]=e.target.value,...(ex2||{})});
 bt.onclick=async()=>{err.textContent='';if(!f.title.trim()||!f.date||f.date<today()||!(+f.capacity>=1))return err.textContent=t('required');if(+f.ageMax&&+f.ageMin>+f.ageMax)return err.textContent=t('required');bt.disabled=true;
  try{await S.db.doc('trials/'+uuid()).set({ownerId:S.uid,ownerName:S.profile.name,title:f.title.trim(),sport:f.sport,area:f.area,date:f.date,place:f.place.trim(),ageMin:+f.ageMin||0,ageMax:+f.ageMax||0,capacity:+f.capacity,minorsAllowed:f.minors,desc:f.desc.trim(),closed:false,created:Date.now()});S.editing=false;go('trials')}catch(e){err.textContent=ex(e);bt.disabled=false}};
 return h('div',null,backBtn('trials',t('x_trials')),h('h1',null,t('x_addTrial')),h('div',{class:'card'},field(t('title'),bind('title')),field(t('sport'),h('select',{onchange:e=>f.sport=e.target.value},SPORTS.map(s=>h('option',{value:s[0],selected:s[0]===f.sport},sportName(s[0]))))),field(t('area'),areaSel(()=>f.area,v=>f.area=v)),
  field(t('date'),bind('date','date',{min:today()})),field(t('x_place'),bind('place')),h('div',{class:'grid2'},field(t('x_ageMin'),bind('ageMin','number',{min:0})),field(t('x_ageMax'),bind('ageMax','number',{min:0}))),field(t('x_capacity'),bind('capacity','number',{min:1})),
  h('label',{style:'display:block;margin:8px 0'},h('input',{type:'checkbox',style:'width:auto;min-height:0',onchange:e=>f.minors=e.target.checked}),' '+t('x_minorsAllow')),field(t('evDesc'),h('textarea',{oninput:e=>f.desc=e.target.value})),err,bt))}
function trialPage(){const x=S.trials.find(y=>y.id===S.arg);if(!x)return h('div',null,backBtn('trials',t('x_trials')),empty(t('x_noTrials'),'trophy'));const own=x.ownerId===S.uid||S.isAdmin;const key=x.id+'_'+S.uid;const mine=S.tapps.find(a=>a.id===key);
 const head=h('div',null,backBtn('trials',t('x_trials')),h('h1',null,x.title),h('div',{class:'meta'},h('span',null,sportName(x.sport)),h('span',null,fmtDate(x.date)),h('span',null,ico('pinmap'),areaName(x.area)+(x.place?' — '+x.place:''))),
  h('div',{class:'card'},h('div',null,userLink(x.ownerId)),h('div',null,t('x_ages')+' '+(x.ageMin||'—')+'-'+(x.ageMax||'—')+' · '+t('x_capacity')+' '+x.capacity),x.minorsAllowed?h('span',{class:'pill ok'},t('x_minorsOk')):h('span',{class:'pill no'},t('x_adultsOnly')),x.desc?h('div',{style:'margin-top:6px'},x.desc):null,
   h('button',{class:'btn out sm',style:'margin-top:8px',onclick:()=>go('chat',x.ownerId,true)},ico('chat'),t('x_chat'))));
 if(own){const apps=S.tapps.filter(a=>a.trialId===x.id).sort((a,b)=>a.created-b.created);const acc=apps.filter(a=>a.status==='accepted').length;const upd=(a,s,r)=>S.db.doc('tapps/'+a.id).update({status:s,...(r?{reason:r}:{})}).catch(e=>alert(ex(e)));
  return h('div',null,head,h('div',{class:'row',style:'margin:8px 0'},h('span',{class:'pill'},t('x_accepted')+' '+acc+'/'+x.capacity),x.ownerId===S.uid?h('button',{class:'btn out sm',onclick:()=>S.db.doc('trials/'+x.id).update({closed:!x.closed})},x.closed?t('x_reopen'):t('x_closeApps')):null,
   h('button',{class:'btn out sm',onclick:async()=>{if(confirm(t('x_confirmDel'))){await S.db.doc('trials/'+x.id).delete();go('trials')}}},t('del'))),
   h('h2',null,t('x_applicants')),apps.length?apps.map(a=>{const p=S.profiles[a.playerId]||{};return h('div',{class:'card'},h('div',{class:'row',style:'justify-content:space-between'},h('div',null,userLink(a.playerId),h('div',{class:'mute'},t('x_age')+': '+(p.age||'?')+(isMinor(p)?' · '+t('x_minor'):''))),h('span',{class:'pill '+stCls(a.status)},stT(a.status))),
    a.guardianName?h('div',{class:'mute'},t('x_guardian')+': '+a.guardianName+' · ',h('span',{dir:'ltr'},a.guardianPhone)):null,a.note?h('div',null,a.note):null,
    a.status!=='withdrawn'?h('div',{class:'row',style:'margin-top:6px'},a.status!=='accepted'?h('button',{class:'btn sm',onclick:()=>upd(a,'accepted')},t('x_accept')):null,a.status!=='waiting'?h('button',{class:'btn out sm',onclick:()=>upd(a,'waiting')},t('x_toWaiting')):null,a.status!=='rejected'?rejectBox(r=>upd(a,'rejected',r)):null,h('button',{class:'btn out sm',onclick:()=>go('chat',a.playerId,true)},ico('chat'))):null)}):empty(t('x_noApps'),'user'))}
 if(S.profile.role!=='player')return h('div',null,head);
 if(mine&&mine.status!=='withdrawn')return h('div',null,head,h('div',{class:'card sel'},h('b',null,t('x_myApp')+': '),h('span',{class:'pill '+stCls(mine.status)},stT(mine.status)),mine.reason?h('div',{class:'err'},mine.reason):null,
  h('button',{class:'btn out sm',style:'margin-top:8px',onclick:()=>S.db.doc('tapps/'+key).update({status:'withdrawn'})},t('x_withdraw'))));
 const minor=isMinor(S.profile);const f={gn:'',gp:'',note:'',ok:false};const err=h('div',{class:'err'});const bt=h('button',{class:'btn full'},t('x_apply'));
 bt.onclick=async()=>{err.textContent='';if(minor){if(!x.minorsAllowed)return err.textContent=t('x_e_minors_not_allowed');if(!f.gn.trim()||!isEg(f.gp)||!f.ok)return err.textContent=t('x_guardianReq')}bt.disabled=true;
  try{await S.db.doc('tapps/'+key).set({trialId:x.id,trialTitle:x.title,playerId:S.uid,playerName:S.profile.name,note:f.note.slice(0,300),...(minor?{guardianName:f.gn.trim(),guardianPhone:f.gp}:{}),created:Date.now(),status:'pending'});S.editing=false;soft()}catch(e){err.textContent=ex(e);bt.disabled=false}};
 return h('div',null,head,h('div',{class:'card'},minor?h('div',null,h('div',{class:'err'},t('x_minorWarn')),field(t('x_guardianName'),h('input',{oninput:e=>f.gn=e.target.value})),field(t('x_guardianPhone'),h('input',{type:'tel',dir:'ltr',maxlength:11,oninput:e=>f.gp=e.target.value})),h('label',{style:'display:block;margin:8px 0'},h('input',{type:'checkbox',style:'width:auto;min-height:0',onchange:e=>f.ok=e.target.checked}),' '+t('x_guardianOk'))):null,
  field(t('x_note'),h('textarea',{maxlength:300,oninput:e=>f.note=e.target.value})),err,bt))}

// ----- open matches -----
function matches(){const Q2=X.mq;const l=S.matches.filter(m=>m.status!=='cancelled'&&m.day>=today()&&(!Q2.sport||m.sport===Q2.sport)&&(!Q2.area||m.area===Q2.area)).sort((a,b)=>a.day.localeCompare(b.day)||a.start-b.start);
 return h('div',null,h('div',{class:'row',style:'justify-content:space-between'},h('h1',null,t('x_matches')),h('button',{class:'btn sm',onclick:()=>go('addmatch',null,true)},ico('plus'),t('x_addMatch'))),
  h('div',{class:'grid2'},sportSel(()=>Q2.sport,v=>{Q2.sport=v;render(true)}),areaSel(()=>Q2.area,v=>{Q2.area=v;render(true)})),
  l.length?l.map(m=>{const js=S.mjoin.filter(j=>j.matchId===m.id);const mineJ=js.some(j=>j.uid===S.uid);const host=m.hostId===S.uid;const full=js.length>=m.need;
   return h('div',{class:'card'},h('div',{class:'row',style:'justify-content:space-between'},h('h3',{style:'margin:0'},sportName(m.sport)+' · '+fmtDate(m.day)+' · '+hr(m.start)),h('span',{class:'pill '+(full?'no':'ok')},js.length+'/'+m.need)),
    h('div',{class:'meta'},h('span',null,ico('pinmap'),areaName(m.area)+(m.place?' — '+m.place:'')),m.level?h('span',null,t('x_lv_'+m.level)):null),h('div',null,t('x_host')+': ',userLink(m.hostId)),m.note?h('div',{class:'mute'},m.note):null,
    js.length?h('div',{class:'row'},js.map(j=>h('span',{class:'chip'},userLink(j.uid)))):null,
    h('div',{class:'row',style:'margin-top:8px'},host?h('button',{class:'btn out sm',onclick:()=>{if(confirm(t('x_confirmCancel')))S.db.doc('matches/'+m.id).update({status:'cancelled'})}},t('x_cancel')):mineJ?h('button',{class:'btn out sm',onclick:()=>S.db.doc('mjoin/'+m.id+'_'+S.uid).delete()},t('x_leave')):
     h('button',{class:'btn sm',disabled:full,onclick:async()=>{try{await S.db.doc('mjoin/'+m.id+'_'+S.uid).set({matchId:m.id,uid:S.uid,hostId:m.hostId,at:Date.now()})}catch(e){alert(ex(e))}}},full?t('x_full'):t('x_join')),
     h('button',{class:'btn out sm',onclick:()=>go('chat',m.hostId,true)},ico('chat'))))}):empty(t('x_noMatches'),'court'))}
function addMatch(){const f={sport:'football',area:S.profile.area||'',day:'',start:18,need:4,level:'',place:'',note:''};const err=h('div',{class:'err'});const bt=h('button',{class:'btn full',style:'margin-top:12px'},t('save'));
 bt.onclick=async()=>{err.textContent='';if(!f.day||f.day<today()||!(+f.need>=1&&+f.need<=30))return err.textContent=t('required');bt.disabled=true;
  try{await S.db.doc('matches/'+uuid()).set({hostId:S.uid,hostName:S.profile.name,sport:f.sport,area:f.area,day:f.day,start:+f.start,need:+f.need,level:f.level,place:f.place.trim(),note:f.note.trim(),status:'open',created:Date.now()});S.editing=false;go('matches')}catch(e){err.textContent=ex(e);bt.disabled=false}};
 return h('div',null,backBtn('matches',t('x_matches')),h('h1',null,t('x_addMatch')),h('div',{class:'card'},field(t('sport'),h('select',{onchange:e=>f.sport=e.target.value},SPORTS.map(s=>h('option',{value:s[0]},sportName(s[0]))))),field(t('area'),areaSel(()=>f.area,v=>f.area=v)),field(t('date'),h('input',{type:'date',min:today(),oninput:e=>f.day=e.target.value})),
  field(t('start'),h('select',{onchange:e=>f.start=+e.target.value},Array.from({length:16},(_,i)=>i+8).map(x=>h('option',{value:x,selected:x===18},hr(x))))),field(t('x_needPlayers'),h('input',{type:'number',min:1,max:30,value:4,oninput:e=>f.need=e.target.value})),
  field(t('x_level'),h('select',{onchange:e=>f.level=e.target.value},['','beginner','intermediate','advanced','pro'].map(l=>h('option',{value:l},l?t('x_lv_'+l):'—')))),field(t('x_place'),h('input',{oninput:e=>f.place=e.target.value})),field(t('x_note'),h('textarea',{maxlength:300,oninput:e=>f.note=e.target.value})),err,bt))}

// ----- courts map (Leaflet + OpenStreetMap) -----
const GOV_C={Cairo:[30.044,31.236],Giza:[30.013,31.209],Alexandria:[31.2,29.919],Qalyubia:[30.178,31.206],'Port Said':[31.265,32.302],Suez:[29.974,32.527],Damietta:[31.416,31.814],Dakahlia:[31.037,31.381],Sharqia:[30.587,31.502],'Kafr El Sheikh':[31.111,30.94],Gharbia:[30.787,31],Monufia:[30.55,31.01],Beheira:[30.84,30.34],Ismailia:[30.604,32.272],Fayoum:[29.31,30.84],'Beni Suef':[29.07,31.1],Minya:[28.11,30.75],Asyut:[27.18,31.18],Sohag:[26.56,31.69],Qena:[26.16,32.72],Luxor:[25.69,32.64],Aswan:[24.09,32.9],'Red Sea':[27.26,33.81],'South Sinai':[28.24,33.62],'North Sinai':[31.13,33.8],Matrouh:[31.35,27.24],'New Valley':[25.45,30.55]};
function coordsOf(c){const m=String(c.maps||'');const r=m.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)||m.match(/[?&](?:q|ll|query)=(-?\d+\.\d+),(-?\d+\.\d+)/)||m.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
 if(r&&Math.abs(+r[1])<=90&&Math.abs(+r[2])<=180)return{lat:+r[1],lng:+r[2],exact:true};const g=GOV_C[c.area]||[26.8,30.8];let hs=0;for(const ch of c.id)hs=(hs*31+ch.charCodeAt(0))|0;return{lat:g[0]+(((hs&255)/255)-.5)*.06,lng:g[1]+((((hs>>8)&255)/255)-.5)*.06,exact:false}}
const km=(a,b)=>{const R=6371,r=x=>x*Math.PI/180,dl=r(b.lat-a.lat),dn=r(b.lng-a.lng),q=Math.sin(dl/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(q))};
let LF=null;const loadLeaflet=()=>LF||(LF=new Promise((ok,no)=>{if(window.L)return ok();const l=document.createElement('link');l.rel='stylesheet';l.href='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css';document.head.append(l);const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js';s.onload=ok;s.onerror=()=>{LF=null;no()};document.head.append(s)}));

// Optional free CARTO key (carto.com/basemaps/apikey). Empty = OpenStreetMap tiles darkened with a CSS filter (no key needed).
const CARTO_KEY='';
const DARK_TILES='https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
const CAIRO=[30.0444,31.2357];
function drawLeaflet(holder,cs,me,msg){setTimeout(()=>loadLeaflet().then(()=>{if(!holder.isConnected){delete holder.dataset.d;return}
  const map=L.map(holder,{zoomControl:true,scrollWheelZoom:false}).setView(me?[me.lat,me.lng]:CAIRO,me?12:10);
  if(CARTO_KEY)L.tileLayer(DARK_TILES+'?key='+encodeURIComponent(CARTO_KEY),{subdomains:'abcd',maxZoom:20,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'}).addTo(map);
  else L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,className:'dark-tiles',attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
  const pin=L.divIcon({className:'',html:'<span class="pin"></span>',iconSize:[20,20],iconAnchor:[10,20],popupAnchor:[0,-18]});const pts=[];
  cs.forEach(({c,p})=>{const pop=h('div',null,h('b',null,c.name),h('div',null,sportName(c.sport)+' · '+c.price+' EGP'),p.exact?null:h('div',{style:'opacity:.7'},t('x_approxLoc')),h('a',{href:'#',onclick:e=>{e.preventDefault();go('court',c.id,true)}},t('x_open')));L.marker([p.lat,p.lng],{icon:pin}).addTo(map).bindPopup(pop);pts.push([p.lat,p.lng])});
  if(me){L.marker([me.lat,me.lng],{icon:L.divIcon({className:'',html:'<span class="pin me"></span>',iconSize:[20,20],iconAnchor:[10,10]})}).addTo(map).bindPopup(t('x_you'))}
  else if(pts.length)map.fitBounds(pts,{padding:[30,30],maxZoom:13});
  setTimeout(()=>map.invalidateSize(),200)}).catch(()=>{if(msg)msg.textContent=t('x_mapFail')}),50)}

// Google Maps: paste your browser key here (restrict it to your site URL in Google Cloud). Empty = free Leaflet map is used.
const GMAPS_KEY='';
const GM_DARK=[{elementType:'geometry',stylers:[{color:'#131B2E'}]},{elementType:'labels.text.stroke',stylers:[{color:'#0B0F19'}]},{elementType:'labels.text.fill',stylers:[{color:'#94A3B8'}]},{featureType:'road',elementType:'geometry',stylers:[{color:'#1E293B'}]},{featureType:'road',elementType:'labels.text.fill',stylers:[{color:'#64748B'}]},{featureType:'water',elementType:'geometry',stylers:[{color:'#0B0F19'}]},{featureType:'poi',stylers:[{visibility:'off'}]},{featureType:'transit',stylers:[{visibility:'off'}]},{featureType:'administrative',elementType:'geometry.stroke',stylers:[{color:'#334155'}]}];
function loadGMaps(){return new Promise((res,rej)=>{if(window.google&&google.maps&&google.maps.Map)return res();window.__gmReady=res;const sc=document.createElement('script');sc.src='https://maps.googleapis.com/maps/api/js?key='+encodeURIComponent(GMAPS_KEY)+'&callback=__gmReady&loading=async&language='+(lang==='ar'?'ar':'en');sc.async=true;sc.onerror=rej;document.head.append(sc)})}
function drawMap(holder,cs,me,msg){
 if(!GMAPS_KEY)return drawLeaflet(holder,cs,me,msg);
 setTimeout(()=>{if(!holder.isConnected){delete holder.dataset.d;return}
  window.gm_authFailure=()=>{holder.replaceChildren();drawLeaflet(holder,cs,me,msg)};
  loadGMaps().then(()=>{if(!holder.isConnected)return;
   const map=new google.maps.Map(holder,{center:me?{lat:me.lat,lng:me.lng}:{lat:CAIRO[0],lng:CAIRO[1]},zoom:me?12:10,styles:GM_DARK,disableDefaultUI:true,zoomControl:true,gestureHandling:'greedy',clickableIcons:false});
   const icon={path:'M12 0C5.4 0 0 5.4 0 12c0 9 12 20 12 20s12-11 12-20C24 5.4 18.6 0 12 0z',fillColor:'#84CC16',fillOpacity:1,strokeColor:'#0B0F19',strokeWeight:2,scale:.9,anchor:new google.maps.Point(12,32)};
   const info=new google.maps.InfoWindow();const b=new google.maps.LatLngBounds();
   cs.forEach(({c,p})=>{const m=new google.maps.Marker({position:{lat:p.lat,lng:p.lng},map,icon,title:c.name});b.extend(m.getPosition());
    m.addListener('click',()=>{const pop=h('div',{style:'color:#0B0F19;font-family:inherit;min-width:140px'},h('b',null,c.name),h('div',null,sportName(c.sport)+' · '+c.price+' EGP'),p.exact?null:h('div',{style:'opacity:.7'},t('x_approxLoc')),h('a',{href:'#',style:'color:#3F6212;font-weight:700',onclick:e=>{e.preventDefault();go('court',c.id,true)}},t('x_open')));info.setContent(pop);info.open({map,anchor:m})})});
   if(me)new google.maps.Marker({position:{lat:me.lat,lng:me.lng},map,icon:{path:google.maps.SymbolPath.CIRCLE,scale:8,fillColor:'#38BDF8',fillOpacity:1,strokeColor:'#0B0F19',strokeWeight:2},title:t('x_you')});
   else if(!b.isEmpty())map.fitBounds(b,40);
  }).catch(()=>{holder.replaceChildren();drawLeaflet(holder,cs,me,msg)})},50)}
function homeMap(){const cs=S.courts.filter(visible).map(c=>({c,p:coordsOf(c)}));const holder=X.hm||(X.hm=h('div',{class:'mapbox sm'}));if(!holder.dataset.d){holder.dataset.d='1';drawMap(holder,cs,null,null)}
 return h('div',{class:'card',style:'padding:12px'},h('div',{class:'row',style:'justify-content:space-between'},h('h3',{style:'margin:0'},t('p_map')),h('button',{class:'btn out sm',onclick:()=>go('map')},t('p_openMap'))),holder)}
function mapPage(){const cs=S.courts.filter(visible).filter(c=>!Q.sport||c.sport===Q.sport).map(c=>({c,p:coordsOf(c)}));const me=X.me||null;const holder=h('div',{class:'mapbox'});const msg=h('div',{class:'mute'});
 const list=(me?cs.slice().sort((a,b)=>km(me,a.p)-km(me,b.p)):cs).slice(0,12);
 drawMap(holder,cs,me,msg);
 return h('div',null,backBtn('home',t('home')),h('h1',null,t('x_map')),h('div',{class:'grid2'},sportSel(()=>Q.sport,v=>{Q.sport=v;render(true)}),h('button',{class:'btn out',onclick:()=>{if(!navigator.geolocation)return;navigator.geolocation.getCurrentPosition(p=>{X.me={lat:p.coords.latitude,lng:p.coords.longitude};render(true)},()=>{msg.textContent=t('x_locDenied')})}},ico('pinmap'),t('x_nearMe'))),holder,msg,
  list.map(({c,p})=>h('div',{class:'card cc link',onclick:()=>go('court',c.id,true)},h('div',{class:'row',style:'justify-content:space-between'},h('b',null,c.name),me?h('span',{class:'pill'},km(me,p).toFixed(1)+' km'):null),h('div',{class:'mute'},sportName(c.sport)+' · '+areaName(c.area)+' · '+c.price+' EGP'),c.maps&&/^https:\/\//.test(c.maps)?h('a',{href:c.maps,target:'_blank',rel:'noopener',onclick:e=>e.stopPropagation(),style:'color:var(--o);font-weight:800'},'Google Maps'):null)))}

// ----- coupons & plans (owner) -----
function couponsPage(){const f={code:'',pct:10,expires:''};const f2={name:'',price:'',note:''};const err=h('div',{class:'err'});const err2=h('div',{class:'err'});const mineC=S.coupons.filter(c=>c.ownerId===S.uid);const mineP=S.plans.filter(c=>c.ownerId===S.uid);
 return h('div',null,backBtn('home',t('home')),h('h1',null,t('x_coupons')),h('div',{class:'mute'},t('x_payNote')),
  h('div',{class:'card'},h('div',{class:'grid2'},field(t('x_code'),h('input',{dir:'ltr',maxlength:20,oninput:e=>f.code=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'')})),field('%',h('input',{type:'number',min:1,max:90,value:10,oninput:e=>f.pct=+e.target.value}))),field(t('x_expires'),h('input',{type:'date',min:today(),oninput:e=>f.expires=e.target.value})),err,
   h('button',{class:'btn',onclick:async()=>{if(f.code.length<3||!(f.pct>=1&&f.pct<=90))return err.textContent=t('required');try{await S.db.doc('coupons/'+uuid()).set({ownerId:S.uid,code:f.code,pct:f.pct,expires:f.expires,active:true,created:Date.now()});err.textContent='';render(true)}catch(e){err.textContent=t('error')}}},t('add'))),
  mineC.map(c=>h('div',{class:'card row',style:'justify-content:space-between'},h('div',null,h('b',{dir:'ltr'},c.code),' −'+c.pct+'%'+(c.expires?' · '+c.expires:'')),h('div',{class:'row'},h('button',{class:'chip'+(c.active?' on':''),onclick:()=>S.db.doc('coupons/'+c.id).update({active:!c.active})},c.active?t('x_active'):t('x_inactive')),h('button',{class:'btn out sm',onclick:()=>S.db.doc('coupons/'+c.id).delete()},t('del'))))))}

// ----- AI sports assistant -----
async function proposalGo(p){try{if(p.type==='court'){const c=S.courts.find(x=>x.id===p.courtId);if(!c)return alert(t('error'));await S.db.collection('bookings').add({courtId:c.id,courtName:c.name,ownerId:c.ownerId,playerId:S.uid,day:p.day,start:+p.start,dur:+p.dur,players:+p.players||1,status:'pending',created:Date.now()});go('bookings')}
  else{await S.db.doc('cbookings/'+uuid()).set({coachId:p.coachId,coachName:(S.profiles[p.coachId]||{}).name||'',playerId:S.uid,playerName:S.profile.name,day:p.day,start:+p.start,dur:+p.dur,note:'',status:'pending',created:Date.now()});go('sessions')}}catch(e){alert(ex(e))}}
function assistantPage(){const A=X.ai;const box=h('div',{style:'height:48vh;overflow:auto;border:2px solid var(--line);border-radius:16px;padding:8px;margin:10px 0'});const err=h('div',{class:'err'});
 const pref=S.aiprefs.find(x=>x.id===S.uid);const consent=!!(pref&&pref.consent);
 const draw=()=>{box.replaceChildren(bubble({role:'ai',text:t('x_aiHello')}),...A.msgs.map(m=>bubble({role:m.role==='user'?'user':'ai',text:m.text})),...(A.prop?[h('div',{class:'card sel'},h('b',null,t('x_proposal')),h('div',null,(A.prop.type==='court'?((S.courts.find(c=>c.id===A.prop.courtId)||{}).name||'')+' · ':((S.profiles[A.prop.coachId]||{}).name||'')+' · ')+fmtDate(A.prop.day)+' · '+hr(+A.prop.start)+' ('+A.prop.dur+'h)'),h('div',{class:'row',style:'margin-top:6px'},h('button',{class:'btn sm',onclick:()=>proposalGo(A.prop)},t('x_confirmBook')),h('button',{class:'btn out sm',onclick:()=>{A.prop=null;draw()}},t('x_dismiss'))))]:[]),...(A.busy?[h('div',{class:'mute',style:'padding:4px 8px'},t('aiTyping'))]:[]));box.scrollTop=box.scrollHeight};
 const inp=h('input',{placeholder:t('x_aiPh'),maxlength:800,style:'flex:1',onkeydown:e=>{if(e.key==='Enter')go2()}});
 const go2=async()=>{err.textContent='';const text=inp.value.trim();if(!text||A.busy)return;inp.value='';const hist=A.msgs.slice(-8);A.msgs.push({role:'user',text});A.busy=true;A.prop=null;draw();
  try{const r=await CB.sb.functions.invoke('sports-agent',{body:{message:text,history:hist}});let d=r&&r.data;if(r&&r.error&&!d){try{d=await r.error.context.json()}catch(e){}}
   if(d&&d.reply){A.msgs.push({role:'ai',text:d.reply});A.prop=d.proposal||null}else err.textContent=d&&d.error==='na'?t('x_aiNa'):d&&d.error==='off'?t('x_aiOff'):d&&d.error==='rate'?t('tooManyTries'):t('supportErr')}catch(e){err.textContent=t('supportErr')}A.busy=false;draw()};
 const ss=S.smart.filter(x=>x.uid===S.uid);
 const el=h('div',null,backBtn('home',t('home')),h('h1',null,t('x_assistant')),h('div',{class:'mute'},t('x_aiNote')),box,h('div',{class:'row',style:'flex-wrap:nowrap'},inp,h('button',{class:'btn',onclick:go2},t('supSend'))),err,
  h('div',{class:'card',style:'margin-top:10px'},h('label',null,h('input',{type:'checkbox',style:'width:auto;min-height:0',checked:consent,onchange:e=>S.db.doc('aiprefs/'+S.uid).set({uid:S.uid,consent:e.target.checked,at:Date.now()})}),' '+t('x_consent')),h('div',{class:'mute'},t('x_consentNote'))),
  ss.length?h('div',{class:'card'},h('b',null,t('x_smart')),ss.map(x=>h('div',{class:'row',style:'justify-content:space-between'},h('span',null,[x.sport?sportName(x.sport):'',x.area?areaName(x.area):'',x.note||''].filter(Boolean).join(' · ')||'—'),h('button',{class:'btn out sm',onclick:()=>S.db.doc('smartsearch/'+x.id).delete()},t('del'))))):null);
 draw();return el}
// ----- support: knowledge base, staff panel, richer ticket admin -----
function kbBox(){if(!S.kb.length)return null;return h('details',{class:'card'},h('summary',{style:'cursor:pointer;font-weight:900'},t('x_faq')),S.kb.map(k=>h('details',{style:'margin:6px 0'},h('summary',{style:'cursor:pointer'},k.q),h('div',{class:'mute'},k.a))))}
const TK=['open','escalated','in_progress','waiting','resolved','closed'];
const fmtDur=ms=>ms==null?'—':ms<3600000?Math.round(ms/60000)+' '+t('x_min'):(ms/3600000).toFixed(1)+' '+t('x_hour');
function ticketStats(ts){const fr=[];ts.forEach(T=>{const ms=T.messages||[];const u=ms.find(m=>m.role==='user'),a=ms.find(m=>m.role==='admin');if(u&&a&&a.at>=u.at)fr.push(a.at-u.at)});
 return{n:ts.length,esc:ts.filter(x=>x.status==='escalated').length,open:ts.filter(x=>['open','in_progress','waiting'].includes(x.status||'open')).length,done:ts.filter(x=>x.status==='resolved'||x.status==='closed').length,avg:fr.length?fr.reduce((s,x)=>s+x,0)/fr.length:null}}
function supportAdmin(){const rank=x=>x.status==='escalated'?0:(x.status==='open'||x.status==='in_progress')?1:x.status==='waiting'?2:3;const all=Object.values(S.tickets);const st=ticketStats(all);const f=X.tf||'';
 const ts=all.filter(x=>!f||(x.status||'open')===f).sort((a,b)=>rank(a)-rank(b)||(b.updated||0)-(a.updated||0));
 const head=h('div',null,h('div',{class:'stats'},[[st.n,t('x_tkAll')],[st.esc,t('x_tk_escalated')],[st.open,t('x_tk_open')],[st.done,t('x_tkDone')],[fmtDur(st.avg),t('x_firstResp')]].map(([n,l])=>h('div',{class:'stat'},h('b',null,n),h('span',null,l)))),
  h('div',{class:'row',style:'margin:8px 0'},['',...TK].map(k=>h('button',{class:'chip'+(f===k?' on':''),onclick:()=>{X.tf=k;render(true)}},k?t('x_tk_'+k):t('all')))));
 if(!ts.length)return h('div',null,head,empty(t('noTickets'),'check'));
 return h('div',null,head,ts.map(T=>{const R=AF.reply;const ms=T.messages||[];const id=T.userId;const nt=(S.tnotes[id]||{}).notes||[];
  const act=async(status,txt)=>{const m=[...ms];if(txt)m.push({role:'admin',text:txt,by:S.profile.name,at:Date.now()});try{await S.db.doc('tickets/'+id).update({messages:m,status,updated:Date.now()});R[id]='';render(true)}catch(e){alert(t('error'))}};
  const addNote=async()=>{const x=(AF.note[id]||'').trim();if(!x)return;try{await S.db.doc('tnotes/'+id).set({notes:[...nt,{by:S.profile.name,text:x,at:Date.now()}]});AF.note[id]=''}catch(e){alert(t('error'))}};
  const body=h('div',null,T.summary?h('div',{class:'mute',style:'margin:6px 0'},'📝 '+T.summary):null,ms.map(m=>bubble(m,T.name)),
   h('textarea',{rows:2,maxlength:1000,placeholder:t('supportPh'),style:'width:100%',oninput:e=>R[id]=e.target.value},R[id]||''),
   h('div',{class:'row',style:'margin-top:6px'},h('button',{class:'btn sm',onclick:()=>{const x=(R[id]||'').trim();if(x)act('in_progress',x)}},t('reply')),h('button',{class:'btn out sm',onclick:()=>{const x=(R[id]||'').trim();act('waiting',x)}},t('x_askUser')),
    T.status!=='resolved'?h('button',{class:'btn out sm',onclick:()=>act('resolved',(R[id]||'').trim())},t('markSolved')):null,T.status!=='closed'?h('button',{class:'btn out sm',onclick:()=>act('closed','')},t('x_closeT')):null),
   h('div',{class:'card',style:'box-shadow:none;margin-top:8px'},h('b',null,'🔒 '+t('x_internal')),nt.map(n=>h('div',{class:'mute'},n.by+': '+n.text)),h('textarea',{rows:2,maxlength:500,style:'width:100%',oninput:e=>AF.note[id]=e.target.value},AF.note[id]||''),h('button',{class:'btn out sm',onclick:addNote},t('add'))));
  const hd=h('div',{class:'row',style:'justify-content:space-between'},h('b',null,(T.no?'#'+T.no+' · ':'')+T.name+(T.username?' @'+T.username:'')),ticketPill(T));
  if(T.status==='escalated')return h('div',{class:'card sel'},hd,body);
  const d=h('details',{class:'card'});d.append(h('summary',{style:'cursor:pointer'},hd),body);return d}))}
function staffPanel(){return h('div',null,backBtn('home',t('home')),h('h1',null,t('x_staffPanel')),supportAdmin())}

// ----- admin: real dashboard + AI controls, staff, knowledge base, reports, payments -----
const cnt=(a,f)=>a.reduce((m,x)=>{const k=f(x);m[k]=(m[k]||0)+1;return m},{});
function adminDash(){const P=Object.values(S.profiles);const roles=cnt(P,p=>p.role);const bs=cnt(S.bookings,b=>b.status);const cs=cnt(S.cbookings,b=>b.status);const tks=cnt(Object.values(S.tickets),x=>x.status||'open');
 const days=Array.from({length:14},(_,i)=>addDays(today(),i-13));const perDay=days.map(d=>S.bookings.filter(b=>b.created&&new Date(b.created).toLocaleDateString('en-CA')===d).length);const mx=Math.max(1,...perDay);
 const sp=Object.entries(cnt(S.bookings,b=>{const c=S.courts.find(x=>x.id===b.courtId);return c?c.sport:'?'})).sort((a,b)=>b[1]-a[1]).slice(0,5);
 const minors=P.filter(isMinor).length;const apprC=S.courts.filter(c=>S.approvals[c.id]&&S.approvals[c.id].status==='approved').length;
 const card=(n,l)=>h('div',{class:'stat'},h('b',null,n),h('span',null,l));
 return h('div',null,h('h2',null,t('x_dash')),h('div',{class:'stats'},card(P.length,t('users')),card((roles.player||0)+' / '+(roles.owner||0)+' / '+(roles.coach||0),t('x_rolesPOC')),card(apprC+'/'+S.courts.length,t('x_courtsAppr')),card(S.bookings.length,t('bookings')),card(S.cbookings.length,t('x_sessions')),card(S.trials.length+' / '+S.tapps.length,t('x_trialsApps')),card(S.matches.length,t('x_matches')),card(minors,t('x_minors')),card(S.reports.filter(r=>r.status!=='done').length,t('x_openReports'))),
  h('div',{class:'card'},h('b',null,t('x_bookByStatus')+': '),Object.entries(bs).map(([k,v])=>stT(k)+' '+v).join(' · ')||'—',h('div',{class:'mute'},t('x_sessions')+': '+(Object.entries(cs).map(([k,v])=>stT(k)+' '+v).join(' · ')||'—')),h('div',{class:'mute'},t('x_tickets')+': '+(Object.entries(tks).map(([k,v])=>t('x_tk_'+k)+' '+v).join(' · ')||'—'))),
  h('div',{class:'card'},h('b',null,t('x_last14')),h('div',{class:'spark',dir:'ltr'},days.map((d,i)=>h('div',{class:'sp1',title:d+': '+perDay[i]},h('em',null,perDay[i]||''),h('div',{class:'bar',style:'height:'+Math.max(3,Math.round(perDay[i]/mx*80))+'px;width:100%'}),h('span',null,d.slice(8)))))),
  sp.length?h('div',{class:'card'},h('b',null,t('x_topSports')+': '),sp.map(([k,v])=>sportName(k)+' '+v).join(' · ')):null)}
function adminX(part){const aiOn=!(S.settings.ai&&S.settings.ai.enabled===false);const users=Object.values(S.profiles).filter(p=>p.id!==S.uid);const staffIds=new Set(S.staffList.map(x=>x.id));const F=AF.kb;let pick='';
 const audits=S.audit.slice().sort((a,b)=>b.at-a.at).slice(0,15);
 const B={ai:[h('h2',null,t('x_aiCtl')),h('div',{class:'card'},h('div',{class:'row',style:'justify-content:space-between'},h('b',null,t('x_aiSwitch')+': '+(aiOn?t('x_on'):t('x_off'))),h('button',{class:'btn '+(aiOn?'out':''),onclick:()=>S.db.doc('settings/ai').set({enabled:!aiOn,at:Date.now()})},aiOn?t('x_turnOff'):t('x_turnOn'))),h('div',{class:'mute'},t('x_aiKeyNote')),
   h('details',null,h('summary',{style:'cursor:pointer;font-weight:800'},t('x_audit')),audits.map(a=>h('div',{class:'mute',style:'font-size:12px'},new Date(a.at).toLocaleString(lang==='ar'?'ar-EG':'en-GB')+' · '+a.fn+' · '+((S.profiles[a.uid]||{}).name||a.uid.slice(0,6))+' · '+(a.tool||a.kind||'ok')))))],pay:[h('h2',null,t('x_payments')),h('div',{class:'card'},h('b',null,t('x_payCash')),h('div',{class:'mute'},t('x_payNo')))],st:[h('h2',null,t('x_staff')),h('div',{class:'card'},h('div',{class:'mute'},t('x_staffNote')),S.staffList.map(s=>h('div',{class:'row',style:'justify-content:space-between'},h('span',null,((S.profiles[s.id]||{}).name||s.id)),h('button',{class:'btn out sm',onclick:()=>S.db.doc('staff/'+s.id).delete()},t('del')))),
   h('div',{class:'row',style:'flex-wrap:nowrap;margin-top:6px'},h('select',{onchange:e=>pick=e.target.value},[['','—'],...users.filter(u=>!staffIds.has(u.id)).map(u=>[u.id,u.name+(u.username?' @'+u.username:'')])].map(([v,l])=>h('option',{value:v},l))),h('button',{class:'btn',onclick:()=>pick&&S.db.doc('staff/'+pick).set({at:Date.now()})},t('add'))))],kb:[h('h2',null,t('x_kb')),h('div',{class:'card'},S.kb.map(k=>h('div',{class:'row',style:'justify-content:space-between'},h('span',null,k.q),h('button',{class:'btn out sm',onclick:()=>S.db.doc('kb/'+k.id).delete()},t('del')))),
   field(t('x_question'),h('input',{value:F.q,oninput:e=>F.q=e.target.value})),field(t('x_answer'),h('textarea',{rows:2,oninput:e=>F.a=e.target.value},F.a)),h('button',{class:'btn',onclick:async()=>{if(!F.q.trim()||!F.a.trim())return;await S.db.doc('kb/'+uuid()).set({q:F.q.trim(),a:F.a.trim(),at:Date.now()});AF.kb={q:'',a:''};render(true)}},t('add')))],rp:[h('h2',null,t('x_reports')),S.reports.length?S.reports.slice().sort((a,b)=>b.at-a.at).map(r=>h('div',{class:'card'+(r.status==='done'?'':' sel')},h('b',null,(r.byName||'')+' → '+(r.targetName||'')),h('div',null,r.reason),
   (r.excerpt||[]).length?h('details',null,h('summary',{style:'cursor:pointer'},t('x_excerpt')),r.excerpt.map(m=>h('div',{class:'mute'},(m.from==='reporter'?t('x_reporter'):t('x_other'))+': '+m.text))):null,
   h('div',{class:'row',style:'margin-top:6px'},r.status!=='done'?h('button',{class:'btn sm',onclick:()=>S.db.doc('reports/'+r.id).update({status:'done'})},t('markSolved')):null,
    h('button',{class:'btn out sm',onclick:()=>decide('block_'+r.target,'blocked')},t('x_blockUser')),h('button',{class:'btn out sm',onclick:()=>S.db.doc('reports/'+r.id).delete()},t('del'))))):empty(t('nobody'),'check')]};
 return h('div',null,B[part])}

// ----- home tiles + routing -----
function xTiles(){const p=S.profile;const unreadChats=new Set(S.msgs.filter(m=>m.to===S.uid&&m.at>lastRead(m.from)).map(m=>m.from)).size;
 const T=(ic,lb,v,b)=>h('button',{class:'tile',onclick:()=>go(v)},ico(ic),h('span',null,lb+' ',b?h('span',{class:'badge'},b):null));
 return h('div',{class:'xt'},T('target',t('x_trials'),'trials'),T('ball',t('x_matches'),'matches'),T('chat',t('x_chats'),'chats',unreadChats),T('pinmap',t('x_map'),'map'),
  p.role!=='owner'?T('clock',t('x_sessions'),'sessions',p.role==='coach'?S.cbookings.filter(b=>b.coachId===S.uid&&b.status==='pending').length:0):T('cash',t('x_coupons'),'coupons'),p.role==='coach'?T('cal',t('cs_title'),'schedule'):null,S.isStaff?T('shield',t('x_staffPanel'),'staff'):null)}

// ----- coach: my schedule (see booked hours, close hours/days) -----
const CS={day:''};
Object.assign(D.ar,{cs_title:'جدولي',cs_day:'ساعات اليوم',cs_sess:'جلساتك في اليوم ده',cs_none:'مفيش جلسات في اليوم ده'});Object.assign(D.en,{cs_title:'My schedule',cs_day:'Hours of the day',cs_sess:'Your sessions that day',cs_none:'No sessions that day'});
function coachSchedule(){const p=S.profile;if(p.role!=='coach')return h('div',null,t('loading'));if(!CS.day||CS.day<today())CS.day=today();
 const me=()=>S.profiles[S.uid]||p;const av=()=>me().avail||{};
 const save=async patch=>{const next={...av(),...patch};if(S.profiles[S.uid])S.profiles[S.uid].avail=next;p.avail=next;render(true);try{await S.db.doc('profiles/'+S.uid).update({avail:next})}catch(e){alert(t('error'))}};
 const toggle=x=>{const list=(Array.isArray(av().blocked)?av().blocked:[]).filter(b=>b.day>=today());const has=list.some(b=>b.day===CS.day&&b.start<=x&&x<b.start+(b.dur||1));
  save({blocked:has?list.filter(b=>!(b.day===CS.day&&b.start<=x&&x<b.start+(b.dur||1))):[...list,{day:CS.day,start:x,dur:1}]})};
 const A=av();const wk=(A.days||[]).includes(dow(CS.day));const closed=(A.closed||[]).includes(CS.day)||!!A.days&&!wk;
 const day=h('div',{class:'card'},h('h3',null,t('cs_day')),
  field(t('date'),h('input',{type:'date',min:today(),value:CS.day,oninput:e=>{if(e.target.value){CS.day=e.target.value;render(true)}}})),
  h('div',{class:'mute',style:'margin:2px 0 6px'},t('p_blockHint')),
  closed?h('div',{class:'err'},t('p_closedDay')):null,
  slotGrid({kind:'coach',ref:S.uid,day:CS.day,from:A.from??6,to:A.to??23,sel:null,dur:1,closed,edit:true,onPick:toggle}),
  h('div',{class:'lg'},h('span',null,h('i'),t('p_free')),h('span',null,h('i',{class:'b'}),t('p_busy')),h('span',null,h('i',{class:'k'}),t('p_blocked'))));
 const inp=h('input',{type:'date',min:today()});
 const cl=h('div',{class:'card'},h('h3',null,t('closedDays')),h('div',{class:'row'},(A.closed||[]).filter(d=>d>=today()).map(d=>h('span',{class:'chip on',onclick:()=>save({closed:(A.closed||[]).filter(x=>x!==d)})},fmtDate(d)+' ×'))),
  inp,h('button',{class:'btn',style:'margin-top:8px',onclick:()=>{if(!inp.value||(A.closed||[]).includes(inp.value))return;save({closed:[...(A.closed||[]).filter(d=>d>=today()),inp.value]})}},t('closeDay')));
 const sess=S.cbookings.filter(b=>b.coachId===S.uid&&b.day===CS.day&&(b.status==='pending'||b.status==='approved')).sort((a,b)=>a.start-b.start);
 return h('div',null,h('h1',null,t('cs_title')),coachAvail(),day,
  h('div',{class:'card'},h('h3',null,t('cs_sess')),sess.length?sess.map(sessionCard):h('div',{class:'mute'},t('cs_none'))),cl)}
function xRoute(v){switch(v){case'calendar':return calendarPage();case'coachbook':return coachBook();case'sessions':return sessions();case'user':return userPage();case'report':return reportPage();case'chats':return chatsPage();case'chat':return chatPage();case'notifs':return notifsPage();
 case'trials':return trials();case'addtrial':return addTrial();case'trial':return trialPage();case'matches':return matches();case'addmatch':return addMatch();case'map':return mapPage();case'coupons':return couponsPage();case'staff':return S.isStaff?staffPanel():null;case'themes':return themesPage();case'schedule':return coachSchedule()}return null}

AF.note={};AF.kb={q:'',a:''};

