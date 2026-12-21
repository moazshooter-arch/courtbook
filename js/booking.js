// ===== P2P payment (Vodafone Cash / InstaPay) + 3-step booking wizard =====
const PAYF={vf:null,ip:null};
const payKey=m=>m==='vodafone'?'payVf':'payIp';
const payName=m=>m==='vodafone'?'Vodafone Cash':m==='instapay'?'InstaPay':t('p_cash');
function copyBtn(txt){const b=h('button',{type:'button',class:'btn out sm'},t('p_copy'));b.onclick=()=>{try{navigator.clipboard.writeText(txt).then(()=>{b.textContent=t('p_copied')})}catch(e){}};return b}
function payInfoCard(){const p=S.profile;if(p.role!=='owner'&&p.role!=='coach')return null;if(PAYF.vf===null){PAYF.vf=p.payVf||'';PAYF.ip=p.payIp||''}
 const msg=h('div',{class:'mute'});
 return h('div',{class:'card'},h('h3',null,t('p_myPay')),h('div',{class:'mute'},t('p_myPayHint')),
  field('Vodafone Cash',h('input',{dir:'ltr',inputmode:'numeric',maxlength:11,value:PAYF.vf,placeholder:'01xxxxxxxxx',oninput:e=>PAYF.vf=e.target.value.trim()})),
  field('InstaPay',h('input',{dir:'ltr',maxlength:40,value:PAYF.ip,placeholder:'name@instapay',oninput:e=>PAYF.ip=e.target.value.trim()})),msg,
  h('button',{class:'btn sm',style:'margin-top:10px',onclick:async()=>{msg.className='err';if(PAYF.vf&&!/^01[0125][0-9]{8}$/.test(PAYF.vf))return msg.textContent=t('p_badVf');if(PAYF.ip&&!/^[A-Za-z0-9._-]{2,40}(@[A-Za-z0-9.-]{2,20})?$/.test(PAYF.ip))return msg.textContent=t('p_badIp');
   try{await S.db.doc('profiles/'+S.uid).update({payVf:PAYF.vf,payIp:PAYF.ip});msg.className='mute';msg.textContent=t('p_saved')}catch(e){msg.textContent=ex(e)}}},t('p_save')))}
const busyAtSlots=(o,x)=>S.slots.some(s=>s.kind===o.kind&&s.ref===o.ref&&s.day===o.day&&s.start<=x&&x<s.start+s.dur&&(+s.unit||1)===o.unit);
function slotGrid(o){const g=h('div',{class:'sg'});if(!o.day)return h('div',{class:'mute'},t('p_pickDay'));
 for(let x=o.from;x<o.to;x++){const past=o.day<today()||(o.day===today()&&x<=nowH())||o.closed;
  const booked=!past&&(o.unit?busyAtSlots(o,x):S.slots.some(s=>s.kind===o.kind&&s.ref===o.ref&&s.day===o.day&&s.start<=x&&x<s.start+s.dur));
  const blk=!past&&!booked&&blockedAt(o.ref,o.day,x);const busy=booked||blk;
  const on=o.sel!=null&&x>=o.sel&&x<o.sel+o.dur;
  const short=!past&&!busy&&!o.view&&!o.edit&&o.fits&&!o.fits(x);
  const b=h('button',{type:'button',class:'sl'+(booked?' busy':blk?' blk':past?' past':short?' short':'')+(on?' on':'')+((o.view&&!o.edit)?' view':''),disabled:booked||past||short||(blk&&!o.edit)||(!!o.view&&!o.edit),'aria-pressed':on?'true':'false'},h('span',{class:'num'},hr(x)),h('small',null,booked?t('p_busy'):blk?t('p_blocked'):past?t('p_na'):short?t('p_short'):on?t('p_sel'):t('p_free')));
  b.onclick=()=>o.onPick&&o.onPick(x);g.append(b)}
 return g}
