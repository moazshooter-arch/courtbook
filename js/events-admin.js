// ---------- events ----------
const fmtDT=w=>new Date(w).toLocaleString(lang==='ar'?'ar-EG':'en-GB',{dateStyle:'medium',timeStyle:'short'});
function cdText(w){const d=new Date(w)-Date.now();if(isNaN(d)||d<=0)return t('started');const x=Math.floor(d/1000),dd=Math.floor(x/86400),hh=Math.floor(x%86400/3600),mm=Math.floor(x%3600/60),ss=x%60;return t('startsIn')+' '+dd+(lang==='ar'?' يوم ':'d ')+hh+':'+String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0')}
function regsFlat(){const out=[];S.regsDocs.forEach(d=>{for(const k in d.data){const r=d.data[k];if(r&&typeof r==='object')out.push({...r,eventId:k,uid:d.id})}});return out}
const regStatus=r=>{const a=(S.approvals[r.eventId+'_'+r.uid]||{}).status;if(a)return a;const e=S.events.find(x=>x.id===r.eventId);return e&&!(+e.price>0)?'approved':'pending'};
const regCount=id=>regsFlat().filter(r=>r.eventId===id&&r.type==='team'&&regStatus(r)==='approved').length;
function events(){const list=S.events.slice().sort((a,b)=>a.when.localeCompare(b.when));return h('div',null,h('h1',null,t('events')),list.length?list.map(e=>h('div',{class:'card cc link',onclick:()=>go('event',e.id)},
  h('div',{class:'im'},e.photos&&e.photos[0]?img(e.photos[0]):ico('trophy'),h('span',{class:'tag'},e.price?e.price+' EGP':'—')),
  h('div',{class:'bd'},h('h3',null,e.title),h('div',{class:'meta'},h('span',null,sportName(e.sport)),h('span',null,ico('cal'),fmtDT(e.when)),h('span',null,ico('pinmap'),e.place),h('span',null,regCount(e.id)+'/'+e.maxTeams+' '+t('teamsOf'))),h('div',{style:'margin-top:8px'},h('span',{class:'pill','data-cd':e.when},cdText(e.when)))))):empty(t('noEvents'),'trophy'))}
function evPay(e){const ms=[['vodafone',e.vf],['instapay',e.ip]].filter(x=>x[1]);if(!ms.length)return h('div',{class:'warnbox'},t('evNoNumbers'));const cur=ms.find(x=>x[0]===RG.method);
 return h('div',{class:'card',style:'box-shadow:none'},h('b',null,t('evPayTitle')),h('div',{class:'mute'},t('evPayNote')),h('div',{class:'row',style:'margin:8px 0'},ms.map(([k])=>h('button',{type:'button',class:'chip'+(RG.method===k?' on':''),onclick:()=>{RG.method=k;render(true)}},payName(k)))),
  cur?h('div',{class:'paybox'},h('div',{class:'mute'},t('p_sendTo')+' · '+payName(cur[0])),h('div',{class:'row',style:'justify-content:space-between;flex-wrap:nowrap'},h('span',{class:'num',dir:'ltr'},cur[1]),copyBtn(cur[1])),h('div',{class:'mute'},t('evAmount')+': '+e.price+' EGP')):null,
  field(t('p_receipt'),picker(RG.receipt,1,'image/*')))}
const RG={type:'team',team:'',contact:'',phone:'',players:'',logo:[],ev:null,method:'',receipt:[]};
function eventPage(){const e=S.events.find(x=>x.id===S.arg);if(!e)return h('div',null,t('loading'));
 if(RG.ev!==e.id){Object.assign(RG,{type:'team',team:'',contact:S.profile.name,phone:S.profile.phone||'',players:'',logo:[],ev:e.id,method:'',receipt:[]})}
 const mine=regsFlat().find(r=>r.eventId===e.id&&r.uid===S.uid);const all=regsFlat().filter(r=>r.eventId===e.id);
 const teams=all.filter(r=>r.type==='team'&&regStatus(r)==='approved');const solos=all.filter(r=>r.type==='solo'&&regStatus(r)==='approved');
 const closed=e.deadline<today()||new Date(e.when)<new Date();const full=regCount(e.id)>=e.maxTeams;
 const err=h('div',{class:'err'});const inp=(k,type,ex)=>h('input',{type:type||'text',value:RG[k],oninput:ev=>RG[k]=ev.target.value,...(ex||{})});
 const btn=h('button',{class:'btn full'},t('register'));
 btn.onclick=async()=>{err.textContent='';if(!isEg(RG.phone))return err.textContent=t('badPhone');
  if(RG.type==='team'){if(!RG.team.trim()||!RG.contact.trim()||!RG.players)return err.textContent=t('required');if(+RG.players<1||+RG.players>e.perTeam)return err.textContent=t('tooMany');if(!RG.logo.length)return err.textContent=t('teamLogo')+': '+t('required');if(full)return err.textContent=t('full')}
  if(+e.price>0){if(!(e.vf||e.ip))return err.textContent=t('evNoNumbers');if(!RG.method)return err.textContent=t('evNeedMethod');if(!RG.receipt.length)return err.textContent=t('evNeedReceipt')}
  btn.disabled=true;try{const reg={type:RG.type,contact:RG.contact.trim()||S.profile.name,phone:RG.phone,at:Date.now()};
   if(+e.price>0){reg.payMethod=RG.method;reg.price=+e.price;reg.receipt=await upload(RG.receipt[0],true)}
   if(RG.type==='team'){reg.team=RG.team.trim();reg.players=+RG.players;reg.logo=await upload(RG.logo[0])}
   const ref=S.db.doc('regs/'+S.uid);const cur=await ref.get();const data=cur.exists?{...cur.data()}:{};data[e.id]=reg;await ref.set(data);RG.ev=null}
  catch(x){err.textContent=x&&x.message?x.message:t('error');btn.disabled=false}};
 const wa=e.wa&&isEg(e.wa)?'https://wa.me/20'+e.wa.slice(1):null;
 return h('div',null,h('button',{class:'btn out sm',onclick:()=>go('events')},h('span',{style:'display:inline-flex'+(lang==='ar'?'':';transform:scaleX(-1)')},ico('back')),t('events')),
  h('div',{class:'scroll',style:'margin-top:12px'},(e.photos||[]).map(p=>img(p,'big'))),h('h1',null,e.title),
  h('div',{class:'meta'},h('span',null,sportName(e.sport)),h('span',null,ico('cal'),fmtDT(e.when)),h('span',null,ico('pinmap'),e.place)),
  h('div',{style:'margin:10px 0'},h('span',{class:'pill ok','data-cd':e.when},cdText(e.when))),e.desc?h('p',null,e.desc):null,
  h('div',{class:'grid2'},h('div',{class:'stat'},h('b',null,regCount(e.id)+'/'+e.maxTeams),h('span',null,t('teams'))),h('div',{class:'stat'},h('b',null,e.price?e.price+' EGP':'—'),h('span',null,t('teamPrice')+' · '+e.perTeam))),
  h('div',{class:'mute',style:'margin-top:8px'},t('deadline')+': '+fmtDate(e.deadline)),
  wa?h('a',{class:'btn sm',style:'margin-top:10px',href:wa,target:'_blank',rel:'noopener'},ico('wa'),t('contactAdmin')):null,
  mine?h('div',{class:'card sel'},h('h3',null,t('myReg')),h('div',null,(mine.team||mine.contact)+' · '+(mine.type==='team'?t('asTeam'):t('asSolo'))),h('span',{class:'pill '+(regStatus(mine)==='approved'?'ok':regStatus(mine)==='rejected'?'no':'wait')},regStatus(mine)==='approved'?t('evRegOk'):regStatus(mine)==='rejected'?t('rejected'):t('evPendingPay'))):
  (closed?h('div',{class:'card'},t('regClosed')):(full&&RG.type==='team'?h('div',{class:'card'},t('full')):null)),
  !mine&&!closed&&S.profile.role!=='owner'||(!mine&&!closed)?h('div',{class:'card'},h('h3',null,t('register')),
   h('div',{class:'row',style:'margin:8px 0'},['team','solo'].map(k=>h('button',{class:'chip'+(RG.type===k?' on':''),onclick:()=>{RG.type=k;render(true)}},k==='team'?t('asTeam'):t('asSolo')))),
   field(t('contactName'),inp('contact')),field(t('phone'),inp('phone','tel',{dir:'ltr',maxlength:11})),
   RG.type==='team'?[field(t('teamName'),inp('team')),field(t('playersCount')+' (≤ '+e.perTeam+')',inp('players','number',{min:1,max:e.perTeam})),field(t('teamLogo'),picker(RG.logo,1,'image/*'))]:null,(+e.price>0?evPay(e):null),err,h('div',{style:'margin-top:12px'},btn)):null,
  h('div',{class:'sec'},h('h2',null,t('teams'))),teams.length?teams.map(r=>h('div',{class:'card row',style:'flex-wrap:nowrap'},img(r.logo,'thumb')||avatar({name:r.team},60),h('div',null,h('h3',{style:'margin:0'},r.team),h('div',{class:'mute'},r.players+' '+t('players').split(' ')[0])))):empty(t('noRegs'),'trophy'),
  solos.length?[h('div',{class:'sec'},h('h2',null,t('soloList'))),solos.map(r=>h('div',{class:'card row',style:'justify-content:space-between'},h('b',null,r.contact),h('a',{class:'btn sm',href:'https://wa.me/20'+r.phone.slice(1),target:'_blank',rel:'noopener'},ico('wa'),t('whatsapp'))))]:null)}

// ---------- admin ----------

// ---------- AI certificate check, CSV export ----------
const AIBUSY={};let dlMsg='';
async function analyzeCert(p){
 const r=await CB.sb.functions.invoke('analyze-cert',{body:{coachId:p.id}});
 if(r.error){let code='fail',st=r.error.context&&r.error.context.status;try{const j=await r.error.context.json();if(j&&j.error)code=j.error}catch(e){}
  if(st===404||st===501||code==='na')throw{code:'na'};if(code==='noimg')throw{code:'noimg'};throw{code:'fail'}}
 const rep=r.data&&r.data.report;if(!rep)throw{code:'fail'};
 const ok=['likely_real','suspicious','fake','expired'];
 const out={extracted:rep.extracted||{},checks:rep.checks||{},score:Math.max(0,Math.min(100,Math.round(+rep.score)||0)),status:ok.includes(rep.status)?rep.status:'suspicious',reasons:Array.isArray(rep.reasons)?rep.reasons.slice(0,8).map(String):[],at:Date.now(),images:r.data.images||0};
 await S.db.doc('aireports/'+p.id).set(out);return out}
function aiBox(p){const w=h('div',{class:'card',style:'box-shadow:none'});const rp=S.aiReports[p.id];
 const btn=h('button',{class:'btn sm',disabled:!!AIBUSY[p.id]},AIBUSY[p.id]?t('aiBusy'):t('aiAnalyze'));
 const msg=h('div',{class:'err'},AIBUSY[p.id]&&AIBUSY[p.id]!==true?AIBUSY[p.id]:'');
 btn.onclick=async()=>{AIBUSY[p.id]=true;render(true);try{await analyzeCert(p);AIBUSY[p.id]=false}catch(e){AIBUSY[p.id]=e&&e.code==='noimg'?t('aiNoImg'):e&&e.code==='na'?t('aiNa'):t('aiFail')}render(true)};
 w.append(btn,msg);
 if(rp){const x=rp.extracted||{};const row=(l,v)=>v?h('div',{class:'meta'},h('b',null,l+': '),v):null;
  w.append(h('div',{class:'row',style:'margin-top:10px'},h('span',{class:'pill '+(rp.status==='likely_real'?'ok':rp.status==='suspicious'?'wait':'no')},t(rp.status)),h('b',null,t('aiScore')+': '+rp.score+'%')),
   row(t('aiName'),x.name),row(t('aiFed'),x.federation),row(t('aiSport'),x.sport),row(t('aiNum'),x.number),row(t('aiIssued'),x.issued),row(t('aiExp'),x.expires),row(t('aiLevel'),x.level),
   h('ul',null,(rp.reasons||[]).map(r=>h('li',null,r))))}
 w.append(h('div',{class:'mute',style:'font-size:12px;margin-top:6px'},t('aiNote')));return w}
function saveFile(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
const csvCell=v=>{v=v==null?'':String(v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const toCsv=rows=>'﻿'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
async function exportCsv(kind){dlMsg='';let rows,name;
 if(kind==='users'){name='users.csv';rows=[['id','role','name','phone','area','age','sports','blocked'],...Object.values(S.profiles).map(p=>[p.id,p.role,p.name,p.phone,p.area,p.age||'',(p.sports||[]).join(' '),(S.approvals['block_'+p.id]||{}).status==='blocked'?'yes':'no'])]}
 else if(kind==='bookings'){name='bookings.csv';rows=[['id','court','day','start_hour','hours','players','status','player','owner'],...S.bookings.map(b=>[b.id,b.courtName,b.day,b.start,b.dur,b.players,b.status,(S.profiles[b.playerId]||{}).name||b.playerId,(S.profiles[b.ownerId]||{}).name||b.ownerId])]}
 else{name='courts.csv';rows=[['id','name','area','sport','kind','price_hour','evening_price','status','owner'],...S.courts.map(c=>[c.id,c.name,c.area,c.sport,c.kind,c.price,c.eve||'',(S.approvals[c.id]||{}).status||'pending',(S.profiles[c.ownerId]||{}).name||c.ownerId])]}
 try{saveFile(name,toCsv(rows))}catch(e){dlMsg=t('dlFail')}
 render(true)}
function usersBox(){const list=Object.values(S.profiles).filter(p=>p.id!==S.uid).sort((a,b)=>(b.created||0)-(a.created||0));
 return list.length?list.map(p=>{const bl=(S.approvals['block_'+p.id]||{}).status==='blocked';return h('div',{class:'card row',style:'justify-content:space-between;flex-wrap:nowrap'},h('div',{class:'row',style:'flex-wrap:nowrap;min-width:0'},avatar(p,44),h('div',{style:'min-width:0'},h('b',null,p.name),h('div',{class:'mute'},t(p.role)+' · '+(p.phone||'')+' · '+areaName(p.area)),ageBadge(p))),
  h('div',{class:'row',style:'flex-wrap:nowrap;gap:6px'},bl?h('button',{class:'btn sm out',onclick:()=>S.db.doc('approvals/block_'+p.id).delete()},t('unblock')):h('button',{class:'btn sm',onclick:()=>decide('block_'+p.id,'blocked')},t('block')),h('button',{class:'btn sm out',style:'color:var(--err,#ef4444)',onclick:()=>deleteAccount(p)},t('delAcc'))))}):empty(t('nobody'),'user')}
Object.assign(D.ar,{delAcc:'حذف',delAccAsk:'تحذف حساب (NAME) نهائياً بكل بياناته (حجوزات وملاعب ورسائل)؟ مش هينفع ترجعه.',delAccBan:'تحظر الإيميل ده كمان من التسجيل تاني؟ (موافق = احظر وامسح، إلغاء = امسح بس)',delAccDone:'اتمسح الحساب',delAccFail:'ماقدرتش أمسح الحساب'});Object.assign(D.en,{delAcc:'Delete',delAccAsk:'Permanently delete NAME and all their data (bookings, courts, messages)? This cannot be undone.',delAccBan:'Also ban this email from signing up again? (OK = ban and delete, Cancel = delete only)',delAccDone:'Account deleted',delAccFail:'Could not delete the account'});
async function deleteAccount(p){if(!confirm(t('delAccAsk').replace('NAME',p.name||'')))return;const ban=confirm(t('delAccBan'));try{const r=await CB.sb.rpc('admin_delete_user',{target:p.id,ban});if(r.error)throw r.error;delete S.profiles[p.id];render(true);alert(t('delAccDone'))}catch(e){alert(t('delAccFail')+(e&&e.message?': '+e.message:''))}}
const AF={area:{ar:'',en:''},an:{title:'',body:'',pin:false},ev:{title:'',sport:'football',when:'',place:'',desc:'',maxTeams:'',perTeam:'',price:'',deadline:'',wa:'',vf:'',ip:''},evPh:[],reply:{}};
const decide=(id,status,reason)=>S.db.doc('approvals/'+id).set({status,reason:reason||'',at:Date.now()});
// ---------- age check (AI) ----------
const ADMIN_EMAIL='moazshooter@gmail.com';
const isExempt=()=>!!(S.meInfo&&String(S.meInfo.email||'').toLowerCase()===ADMIN_EMAIL);
const runAge=(id,kind)=>{try{return CB.sb.functions.invoke('age-check',{body:{path:id,kind}}).catch(()=>{})}catch(e){}};
function ageCard(){const p=S.profile;if(!p||S.isAdmin||isExempt()||p.ageGroup==='adult')return null;const im=[];let kind='id';const msg=h('div',{class:'err'});
 const st=p.ageGroup==='minor'?t('ageMinor'):p.ageGroup==='unclear'?t('ageUnclear'):t('agePending');
 const b=h('button',{class:'btn full',style:'margin-top:10px'},t('ageRun'));
 b.onclick=async()=>{msg.textContent='';msg.style.color='';if(im.length!==1)return msg.textContent=t('ageNeed');b.disabled=true;
  try{const id=await upload(im[0],true);await S.db.doc('profiles/'+S.uid).update({ageDoc:id,ageKind:kind});msg.style.color='var(--b)';msg.textContent=t('ageSent');await runAge(id,kind)}catch(e){msg.style.color='';msg.textContent=t('error')}b.disabled=false};
 return h('div',{class:'card'},h('b',null,t('ageTitle')),h('div',{class:'mute'},st),field(t('ageKind'),h('select',{onchange:e=>kind=e.target.value},h('option',{value:'id'},t('ageId')),h('option',{value:'face'},t('ageFace')))),picker(im,1,'image/*'),h('div',{class:'mute',style:'font-size:13px;margin-top:6px'},t('ageNote')),msg,b)}
function ageBadge(p){const r=S.ageReports[p.id];const g=p.ageGroup;if(!g&&!p.ageDoc&&!r)return null;
 const lbl=g==='adult'?'✅ '+t('ageAdult'):g==='minor'?'⚠️ '+t('ageMinorA'):g==='unclear'?'❔ '+t('ageUnclearA'):'⏳ '+t('agePendA');
 const det=r?' · '+(r.source==='id'?t('ageSrcId'):t('ageSrcFace'))+' · '+(r.age!=null?r.age:(r.ageMin!=null?r.ageMin+'-'+r.ageMax:'?'))+' · '+t('conf')+' '+r.confidence+'%'+(r.notes?' · '+r.notes:''):'';
 return h('div',{style:'font-size:13px;font-weight:800'+(g==='minor'?';color:var(--m)':'')},lbl+det,p.ageDoc?h('a',{href:'#',style:'color:var(--o);margin-inline-start:8px',onclick:e=>{e.preventDefault();openPrivate(p.ageDoc)}},'📎'):null)}

// ---------- support (AI answers 24/7, escalates to the admin) ----------
const SUP={busy:false};
function bubble(m,userName){const me=m.role==='user';return h('div',{style:'display:flex;justify-content:'+(me?'flex-end':'flex-start')+';margin:6px 0'},h('div',{style:'max-width:88%;padding:10px 14px;border-radius:16px;border:1px solid var(--bd);white-space:pre-wrap;word-break:break-word;'+(me?'background:var(--b);color:var(--w)':'background:var(--w)')},h('div',{style:'font-size:12px;font-weight:900;opacity:.7;margin-bottom:2px'},me?(userName||t('you')):m.role==='ai'?t('supAi'):t('adminName')),m.text,m.img&&(S.isAdmin||!S.isStaff)?h('div',null,h('a',{href:'#',onclick:e=>{e.preventDefault();openPrivate(m.img)},style:'color:var(--o);font-weight:800'},'📎 '+t('x_attached'))):null))}
const ticketPill=T=>{const st=(T&&T.status)||'open';return h('span',{class:'pill '+(st==='escalated'||st==='in_progress'||st==='waiting'?'wait':st==='resolved'||st==='closed'?'ok':'')},t('x_tk_'+st)+(T&&T.no?' · #'+T.no:''))};
function supportPage(){const uid=S.uid;const list=h('div',{style:'max-height:52vh;overflow:auto;border:2px solid var(--line);border-radius:16px;padding:8px;margin:10px 0'});const bar=h('div');const err=h('div',{class:'err'});
 const inp=h('textarea',{rows:3,maxlength:1000,placeholder:t('supportPh'),style:'width:100%'});
 const draw=()=>{if(!list.isConnected&&list.dataset.d){S.supRefresh=null;return}list.dataset.d='1';const T=S.tickets[uid];const ms=(T&&T.messages)||[];
  list.replaceChildren(bubble({role:'ai',text:t('supportHello')}),...ms.map(m=>bubble(m)),...(SUP.busy?[h('div',{class:'mute',style:'padding:4px 8px'},t('aiTyping'))]:[]));bar.replaceChildren(ticketPill(T));list.scrollTop=list.scrollHeight};
 const send=async(txt,toAdmin)=>{err.textContent='';txt=(txt||'').trim();if(!txt||SUP.busy)return;if(txt.length>1000)return err.textContent=t('supLong');
  const T=S.tickets[uid]||{};const msgs=[...(T.messages||[]),{role:'user',text:txt,at:Date.now(),...(SUP.img?{img:SUP.img}:{})}];SUP.img=null;const status=toAdmin||T.status==='escalated'?'escalated':(T.status==='in_progress'||T.status==='waiting')?'in_progress':'open';
  const doc={...T,userId:uid,name:S.profile.name,username:S.profile.username||'',status,messages:msgs,updated:Date.now()};if(toAdmin&&!doc.summary){doc.summary=t('userAsked');doc.escalatedAt=Date.now()}
  inp.value='';SUP.busy=status==='open';S.tickets[uid]=doc;draw();
  try{await S.db.doc('tickets/'+uid).set(doc);if(SUP.busy){await CB.sb.functions.invoke('support-ai');const d=await S.db.doc('tickets/'+uid).get();if(d&&d.exists)S.tickets[uid]=d.data()}}catch(e){err.textContent=t('supportErr')}
  SUP.busy=false;draw()};
 const fileIn=h('input',{type:'file',accept:'image/*',hidden:true,onchange:async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{SUP.img=await upload(f,true);err.textContent='📎 '+t('x_attached')}catch(x){err.textContent=t('error')}}});const sendBtn=h('button',{class:'btn',onclick:()=>send(inp.value,false)},t('supSend'));
 const el=h('div',null,h('h1',null,t('supportTitle')),h('div',{class:'mute'},t('supportSub')),kbBox(),bar,list,inp,err,fileIn,h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'btn out',onclick:()=>fileIn.click()},'📎'),sendBtn,h('button',{class:'btn out',onclick:()=>send(t('wantAdmin'),true)},t('talkAdmin'))));
 S.supRefresh=draw;draw();return el}
