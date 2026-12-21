// ---------- uploads ----------
async function compress(file){if(!file.type.startsWith('image/'))return file;let bm;try{bm=await createImageBitmap(file)}catch(e){if(file.size<=20*1048576)return file;throw e}const sc=Math.min(1,1600/Math.max(bm.width,bm.height));const c=document.createElement('canvas');c.width=Math.round(bm.width*sc);c.height=Math.round(bm.height*sc);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);
 for(let q=.9;q>=.3;q-=.1){const b=await new Promise(r=>c.toBlob(r,'image/jpeg',q));if(b.size<=1048576)return b}return await new Promise(r=>c.toBlob(r,'image/jpeg',.3))}
async function upload(file,priv){if(!S.assets)throw new Error(t('noUpload'));const b=await compress(file);const r=await S.assets.upload(b,!!priv);return r.id}
function picker(arr,max,accept,capture){const box=h('div');const draw=()=>{box.replaceChildren();const inp=h('input',{type:'file',hidden:true,accept,multiple:max>1,...(capture?{capture:'environment'}:{}),onchange:e=>{add(e.target.files);e.target.value=''}});
  const add=l=>{for(const f of l){if(arr.length<max)arr.push(f)}draw()};
  box.append(h('div',{class:'drop',onclick:()=>inp.click(),ondragover:e=>{e.preventDefault();e.currentTarget.classList.add('over')},ondragleave:e=>e.currentTarget.classList.remove('over'),ondrop:e=>{e.preventDefault();add(e.dataTransfer.files)}},ico('upload'),t('pick')),inp);
  box.append(h('div',{class:'row',style:'margin-top:8px'},arr.map((f,i)=>h('div',{style:'position:relative'},f.type.startsWith('image/')?h('img',{class:'thumb',src:URL.createObjectURL(f),alt:''}):h('div',{class:'thumb',style:'font-size:11px;word-break:break-all;padding:4px;overflow:hidden'},f.name),h('button',{type:'button',class:'x',onclick:()=>{arr.splice(i,1);draw()}},'×')))))};
  draw();return box}
const field=(l,el)=>h('div',null,h('label',null,l),el);
const chips=(list,sel,onchange,labelFn)=>{const w=h('div',{class:'row'});const draw=()=>{w.replaceChildren(...list.map(x=>h('button',{type:'button',class:'chip'+(sel.includes(x)?' on':''),onclick:()=>{const i=sel.indexOf(x);i>=0?sel.splice(i,1):sel.push(x);onchange&&onchange();draw()}},labelFn(x))))};draw();return w};