const AV={day:''};
function availCard(c,edit){const box=h('div');if(!AV.day||AV.day<today())AV.day=today();
 const cur=()=>S.courts.find(x=>x.id===c.id)||c;
 const toggle=async x=>{const k=cur();const list=(Array.isArray(k.blocked)?k.blocked:[]).filter(b=>b.day>=today());const has=list.some(b=>b.day===AV.day&&b.start<=x&&x<b.start+(b.dur||1));
  const next=has?list.filter(b=>!(b.day===AV.day&&b.start<=x&&x<b.start+(b.dur||1))):[...list,{day:AV.day,start:x,dur:1}];
  k.blocked=next;draw();try{await S.db.doc('courts/'+c.id).update({blocked:next})}catch(e){alert(t('error'))}};
 const draw=()=>{const closed=(cur().closed||[]).includes(AV.day);box.replaceChildren(...[field(t('date'),h('input',{type:'date',min:today(),value:AV.day,oninput:e=>{if(e.target.value){AV.day=e.target.value;draw()}}})),edit?h('div',{class:'mute',style:'margin:2px 0 6px'},t('p_blockHint')):null,closed?h('div',{class:'err'},t('p_closedDay')):null,
  slotGrid({kind:'court',ref:c.id,day:AV.day,from:8,to:24,sel:null,dur:1,closed,view:!edit,edit:!!edit,onPick:edit?toggle:null}),h('div',{class:'lg'},h('span',null,h('i'),t('p_free')),h('span',null,h('i',{class:'b'}),t('p_busy')),h('span',null,h('i',{class:'k'}),t('p_blocked')))].filter(Boolean))};
 draw();return h('div',{class:'card'},h('h3',null,t('p_avail')),box)}