const ADM={tab:'menu'};
function adminSoon(){const tel=(n,ph)=>ph?h('a',{href:'tel:'+ph,dir:'ltr',style:'font-weight:800;color:var(--o)'},ph):h('span',{class:'mute'},'—');
 const l=S.bookings.filter(b=>(b.status==='approved'||b.status==='pending')&&b.day>=today()).sort((a,b)=>(a.day+String(a.start).padStart(2,'0')).localeCompare(b.day+String(b.start).padStart(2,'0'))).slice(0,40);
 return h('div',null,h('h2',null,t('ad_soon')),l.length?l.map(b=>{const o=S.profiles[b.ownerId]||{};const ck=b.checkin==='asked'?t('ck_s_asked'):b.checkin==='yes'?t('ck_s_yes'):t('ad_noCk');
  return h('div',{class:'card'},h('div',{class:'row',style:'justify-content:space-between'},h('b',null,b.courtName),h('span',{class:'pill '+(b.checkin==='yes'?'ok':'wait')},ck)),
   h('div',{class:'meta'},h('span',null,ico('cal'),fmtDate(b.day)),h('span',null,ico('clock'),hr(b.start)+' · '+b.dur+'h')),
   h('div',{class:'row',style:'gap:10px'},h('span',null,t('ad_player')+': '+(b.playerName||'')),tel(0,b.playerPhone)),
   h('div',{class:'row',style:'gap:10px'},h('span',null,t('ad_owner')+': '+(o.name||'')),tel(0,o.phone)))}):h('div',{class:'mute'},t('ad_soonNone')))}