// ---------- signup ----------
let role=null;try{role=sessionStorage.getItem('cb_role')}catch(e){}
function signup(){S.editing=!!role;
 if(!role)return h('div',null,h('div',{class:'top'},logo(),langBtn()),h('div',{class:'wrap'},h('div',{class:'steps'},h('i',{class:'on'}),h('i'),h('i')),h('h1',null,t('chooseType')),
  [['player','playerDesc','user'],['owner','ownerDesc','court'],['coach','coachDesc','train']].map(([r,d,ic])=>h('button',{class:'card link',style:'width:100%;text-align:start;display:flex;gap:14px;align-items:center;font-family:inherit;color:var(--b)',onclick:()=>{role=r;try{sessionStorage.setItem('cb_role',r)}catch(e){}S.editing=true;render(true)}},h('span',{class:'ph',style:'width:56px;height:56px;flex:none'},ico(ic)),h('span',null,h('h3',{style:'margin:0'},t(r)),h('span',{class:'mute'},t(d))))),h('p',{class:'mute',style:'font-weight:800'},t('roleLocked'))));
 const f={name:'',phone:S.authPhone||'',area:'',age:'',sports:[],level:'beginner',time:'evening',nc:'',exp:'',ps:'',pm:'',pg:'',bio:'',venue:'',avD:[],avF:16,avT:22};const photo=[],certs=[];
 S.user.me().then(m=>{if(m&&m.name&&!f.name){f.name=m.name;const i=document.getElementById('f_name');if(i&&!i.value)i.value=m.name}}).catch(()=>{});
 const err=h('div',{class:'err'});const btn=h('button',{class:'btn full sticky',style:'margin-top:18px'},t('save'));
 const exempt=isExempt();const ageImg=[];let ageKind='id';
 const ageSection=exempt?null:h('div',{class:'card',style:'box-shadow:none'},h('b',null,t('ageTitle')),field(t('ageKind'),h('select',{onchange:e=>ageKind=e.target.value},h('option',{value:'id'},t('ageId')),h('option',{value:'face'},t('ageFace')))),picker(ageImg,1,'image/*'),h('div',{class:'mute',style:'font-size:13px;margin-top:6px'},t('ageNote')));
 const bind=(k,type,extra)=>h('input',{id:'f_'+k,type:type||'text',oninput:e=>f[k]=e.target.value,...(extra||{})});
 const el=h('div',null,h('div',{class:'top'},logo(),langBtn()),h('div',{class:'wrap'},h('div',{class:'steps'},h('i',{class:'on'}),h('i',{class:'on'}),h('i')),h('h1',null,t(role)),
  field(t('photo'),picker(photo,1,'image/*')),field(t('fullName'),bind('name')),field(t('phone'),bind('phone','tel',{dir:'ltr',inputmode:'tel',maxlength:11,value:f.phone})),h('div',{style:'font-size:13px'},t('phoneNote')),
  field(t('area'),(()=>{const s=h('select',{onchange:e=>f.area=e.target.value},h('option',{value:''},'—'),allAreas().map(a=>h('option',{value:a.en},a.ar+' / '+a.en)));return s})()),allAreas().length?null:h('div',{class:'err'},t('noAreas')),
  role!=='owner'?field(t('sports'),chips(SPORTS.map(s=>s[0]),f.sports,null,sportName)):null,
  role!=='owner'?field(t('age'),bind('age','number',{min:5,max:90})):null,
  role==='player'?[field(t('level'),h('select',{onchange:e=>f.level=e.target.value},['beginner','intermediate','advanced'].map(x=>h('option',{value:x},t(x))))),field(t('prefTime'),h('select',{onchange:e=>f.time=e.target.value},['evening','morning'].map(x=>h('option',{value:x},t(x)))))]:null,
  role==='owner'?field(t('numCourts'),bind('nc','number',{min:1})):null,
  role==='coach'?[field(t('experience'),bind('exp','number',{min:0})),field(t('pSession'),bind('ps','number',{min:0})),field(t('pGroup'),bind('pg','number',{min:0})),field(t('pMonth'),bind('pm','number',{min:0})),field(t('bio'),h('textarea',{oninput:e=>f.bio=e.target.value})),field(t('venue'),h('textarea',{maxlength:400,placeholder:t('venueHint'),oninput:e=>f.venue=e.target.value})),avSignup(f),field(t('certs'),picker(certs,5,'image/*,application/pdf'))]:null,
  ageSection,err,btn,h('button',{class:'btn out full',style:'margin-top:10px',onclick:()=>{role=null;try{sessionStorage.removeItem('cb_role')}catch(e){}render(true)}},t('back'))));
 btn.onclick=async()=>{err.textContent='';if(!f.area)return err.textContent=t('required');if(!validName(f.name))return err.textContent=t('badName');if(!isEg(f.phone))return err.textContent=t('badPhone');
  if(role==='coach'&&certs.length===0)return err.textContent=t('certs');
  if(!exempt&&ageImg.length!==1)return err.textContent=t('ageNeed');
  btn.disabled=true;try{const doc={role,name:f.name.trim().replace(/\s+/g,' '),phone:f.phone,area:f.area,created:Date.now()};try{const mm=await S.user.me();if(mm&&mm.username)doc.username=mm.username}catch(e){}
   if(photo[0])doc.photo=await upload(photo[0]);
   if(!exempt){doc.ageDoc=await upload(ageImg[0],true);doc.ageKind=ageKind}
   if(role!=='owner'){doc.sports=f.sports;if(f.age)doc.age=+f.age}
   if(role==='player'){doc.level=f.level;doc.time=f.time}
   if(role==='owner'&&f.nc)doc.numCourts=+f.nc;
   if(role==='coach'){doc.exp=+f.exp||0;doc.ps=+f.ps||null;doc.pg=+f.pg||null;doc.pm=+f.pm||null;doc.bio=f.bio;doc.venue=(f.venue||'').trim().slice(0,400);if(f.avD.length&&f.avT>f.avF)doc.avail={days:[...f.avD].sort(),from:+f.avF,to:+f.avT};doc.certs=[];for(const c of certs)doc.certs.push(await upload(c,true))}
   await S.db.doc('profiles/'+S.uid).set(doc);if(doc.ageDoc)runAge(doc.ageDoc,doc.ageKind);try{sessionStorage.removeItem('cb_role')}catch(e){}S.editing=false;role=null;render(true)}
  catch(e){err.textContent=e&&e.message?e.message:t('error');btn.disabled=false}};
 return el}