function wizard(cfg){
 const pre=cfg.pre||{};const W={step:1,unit:+pre.unit||1,day:pre.day||'',start:pre.start!=null?+pre.start:null,dur:1,pl:1,coupon:'',note:'',method:null,receipt:null,rurl:null,busy:false,done:false};
 const minDay=cfg.kind==='court'?addDays(today(),1):today(),maxDay=cfg.kind==='court'?addDays(today(),7):'';const U=()=>cfg.units>1?W.unit:0;
 const avail=m=>m==='cash'||!!(cfg.ownerProf&&cfg.ownerProf[payKey(m)]);
 W.method=['vodafone','instapay','cash'].find(avail);
 const box=h('div'),msg=h('div',{class:'err'});S.editing=true;
 const rate=x=>+cfg.rate(x)||0;const total=()=>{let v=0;for(let i=0;i<W.dur;i++)v+=rate(W.start+i);return v};
 const freeRun=()=>{if(W.start==null)return false;for(let i=0;i<W.dur;i++){const x=W.start+i;if(x>=cfg.to||busyAt(cfg.kind,cfg.ref,W.day,x,U()))return false}return true};
 const runFree=(x,d)=>{for(let i=0;i<d;i++){const y=x+i;if(y>=cfg.to||(W.day===today()&&y<=nowH())||busyAt(cfg.kind,cfg.ref,W.day,y,U()))return false}return true};
 const dayOK=()=>!!W.day&&W.day>=minDay&&(!maxDay||W.day<=maxDay)&&!(cfg.closed&&cfg.closed(W.day))&&(!cfg.days||cfg.days.includes(dow(W.day)));
 if(!W.day){for(let i=0;i<60;i++){const d=addDays(minDay,i);if(maxDay&&d>maxDay)break;W.day=d;if(dayOK()){let any=false;for(let x=cfg.from;x<cfg.to;x++){if(runFree(x,1)){any=true;break}}if(any)break}W.day=''}}
 const stepper=()=>h('div',{class:'stp'},[t(cfg.kind==='court'?'p_s1c':'p_s1k'),t('p_s2'),t(cfg.kind==='court'?'p_confirm':'p_s3')].map((l,i)=>h('div',{class:W.step===i+1?'on':W.step>i+1?'done':''},h('i',null,W.step>i+1?'✓':String(i+1)),h('span',null,l))));
 const nav=(nextFn,nextLbl,showBack)=>h('div',{class:'row',style:'margin-top:14px;flex-wrap:nowrap'},showBack?h('button',{type:'button',class:'btn out',style:'flex:0 0 auto',onclick:()=>{msg.textContent='';W.step--;draw()}},t('p_back')):null,h('button',{type:'button',class:'btn',style:'flex:1',onclick:nextFn},nextLbl));
 const step1=()=>h('div',null,cfg.summary,
  cfg.players?field(t('p_players'),h('input',{type:'number',min:1,max:20,value:W.pl,oninput:e=>W.pl=+e.target.value})):null,
  cfg.coupon?field(t('x_coupon'),h('input',{dir:'ltr',maxlength:20,placeholder:'CODE',value:W.coupon,oninput:e=>W.coupon=e.target.value})):null,
  cfg.note?field(t('x_note'),h('textarea',{maxlength:300,value:W.note,oninput:e=>W.note=e.target.value})):null,msg,
  nav(()=>{msg.textContent='';if(cfg.players&&!(W.pl>=1&&W.pl<=20))return msg.textContent=t('needPlayers');W.step=2;draw()},t('p_next'),false));
 const step2=()=>{const ok=dayOK();const sel=W.start!=null&&freeRun();
  return h('div',null,
   field(t('date'),h('input',{type:'date',min:minDay,max:maxDay||undefined,value:W.day,oninput:e=>{if(!e.target.value)return;W.day=e.target.value;W.start=null;msg.textContent='';draw()}}),maxDay?h('div',{class:'mute'},t('p_window')):null),
   cfg.units>1?field(t('unitPick'),h('div',{class:'seg'},Array.from({length:cfg.units},(_,i)=>i+1).map(u=>h('button',{type:'button',class:'segb'+(W.unit===u?' on':''),'aria-pressed':W.unit===u?'true':'false',onclick:()=>{W.unit=u;if(!freeRun())W.start=null;msg.textContent='';draw()}},t('unitL')+' '+u)))):null,
   field(t('dur'),h('div',{class:'seg'},(cfg.kind==='court'?[1,2,3]:[1,2]).map(x=>h('button',{type:'button',class:'segb'+(W.dur===x?' on':''),'aria-pressed':W.dur===x?'true':'false',onclick:()=>{W.dur=x;if(!freeRun())W.start=null;msg.textContent='';draw()}},x===1?t('p_h1'):x===2?t('p_h2'):t('p_h3'))))),
   ok?h('div',null,h('b',null,t('p_pickTime')),slotGrid({kind:cfg.kind,ref:cfg.ref,unit:U(),day:W.day,from:cfg.from,to:cfg.to,sel:W.start,dur:W.dur,closed:cfg.closed&&cfg.closed(W.day),fits:x=>runFree(x,W.dur),onPick:x=>{const keep=W.start;W.start=x;if(!freeRun()){W.start=keep;msg.textContent=t('p_notFree');return}msg.textContent='';draw()}}),
    h('div',{class:'lg'},h('span',null,h('i'),t('p_free')),h('span',null,h('i',{class:'b'}),t('p_busy')),h('span',null,h('i',{class:'s'}),t('p_sel')))):h('div',{class:'err'},cfg.closed&&cfg.closed(W.day)?t('p_closedDay'):t('p_badDay')),
   sel?h('div',{class:'card',style:'margin:12px 0 0'},h('div',{class:'row',style:'justify-content:space-between;flex-wrap:nowrap'},h('b',{class:'num',style:'direction:ltr'},hr(W.start)+' → '+hr(W.start+W.dur)),h('span',{class:'price'},(total()?total()+' EGP':'—')))):null,
   msg,nav(()=>{if(!dayOK())return msg.textContent=t('p_badDay');if(W.start==null||!freeRun())return msg.textContent=t('p_pickSlot');msg.textContent='';W.step=3;draw()},t('p_next'),true))};
 const methodBtn=m=>{const ok=avail(m);const sub=m==='cash'?t('p_cashSub'):ok?'':t('p_notSet');return h('button',{type:'button',class:'pm'+(W.method===m?' on':''),disabled:!ok,onclick:()=>{W.method=m;msg.textContent='';draw()}},h('span',{class:'dot'}),h('span',null,payName(m),sub?h('small',null,sub):null))};
 const LATER=cfg.kind==='court';
 const step3=()=>{const tot=total();const m=LATER?'cash':W.method;const val=m!=='cash'&&cfg.ownerProf?cfg.ownerProf[payKey(m)]:'';
  const fileIn=h('input',{type:'file',accept:'image/*',hidden:true,onchange:async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;msg.textContent='';try{W.receipt=await upload(f,true);W.rurl=URL.createObjectURL(f);draw()}catch(x){msg.textContent=t('error')}}});
  return h('div',null,
   h('div',{class:'card',style:'margin:0 0 12px'},h('dl',{class:'sum',style:'margin:0'},h('dt',null,cfg.title),h('dd',null,''),h('dt',null,t('date')),h('dd',null,fmtDate(W.day)),h('dt',null,t('start')),h('dd',{class:'num'},hr(W.start)+' → '+hr(W.start+W.dur)),cfg.units>1?[h('dt',null,t('unitL')),h('dd',null,W.unit)]:null,cfg.players?[h('dt',null,t('p_players')),h('dd',null,W.pl)]:null),
    h('div',{class:'total'},h('span',null,t('p_total')+(W.coupon.trim()?' ('+t('p_est')+')':'')),h('b',{class:'num'},tot?tot+' EGP':'—')),W.coupon.trim()?h('div',{class:'mute'},t('p_couponNote')):null),
   bookerCard(),LATER?h('div',{class:'warnbox'},h('b',null,t('payAfter')),h('div',{class:'mute'},t('payAfterNote')),tot?h('div',{class:'mute',style:'margin-top:6px'},t('plan_half')+': '+Math.ceil(tot/2)+' EGP · '+t('plan_full')+': '+tot+' EGP'):null):h('b',null,t('p_method')),LATER?null:['vodafone','instapay','cash'].map(methodBtn),
   !LATER&&m!=='cash'?h('div',null,h('div',{class:'paybox'},h('div',{class:'mute'},t('p_sendTo')+' · '+payName(m)),h('div',{class:'row',style:'justify-content:space-between;flex-wrap:nowrap'},h('span',{class:'num'},val),copyBtn(val)),tot?h('div',{class:'mute'},t('p_amount')+': '+tot+' EGP'):null),
    h('label',null,t('p_receipt')),W.receipt?h('div',null,h('img',{class:'rc',src:W.rurl,alt:''}),h('button',{type:'button',class:'btn out sm',style:'margin-top:8px',onclick:()=>fileIn.click()},'✎')):h('div',{class:'drop',onclick:()=>fileIn.click()},ico('plus'),t('p_receiptHint')),fileIn,h('div',{class:'mute',style:'margin-top:8px'},t('p_noteP2P'))):null,msg,
   nav(async()=>{msg.textContent='';if(!isEg(S.profile.phone||''))return msg.textContent=t('x_e_phone_required');if(!S.profile.photo)return msg.textContent=t('n_needPhoto');if(m!=='cash'&&!W.receipt)return msg.textContent=t('p_needReceipt');if(W.busy)return;W.busy=true;draw();
     try{await cfg.submit({day:W.day,start:W.start,dur:W.dur,pl:W.pl,coupon:(W.coupon||'').trim().toUpperCase(),note:(W.note||'').slice(0,300),method:m,unit:W.unit,receipt:m!=='cash'?W.receipt:null});W.done=true;W.busy=false;draw()}
     catch(e){W.busy=false;W.step=ex(e)===t('x_e_slot_taken')?2:3;draw();msg.textContent=ex(e)}},W.busy?t('p_sending'):t('p_confirm'),true))};
 const done=()=>{const tot=total();const wa=cfg.phone&&/^01[0125][0-9]{8}$/.test(cfg.phone)?'https://wa.me/20'+cfg.phone.slice(1)+'?text='+encodeURIComponent(t('p_waMsg')+'\n'+cfg.title+'\n'+W.day+' '+hr(W.start)+' → '+hr(W.start+W.dur)+(tot?'\n'+tot+' EGP':'')+'\n'+payName(W.method)):null;
  setTimeout(()=>window.CBfx&&CBfx.confetti(),250);
  return h('div',{style:'text-align:center'},mascot({size:104,cls:'rb-hello rb-done'}),h('div',{class:'ok-big'},'✓'),h('h2',{style:'margin:0 0 6px'},t('p_doneT')),h('div',{class:'mute'},LATER?t('p_doneLater'):W.method==='cash'?t('p_doneCash'):t('p_doneP2P')),
   wa?h('a',{class:'btn full',style:'margin-top:16px',href:wa,target:'_blank',rel:'noopener'},ico('wa'),t('p_wa')):null,h('button',{class:'btn out full',style:'margin-top:10px',onclick:()=>{S.wzRefresh=null;S.editing=false;cfg.after()}},t('p_myBookings')))};
 function draw(){box.replaceChildren(W.done?done():h('div',null,stepper(),W.step===1?step1():W.step===2?step2():step3()))}
 S.wzRefresh=()=>{if(!box.isConnected){S.wzRefresh=null;return}if(W.step===2&&!W.done){if(W.start!=null&&!freeRun()){W.start=null;msg.textContent=t('x_e_slot_taken')}draw()}};
 if(cfg.jump&&dayOK()&&freeRun())W.step=3;
 draw();return h('div',{class:'card',id:'wz'},h('h3',null,t('book')),box)}