function admin(){const pend=S.courts.filter(c=>!S.approvals[c.id]);const coaches=Object.values(S.profiles).filter(p=>p.role==='coach'&&!S.approvals[p.id]);
 const E=AF.ev;const bindE=(k,type,ex)=>h('input',{type:type||'text',value:E[k],oninput:e=>E[k]=e.target.value,...(ex||{})});
 const evErr=h('div',{class:'err'});const evBtn=h('button',{class:'btn full',style:'margin-top:12px'},t('save'));
 evBtn.onclick=async()=>{evErr.textContent='';if(!E.title.trim()||!E.when||!E.place.trim()||!(+E.maxTeams>=2)||!(+E.perTeam>=1))return evErr.textContent=t('required');
  if(!E.deadline||E.deadline<today()||E.deadline>E.when.slice(0,10))return evErr.textContent=t('badDeadline');if(E.wa&&!isEg(E.wa))return evErr.textContent=t('badPhone');if(E.vf&&!isEg(E.vf))return evErr.textContent=t('badPhone');if(+E.price>0&&!E.vf&&!E.ip)return evErr.textContent=t('evVf')+' / '+t('evIp')+': '+t('required');
  evBtn.disabled=true;try{const ph=[];for(const f of AF.evPh)ph.push(await upload(f));
   await S.db.collection('events').add({title:E.title.trim(),sport:E.sport,when:E.when,place:E.place.trim(),desc:E.desc,maxTeams:+E.maxTeams,perTeam:+E.perTeam,price:E.price?+E.price:0,deadline:E.deadline,wa:E.wa||'',vf:E.vf||'',ip:E.ip||'',photos:ph,created:Date.now()});
   Object.assign(AF.ev,{title:'',when:'',place:'',desc:'',maxTeams:'',perTeam:'',price:'',deadline:'',wa:'',vf:'',ip:''});AF.evPh.length=0;render(true)}catch(x){evErr.textContent=x&&x.message?x.message:t('error')}evBtn.disabled=false};
 const all=regsFlat();
 const pcs=pend.length,pco=coaches.length,tkOpen=Object.values(S.tickets).filter(x=>x.status==='escalated'||x.status==='open').length,rpOpen=S.reports.filter(r=>r.status!=='done').length;
 const SEC={ov:[adminDash(),h('div',{class:'stats'},[[Object.keys(S.profiles).length,t('users')],[S.courts.length,t('courts')],[S.bookings.length,t('bookings')],[S.events.length,t('events')]].map(([n,l])=>h('div',{class:'stat'},h('b',null,n),h('span',null,l)))),
 h('div',{class:'row'},h('b',null,t('exportCsv')+':'),['users','bookings','courts'].map(k=>h('button',{class:'chip',onclick:()=>exportCsv(k)},t(k==='users'?'exUsers':k==='bookings'?'exBookings':'exCourts')))),dlMsg?h('div',{class:'err'},dlMsg):null,adminSoon()],ap:[h('h2',null,t('pendingCourts')),pend.length?pend.map(c=>h('div',{class:'card'},h('div',{class:'scroll'},c.photos.map(p=>img(p,'thumb'))),h('h3',null,c.name+' — '+c.area),h('div',null,c.address+' · '+c.price+' EGP'),c.school?h('div',null,c.school.name+' · '+c.school.start+' → '+c.school.end+' · '+c.school.rent+' EGP '):null,c.school?h('a',{href:'#',onclick:e=>{e.preventDefault();openPrivate(c.school.contract)},style:'color:var(--o);font-weight:800'},t('contract')):null,
  h('div',{class:'row'},h('button',{class:'btn',onclick:()=>decide(c.id,'approved')},t('approve')),rejectBox(r=>decide(c.id,'rejected',r))))):empty(t('nobody'),'check'),
 h('h2',null,t('pendingCoaches')),coaches.length?coaches.map(p=>h('div',{class:'card'},h('div',{class:'row'},avatar(p,56),h('b',null,p.name)),h('div',null,(p.sports||[]).map(sportName).join(' · ')+' · '+(p.exp||0)+' '+t('years')),h('div',{class:'scroll'},(p.certs||[]).map(id=>h('a',{href:'#',onclick:e=>{e.preventDefault();openPrivate(id)}},img(id,'thumb')||id))),aiBox(p),
  h('div',{class:'row'},h('button',{class:'btn',onclick:()=>decide(p.id,'approved')},t('approve')),rejectBox(r=>decide(p.id,'rejected',r))))):empty(t('nobody'),'check')],ev:[h('h2',null,t('events')),
 h('div',{class:'card'},h('h3',null,t('newEvent')),field(t('evTitle'),bindE('title')),field(t('sport'),h('select',{onchange:e=>E.sport=e.target.value},SPORTS.map(x=>h('option',{value:x[0],selected:x[0]===E.sport},sportName(x[0]))))),
  field(t('evWhen'),bindE('when','datetime-local')),field(t('evPlace'),bindE('place')),field(t('evDesc'),h('textarea',{oninput:e=>E.desc=e.target.value},E.desc)),
  h('div',{class:'grid2'},field(t('maxTeams'),bindE('maxTeams','number',{min:2})),field(t('perTeam'),bindE('perTeam','number',{min:1}))),
  h('div',{class:'grid2'},field(t('teamPrice'),bindE('price','number',{min:0})),field(t('deadline'),bindE('deadline','date'))),field(t('contactWa'),bindE('wa','tel',{dir:'ltr',maxlength:11})),field(t('evVf'),bindE('vf','tel',{dir:'ltr',maxlength:11})),field(t('evIp'),bindE('ip','text',{dir:'ltr',maxlength:60})),
  field(t('eventPhotos'),picker(AF.evPh,5,'image/*')),evErr,evBtn),
 S.events.map(e=>h('div',{class:'card'},h('div',{class:'row',style:'justify-content:space-between'},h('h3',{style:'margin:0'},e.title),h('button',{class:'btn out sm',onclick:()=>S.db.doc('events/'+e.id).delete()},t('del'))),
  h('div',{class:'mute'},fmtDT(e.when)+' · '+regCount(e.id)+'/'+e.maxTeams),
  h('h3',null,t('regs')),all.filter(r=>r.eventId===e.id).length?all.filter(r=>r.eventId===e.id).map(r=>{const st=regStatus(r);const key=r.eventId+'_'+r.uid;return h('div',{class:'card',style:'box-shadow:none'},
   h('div',{class:'row',style:'flex-wrap:nowrap'},r.logo?img(r.logo,'thumb'):null,h('div',null,h('b',null,r.type==='team'?r.team:r.contact),h('div',{class:'mute'},(r.type==='team'?t('asTeam')+' · '+r.players:t('asSolo'))+' · '+r.contact),h('a',{href:'https://wa.me/20'+(r.phone||'').slice(1),target:'_blank',rel:'noopener',dir:'ltr',style:'color:var(--o);font-weight:800'},r.phone))),
   r.payMethod?h('div',{class:'row',style:'margin-top:6px'},h('span',{class:'pill'},payName(r.payMethod)+(r.price?' · '+r.price+' EGP':'')),r.receipt?h('button',{class:'btn out sm',onclick:()=>openPrivate(r.receipt)},t('p_viewReceipt')):null):null,
   h('div',{class:'row',style:'margin-top:8px'},h('span',{class:'pill '+(st==='approved'?'ok':st==='rejected'?'no':'wait')},t(st)),st!=='approved'?h('button',{class:'btn sm',onclick:()=>decide(key,'approved')},t('approve')):null,st!=='rejected'?rejectBox(x=>decide(key,'rejected',x)):null))}):empty(t('noRegs'),'trophy')))],sp:[h('h2',null,t('supAdminTitle')),supportAdmin()],us:[h('h2',null,t('users')),usersBox()],ar:[h('h2',null,t('areas')),h('div',{class:'row'},S.areas.map(a=>h('span',{class:'chip'},a.ar+' / '+a.en+' ',h('button',{style:'border:0;background:none;font-weight:900',onclick:()=>S.db.doc('areas/'+a.id).delete()},'×')))),
 h('div',{class:'row',style:'flex-wrap:nowrap;margin-top:8px'},h('input',{placeholder:'عربي',value:AF.area.ar,oninput:e=>AF.area.ar=e.target.value}),h('input',{dir:'ltr',placeholder:'English',value:AF.area.en,oninput:e=>AF.area.en=e.target.value}),h('button',{class:'btn',onclick:async()=>{if(AF.area.ar.trim()&&AF.area.en.trim()){await S.db.collection('areas').add({ar:AF.area.ar.trim(),en:AF.area.en.trim()});AF.area={ar:'',en:''};render(true)}}},t('add')))],an:[h('h2',null,t('ann')),S.anns.map(a=>h('div',{class:'card row',style:'justify-content:space-between'},h('b',null,a.title),h('button',{class:'btn out sm',onclick:()=>S.db.doc('announcements/'+a.id).delete()},t('del')))),
 h('div',{class:'card'},field(t('title'),h('input',{value:AF.an.title,oninput:e=>AF.an.title=e.target.value})),field(t('body'),h('textarea',{oninput:e=>AF.an.body=e.target.value},AF.an.body)),h('label',null,h('input',{type:'checkbox',style:'width:auto;min-height:0',checked:AF.an.pin,onchange:e=>AF.an.pin=e.target.checked}),' '+t('pin')),
  h('button',{class:'btn',style:'margin-top:8px',onclick:async()=>{if(AF.an.title&&AF.an.body){await S.db.collection('announcements').add({title:AF.an.title,body:AF.an.body,pinned:AF.an.pin,at:Date.now()});AF.an={title:'',body:'',pin:false};render(true)}}},t('save')))],ai:[adminX('ai')],pay:[adminX('pay')],st:[adminX('st')],kb:[adminX('kb')],rp:[adminX('rp')]};
 const PAGES=[['ap','check',t('adm_ap'),pcs+pco],['sp','chat',t('adm_sp'),tkOpen],['rp','bell',t('x_reports'),rpOpen],['us','user',t('users'),0],['ev','trophy',t('events'),0],['ar','pinmap',t('areas'),0],['an','pin',t('ann'),0],['st','shield',t('x_staff'),0],['kb','chat',t('x_kb'),0],['ai','star',t('x_aiCtl'),0],['pay','cash',t('x_payments'),0],['ov','cal',t('adm_ov'),0]];
 const open=k=>{ADM.tab=k;render(true);window.scrollTo({top:0})};
 const hd=h('div',{class:'admh'},h('div',null,h('h1',null,t('admin')),h('div',{class:'mute'},'ROVEX · by Rido')),h('div',{class:'admu'},Object.keys(S.profiles).length+' '+t('users')));
 if(!SEC[ADM.tab]||ADM.tab==='menu')return h('div',{class:'adm'},hd,h('div',{class:'admgrid'},PAGES.map(([k,ic,lb,n])=>h('button',{class:'admcard'+(n?' on':''),onclick:()=>open(k)},ico(ic),h('span',null,lb),n?h('i',{class:'cnt'},n):null))));
 const cur=PAGES.find(x=>x[0]===ADM.tab);
 return h('div',{class:'adm'},h('div',{class:'admnav'},h('button',{class:'btn out sm',onclick:()=>open('menu')},h('span',{style:'display:inline-flex'+(lang==='ar'?'':';transform:scaleX(-1)')},ico('back')),t('admin')),h('h1',null,cur[2])),
  h('div',{class:'admbody'+(ADM.tab==='ap'||ADM.tab==='ov'?'':' nofirst')},SEC[ADM.tab]))}