// ---------- shell ----------
function pendingCount(){const p=S.profile;if(S.isAdmin)return Object.values(S.tickets).filter(x=>x.status==='escalated').length+0;
 if(p.role==='owner')return S.bookings.filter(b=>b.ownerId===S.uid&&b.status==='pending').length;if(p.role==='coach')return S.cbookings.filter(b=>b.coachId===S.uid&&b.status==='pending').length;return 0}
function shell(){const p=S.profile;const tabs=[['home',t('home'),'home'],['courts',t('courts'),'court'],['training',t('training'),'train'],['events',t('events'),'trophy'],['profile',t('profile'),'user']];if(S.isAdmin&&S.secret)tabs.push(['admin',t('admin'),'shield']);
 const n=xUnread()+(S.isAdmin?pendingCount():0);const v=S.view;
 const body=v==='home'?home():v==='courts'?courts():v==='court'?courtPage():v==='addcourt'?addCourt():v==='training'?training():v==='events'?events():v==='event'?eventPage():v==='bookings'?bookings():v==='support'?supportPage():v==='profile'?profilePage():v==='editprofile'?editProfile():v==='admin'&&S.isAdmin?admin():(xRoute(v)||home());
 return h('div',null,h('header',{class:'top'},logo(),h('div',{class:'row',style:'gap:8px;flex-wrap:nowrap'},h('button',{class:'ib','aria-label':'notifications',onclick:()=>go('notifs')},ico('bell'),n?h('span',{class:'badge'},n):null),h('button',{style:'border:0;background:none;padding:0','aria-label':'profile',onclick:()=>go('profile')},avatar({name:p.name,photo:p.photo},44)),h('button',{class:'ib','aria-label':t('menu'),'aria-haspopup':'menu',onclick:()=>{S.menu=!S.menu;render(true)}},ico('dots')))),S.menu?menuPanel():null,
  h('div',{class:'wrap'+(S.anim?' anim':'')},body),h('nav',null,tabs.map(([k,l,ic])=>h('button',{class:(S.view===k||(S.view==='court'&&k==='courts')||(S.view==='addcourt'&&k==='courts')||(S.view==='editprofile'&&k==='profile')||(S.view==='event'&&k==='events'))?'on':'',onclick:()=>go(k)},ico(ic),l))))}

function home(){const p=S.profile;const isO=p.role==='owner';const mineB=S.bookings.filter(b=>isO?b.ownerId===S.uid:b.playerId===S.uid);const open=mineB.filter(b=>b.status==='pending'||b.status==='approved').length;
 return h('div',{class:'rx-home'},checkinBanner(),rxHero(p),rxNY(),rxNext(p),p.role==='player'?rxSports():null,p.role==='player'?rxFeatured():null,h('div',{class:'rx-sec'},h('h2',null,t('rx_services'))),
 h('div',{class:'tiles'},h('button',{class:'tile',onclick:()=>go('events')},ico('trophy'),t('events')),
  h('button',{class:'tile',onclick:()=>go('bookings')},ico('cal'),h('span',null,t('bookings')+' ',open?h('span',{class:'badge'},open):null)),
  isO?h('button',{class:'tile',onclick:()=>go('addcourt',null,true)},ico('plus'),t('addCourt')):h('button',{class:'tile',onclick:()=>go('training')},ico('train'),t('training'))),
 xTiles(),favHome(),homeMap(),h('button',{class:'btn out full',style:'margin-top:12px',onclick:()=>go('support',null,true)},ico('chat'),' '+t('support')),
 S.anns.length?h('div',{class:'sec'},h('h2',null,t('ann'))):null,
 S.anns.slice().sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||b.at-a.at).map(a=>h('div',{class:'card'+(a.pinned?' sel':'')},h('h3',{class:'row',style:'gap:6px'},a.pinned?ico('pin'):null,a.title),h('div',null,a.body))))}