const PAYUI={open:{},method:{},plan:{},rc:{},url:{}};
function courtTotal(b){const c=S.courts.find(x=>x.id===b.courtId)||{};let v=0;for(let i=0;i<(+b.dur||1);i++){const x=(+b.start||0)+i;v+=(c.eve&&x>=18?+c.eve:+c.price)||0}const d=+b.discountPct||0;return Math.round(v*(100-d)/100)}
const payInfo=b=>{if(!b.payPlan)return null;const tot=+b.payTotal||courtTotal(b);return h('dl',{class:'sum',style:'margin:6px 0 0'},h('dt',null,t('payTotalL')),h('dd',{class:'num'},tot+' EGP'),h('dt',null,t('plan_'+b.payPlan)),h('dd',{class:'num'},(+b.payAmount||0)+' EGP'),+b.payRest>0?[h('dt',null,t('payRestL')),h('dd',{class:'num'},b.payRest+' EGP')]:null)};
function playerPay(b){const ps=b.payStatus||'unpaid';const m=b.payMethod==='cash'?'':(b.payMethod||'');
 if(ps==='paid')return h('div',null,h('div',{class:'pay'},h('span',{class:'pill ok'},t('p_paid')),m?h('b',null,payName(m)):null),payInfo(b));
 if(ps==='receipt_pending')return h('div',null,h('div',{class:'pay'},h('span',{class:'pill wait'},t('p_awaitConfirm')),m?h('b',null,payName(m)):null,b.receipt?h('button',{class:'btn out sm',onclick:()=>openPrivate(b.receipt)},t('p_viewReceipt')):null),payInfo(b));
 if(b.status!=='approved')return b.status==='pending'?h('div',{class:'mute'},t('payWaitApproval')):null;
 const owner=S.profiles[b.ownerId]||{};const opts=['vodafone','instapay'].filter(k=>owner[payKey(k)]);
 if(!PAYUI.open[b.id])return h('div',null,h('div',{class:'mute'},t('payApprovedHint')),h('button',{class:'btn sm',style:'margin-top:8px',onclick:()=>{PAYUI.open[b.id]=true;PAYUI.method[b.id]=opts[0]||'';PAYUI.plan[b.id]='half';render(true)}},t('payNow')));
 const k=PAYUI.method[b.id];const val=k?owner[payKey(k)]:'';const tot=courtTotal(b);const half=Math.ceil(tot/2);const plan=PAYUI.plan[b.id]||'half';const amt=plan==='full'?tot:half;const rest=tot-amt;
 const fileIn=h('input',{type:'file',accept:'image/*',hidden:true,onchange:async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{PAYUI.rc[b.id]=await upload(f,true);PAYUI.url[b.id]=URL.createObjectURL(f);render(true)}catch(x){alert(t('error'))}}});
 return h('div',{class:'card',style:'box-shadow:none;margin:8px 0 0'},
  h('b',null,t('payPlanQ')),h('div',{class:'row',style:'margin:8px 0'},['half','full'].map(p=>h('button',{type:'button',class:'chip'+(plan===p?' on':''),onclick:()=>{PAYUI.plan[b.id]=p;render(true)}},t('plan_'+p)+' · '+(p==='full'?tot:half)+' EGP'))),
  rest>0?h('div',{class:'mute'},t('payRestL')+': '+rest+' EGP'):null,
  opts.length?h('div',null,h('div',{class:'row',style:'margin:8px 0'},opts.map(o=>h('button',{type:'button',class:'chip'+(k===o?' on':''),onclick:()=>{PAYUI.method[b.id]=o;render(true)}},payName(o)))),
   h('div',{class:'paybox'},h('div',{class:'mute'},t('p_sendTo')+' · '+payName(k)),h('div',{class:'row',style:'justify-content:space-between;flex-wrap:nowrap'},h('span',{class:'num',dir:'ltr'},val),copyBtn(val)),h('div',{class:'mute'},t('p_amount')+': '+amt+' EGP')),
   h('label',null,t('p_receipt')),PAYUI.rc[b.id]?h('img',{class:'rc',src:PAYUI.url[b.id],alt:''}):h('div',{class:'drop',onclick:()=>fileIn.click()},ico('plus'),t('p_receiptHint')),fileIn,
   h('button',{class:'btn full',style:'margin-top:10px',disabled:!PAYUI.rc[b.id]||!k,onclick:()=>S.db.doc('bookings/'+b.id).update({payMethod:k,payPlan:plan,payStatus:'receipt_pending',receipt:PAYUI.rc[b.id]}).then(()=>{delete PAYUI.open[b.id]}).catch(e=>alert(ex(e)))},t('paySend'))):h('div',{class:'warnbox'},t('p_notSet')),
  h('button',{class:'btn out sm',style:'margin-top:8px',onclick:()=>{delete PAYUI.open[b.id];render(true)}},t('p_back')))}
function payRow(b,col,ownerSide){if(col==='bookings'&&!ownerSide)return playerPay(b);const m=(col==='bookings'&&b.payMethod==='cash')?'':(b.payMethod||'');const ps=b.payStatus||'unpaid';
 if(col==='bookings'&&!m){if(b.status!=='approved')return null;return h('div',null,h('div',{class:'pay'},h('span',{class:'pill wait'},t('p_unpaid')),h('span',{class:'mute'},t('payDeadline'))),h('div',{class:'mute'},t('payTotalL')+': ',h('bdi',null,courtTotal(b)+' EGP')))}
 if(m==='cash')return h('div',{class:'mute'},t('cash'));
 const row=h('div',{class:'pay'},h('span',{class:'pill '+(ps==='paid'?'ok':'wait')},ps==='paid'?t('p_paid'):ps==='receipt_pending'?t('p_awaitConfirm'):t('p_unpaid')),h('b',null,payName(m)));
 if(ownerSide){const set=v=>S.db.doc(col+'/'+b.id).update({payStatus:v}).catch(e=>alert(ex(e)));
  if(b.receipt)row.append(h('button',{class:'btn out sm',onclick:()=>openPrivate(b.receipt)},t('p_viewReceipt')));
  row.append(ps!=='paid'?h('button',{class:'btn sm',onclick:()=>set('paid')},t('p_confirmPaid')):h('button',{class:'btn out sm',onclick:()=>set('receipt_pending')},t('p_undoPaid')))}
 return col==='bookings'?h('div',null,row,payInfo(b)):row}
function courtWizard(c,owner,pre,jump){return wizard({kind:'court',ref:c.id,title:c.name,pre,from:8,to:24,rate:x=>(c.eve&&x>=18?+c.eve:+c.price)||0,closed:d=>(c.closed||[]).includes(d),players:true,coupon:true,ownerProf:owner,phone:owner&&owner.phone,units:unitsOf(c.id),
    summary:h('div',{class:'card row',style:'margin:0 0 4px;flex-wrap:nowrap'},h('div',null,h('b',null,c.name),h('div',{class:'meta'},h('span',null,sportName(c.sport)),h('span',null,c.area))),h('div',{class:'price sm',style:'margin-inline-start:auto'},h('bdi',null,c.price),' EGP/h')),
    submit:d=>S.db.collection('bookings').add({courtId:c.id,courtName:c.name,ownerId:c.ownerId,playerId:S.uid,day:d.day,start:d.start,dur:d.dur,unit:d.unit||1,players:d.pl,coupon:d.coupon,status:'pending',created:Date.now()}),jump,after:()=>go('bookings')})}
function coachWizard(p,av,pre,jump){return wizard({kind:'coach',ref:p.id,title:p.name,pre,from:av.from,to:av.to,days:av.days||[],rate:()=>+p.ps||0,note:true,ownerProf:p,phone:p.phone,
    summary:h('div',{class:'card row',style:'margin:0 0 4px;flex-wrap:nowrap'},h('div',null,h('b',null,p.name),h('div',{class:'mute'},hr(av.from)+' → '+hr(av.to))),h('div',{class:'price',style:'margin-inline-start:auto'},p.ps?p.ps+' EGP':'—')),
    submit:d=>S.db.doc('cbookings/'+uuid()).set({coachId:p.id,coachName:p.name,playerId:S.uid,playerName:S.profile.name,day:d.day,start:d.start,dur:d.dur,note:d.note,payMethod:d.method,...(d.receipt?{receipt:d.receipt}:{}),status:'pending',created:Date.now()}),jump,after:()=>go('sessions')})}
function soft(){if(S.wzRefresh)S.wzRefresh();if(S.editing)return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&$.contains(a))return;render(true)}
(async()=>{
 render(true);const minSplash=new Promise(r=>setTimeout(r,2000));
 if(!window.CB||CB.missing){await minSplash;S.setup=true;return render(true)}
 let session=null;try{session=(await CB.auth.getSession()).data.session}catch(e){}
 S.db=CB.db;S.user=CB.user;S.assets=CB.assets;S.uid=session?session.user.id:null;
 if(session&&session.user.phone)S.authPhone='0'+String(session.user.phone).replace(/^\+?20/,'');
 CB.auth.onAuthStateChange((ev,s2)=>{if(ev==='PASSWORD_RECOVERY'){S.recovery=true;render(true)}
  else if(ev==='SIGNED_OUT'&&S.uid){location.reload()}
  else if(ev==='SIGNED_IN'&&s2&&s2.user.id!==S.uid&&!CB.recovery){location.reload()}});
 if(/error_code=|error=access_denied/.test(location.hash+location.search)&&!session){history.replaceState(null,'',location.pathname);LG.mode='forgot';LG.msg=t('linkExpired')}
 if(CB.recovery){await minSplash;S.recovery=true;return render(true)}
 if(!S.uid){await minSplash;S.gate=true;render(true);if(location.hash==='#admin')adminPrompt();addEventListener('hashchange',()=>{if(location.hash==='#admin')adminPrompt()});return}
 try{S.isAdmin=!!(await S.user.canEdit())}catch(e){}
 try{S.meInfo=await S.user.me()}catch(e){}
 await minSplash;
 const E=e=>{S.err=e&&e.code||'error'};
 const first=new Set();const ready=k=>{first.add(k);if(first.has('me')&&!S.loaded){S.loaded=true;render(true)}};
 S.db.doc('profiles/'+S.uid).onSnapshot(s=>{S.profile=s.exists?{id:S.uid,...s.data()}:null;ready('me');if(S.loaded)soft()},E);
 S.db.collection('profiles').onSnapshot(s=>{S.profiles={};s.docs.forEach(d=>S.profiles[d.id]={id:d.id,...d.data()});soft()},E);
 S.db.collection('courts').onSnapshot(s=>{S.courts=s.docs.map(d=>({id:d.id,...d.data()}));soft()},E);
 S.db.collection('approvals').onSnapshot(s=>{S.approvals={};s.docs.forEach(d=>S.approvals[d.id]=d.data());soft()},E);
 S.db.collection('bookings').onSnapshot(s=>{S.bookings=s.docs.map(d=>({id:d.id,...d.data()}));soft()},E);
 S.db.collection('reviews').onSnapshot(s=>{S.reviews=s.docs.map(d=>({id:d.id,...d.data()}));soft()},E);
 S.db.collection('areas').onSnapshot(s=>{S.areas=s.docs.map(d=>({id:d.id,...d.data()}));soft()},E);
 if(S.isAdmin)S.db.collection('aireports').onSnapshot(s=>{S.aiReports={};s.docs.forEach(d=>S.aiReports[d.id]=d.data());soft()},E);
 S.db.collection('events').onSnapshot(s=>{S.events=s.docs.map(d=>({id:d.id,...d.data()}));soft()},E);
 S.db.collection('regs').onSnapshot(s=>{S.regsDocs=s.docs.map(d=>({id:d.id,data:d.data()}));soft()},E);
 S.db.collection('tickets').onSnapshot(s=>{S.tickets={};s.docs.forEach(d=>S.tickets[d.id]=d.data());if(S.supRefresh)S.supRefresh();soft()},E);
 if(S.isAdmin)S.db.collection('agereports').onSnapshot(s=>{S.ageReports={};s.docs.forEach(d=>S.ageReports[d.id]=d.data());soft()},E);
 S.db.collection('announcements').onSnapshot(s=>{S.anns=s.docs.map(d=>({id:d.id,...d.data()}));soft()},E);

 S.db.doc('staff/'+S.uid).onSnapshot(sn=>{S.isStaff=sn.exists;soft()},E);
 const sub=(col,key,mapper)=>S.db.collection(col).onSnapshot(sn=>{S[key]=mapper?mapper(sn):sn.docs.map(d=>({id:d.id,...d.data()}));soft()},E);
 sub('slots','slots');sub('favs','favs');sub('cbookings','cbookings');sub('trials','trials');sub('tapps','tapps');sub('matches','matches');sub('mjoin','mjoin');S.db.collection('notifs').onSnapshot(sn=>{S.notifs=sn.docs.map(d=>({id:d.id,...d.data()}));soft();checkNew()},E);sub('blocks','blocks');sub('prate','prate');sub('plans','plans');sub('waits','waits');sub('kb','kb');sub('aiprefs','aiprefs');sub('smartsearch','smart');sub('coupons','coupons');
 S.db.collection('msgs').onSnapshot(sn=>{S.msgs=sn.docs.map(d=>({id:d.id,...d.data()}));if(S.chatRefresh)S.chatRefresh();soft()},E);
 S.db.collection('settings').onSnapshot(sn=>{S.settings={};sn.docs.forEach(d=>S.settings[d.id]=d.data());soft()},E);
 S.db.collection('tnotes').onSnapshot(sn=>{S.tnotes={};sn.docs.forEach(d=>S.tnotes[d.id]=d.data());soft()},E);
 if(S.isAdmin){sub('reports','reports');sub('auditlog','audit');sub('staff','staffList')}
 setTimeout(()=>{if(!S.loaded){S.loaded=true;render(true)}},10000);
 try{if(sessionStorage.getItem('cb_adm')==='1'){sessionStorage.removeItem('cb_adm');if(S.isAdmin){S.secret=true;S.loaded=true;go('admin')}}}catch(e){}
 if(location.hash==='#admin')adminPrompt();
 addEventListener('hashchange',()=>{if(location.hash==='#admin')adminPrompt()});
 setInterval(()=>{document.querySelectorAll('[data-cd]').forEach(el=>{el.textContent=cdText(el.dataset.cd)})},1000);
})();

/* ===== game feel: tap ripple, confetti, press sound-free haptics ===== */
window.CBfx=(function(){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const layer=()=>{let l=document.getElementById('fx');if(!l){l=document.createElement('div');l.id='fx';document.body.appendChild(l)}return l};
 function ripple(x,y,el){if(reduce)return;const r=document.createElement('i');r.className='fx-ring';r.style.left=x+'px';r.style.top=y+'px';layer().appendChild(r);setTimeout(()=>r.remove(),650);
  for(let k=0;k<6;k++){const d=document.createElement('i');d.className='fx-dot';const a=Math.PI*2*k/6+Math.random()*.6,dist=22+Math.random()*16;d.style.left=x+'px';d.style.top=y+'px';d.style.setProperty('--dx',Math.cos(a)*dist+'px');d.style.setProperty('--dy',Math.sin(a)*dist+'px');layer().appendChild(d);setTimeout(()=>d.remove(),600)}}
 function confetti(cc){if(reduce)return;const cols=Array.isArray(cc)&&cc.length?cc:['#84CC16','#ededed','#4D7C0F','#FACC15','#38BDF8'];const l=layer();for(let k=0;k<46;k++){const c=document.createElement('i');c.className='fx-conf';c.style.left=(50+(Math.random()-.5)*30)+'vw';c.style.top='38vh';c.style.background=cols[k%cols.length];c.style.setProperty('--dx',(Math.random()-.5)*340+'px');c.style.setProperty('--dy',(-120-Math.random()*160)+'px');c.style.setProperty('--fall',(260+Math.random()*220)+'px');c.style.setProperty('--rot',(Math.random()*720-360)+'deg');c.style.animationDelay=Math.random()*120+'ms';l.appendChild(c);setTimeout(()=>c.remove(),1900)}
  try{navigator.vibrate&&navigator.vibrate([18,40,18])}catch(e){}}
 document.addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('.btn,.tile,.chip,nav button,.ib,.sl,.heart');if(!t||t.disabled)return;ripple(e.clientX,e.clientY,t);try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}},{passive:true});
 return{ripple,confetti}})();

Object.assign(D.ar,{payAfterNote:'مفيش دفع في الملعب. بعد ما صاحب الملعب يوافق، ادفع نص المبلغ أو المبلغ كله بفودافون كاش أو إنستا باي. لو دفعت النص، الباقي بتسلمه لصاحب الملعب لما توصل. لو الدفع ماتمش قبل الميعاد بـ3 ساعات الحجز بيتلغي',p_doneLater:'اتبعت الطلب. لما صاحب الملعب يوافق، ادفع نص المبلغ أو كله من صفحة حجوزاتي',p_window:'الحجز من بكرة لحد 7 أيام قدام',unitL:'ملعب',unitPick:'اختار الملعب',unitsN:'عدد الملاعب في المكان',payPlanQ:'هتدفع قد إيه؟',plan_half:'نص المبلغ',plan_full:'المبلغ كله',payTotalL:'إجمالي الحجز',payRestL:'المتبقي لصاحب الملعب عند الوصول',payDeadline:'مستني الدفع قبل الميعاد بـ3 ساعات',x_e_too_soon:'الحجز لازم يكون قبلها بيوم على الأقل',x_e_too_far:'الحجز بيتفتح لحد 7 أيام قدام بس',x_e_bad_unit:'الملعب ده مش موجود',x_e_pay_plan_required:'اختار نص المبلغ أو المبلغ كله الأول',x_cancelledTag:'ملغي',x_n_booking_cancelled_by_player:'{from} لغى حجز {court} يوم {day} الساعة {start} - الحجز ملغي',x_n_booking_unpaid:'اتلغى حجز يوم {day} الساعة {start} لأن الدفع ماتمش قبل الميعاد'});
Object.assign(D.en,{payAfterNote:'No payment at the court. Once the owner approves, pay half or the full amount by Vodafone Cash or InstaPay. If you pay half, you hand the rest to the owner on arrival. Unpaid bookings are cancelled 3 hours before the start',p_doneLater:'Request sent. When the owner approves, pay half or the full amount from My bookings',p_window:'Book from tomorrow up to 7 days ahead',unitL:'Pitch',unitPick:'Choose the pitch',unitsN:'Number of pitches at this venue',payPlanQ:'How much will you pay?',plan_half:'Half',plan_full:'Full amount',payTotalL:'Booking total',payRestL:'Rest to pay the owner on arrival',payDeadline:'Waiting for payment, due 3 hours before start',x_e_too_soon:'Book at least one day ahead',x_e_too_far:'Bookings open up to 7 days ahead only',x_e_bad_unit:'That pitch does not exist',x_e_pay_plan_required:'Choose half or the full amount first',x_cancelledTag:'Cancelled',x_n_booking_cancelled_by_player:'{from} cancelled the booking at {court} on {day} at {start} - now cancelled',x_n_booking_unpaid:'Booking on {day} at {start} was cancelled: payment was not made in time'});
