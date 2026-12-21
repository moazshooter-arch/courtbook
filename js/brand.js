// ---- Mascot: original animated robot (rounded white body, spiral eyes, dithered shading) ----
function rbSpiral(r,turns){let d='';const n=64;for(let i=0;i<=n;i++){const a=i/n*turns*Math.PI*2,rr=r*i/n;d+=(i?'L':'M')+(rr*Math.cos(a)).toFixed(1)+' '+(rr*Math.sin(a)).toFixed(1)}return d}
function mascot(o){o=o||{};const size=o.size||120;
 const eye=(x,y,rot,k,cls)=>'<g transform="translate('+x+' '+y+') rotate('+rot+')"><g class="rb-bl"><ellipse rx="'+14*k+'" ry="'+18*k+'" fill="#0b0b10"/><g class="rb-sp '+cls+'"><path d="'+rbSpiral(10.5*k,2.6)+'" fill="none" stroke="#fff" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></g></g></g>';
 const arm=(x,rot,cls)=>'<g transform="translate('+x+' 140) rotate('+rot+')"><g class="rb-arm '+cls+'"><rect x="-11" y="0" width="22" height="42" rx="11" fill="#fff" class="rb-line"/><rect x="-11" y="0" width="22" height="42" rx="11" fill="url(#rbd1)"/><ellipse cx="0" cy="40" rx="9" ry="5" fill="#1b2478"/></g></g>';
 const leg=(x)=>'<rect x="'+(x-12)+'" y="158" width="24" height="52" rx="12" fill="#fff" class="rb-line"/><rect x="'+(x-12)+'" y="158" width="24" height="52" rx="12" fill="url(#rbd1)"/><ellipse cx="'+x+'" cy="207" rx="10" ry="5" fill="#1b2478"/>';
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 200 232');svg.setAttribute('class','rb');svg.setAttribute('aria-hidden','true');
 svg.innerHTML='<defs>'
  +'<pattern id="rbd1" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="1.1" height="1.1" fill="#1b2478" opacity=".55"/></pattern>'
  +'<pattern id="rbd2" width="2" height="2" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#1b2478"/><rect x="1" y="1" width="1" height="1" fill="#1b2478"/></pattern>'
  +'<mask id="rbm"><rect width="200" height="232" fill="#fff"/><circle cx="88" cy="64" r="49" fill="#000"/></mask>'
  +'<clipPath id="rbt"><rect x="62" y="116" width="76" height="64" rx="30"/></clipPath></defs>'
  +'<ellipse class="rb-sh" cx="100" cy="221" rx="54" ry="7" fill="url(#rbd2)" opacity=".55"/>'
  +'<g class="rb-hop"><g class="rb-bob">'
  +arm(62,26,'rb-l')+arm(138,-26,'rb-r')+leg(80)+leg(120)
  +'<rect x="62" y="116" width="76" height="64" rx="30" fill="#fff" class="rb-line"/>'
  +'<g clip-path="url(#rbt)"><rect x="100" y="110" width="50" height="80" fill="url(#rbd1)"/><rect x="60" y="112" width="90" height="22" fill="url(#rbd2)" opacity=".8"/></g>'
  +'<path d="M70 127Q100 137 130 127" fill="none" stroke="#1b2478" stroke-width="1.4" stroke-dasharray="3 3"/>'
  +'<g class="rb-look"><g class="rb-head">'
  +'<circle cx="58" cy="36" r="17" fill="#fff" class="rb-line"/><circle cx="142" cy="36" r="17" fill="#fff" class="rb-line"/>'
  +'<ellipse cx="62" cy="38" rx="9" ry="8" fill="url(#rbd1)"/><ellipse cx="146" cy="38" rx="9" ry="8" fill="url(#rbd1)"/>'
  +'<circle cx="100" cy="80" r="52" fill="#fff" class="rb-line"/>'
  +'<circle cx="100" cy="80" r="52" fill="url(#rbd1)" mask="url(#rbm)"/>'
  +eye(76,92,20,1,'')+eye(124,92,-20,1.08,'rb-rev')
  +'<path d="M100 28V12" stroke="#1b2478" stroke-width="2.2" stroke-linecap="round"/><circle class="rb-led" cx="100" cy="9" r="4.5" fill="var(--o)"/>'
  +'</g></g></g></g>';
 const w=h('div',{class:'rb-wrap'+(o.cls?' '+o.cls:''),style:'--rbs:'+size+'px',role:'img','aria-label':o.label||''},svg);
 let t=0;w.addEventListener('click',e=>{e.stopPropagation();clearTimeout(t);svg.classList.remove('hop');void svg.getBoundingClientRect();svg.classList.add('hop');if(navigator.vibrate)try{navigator.vibrate(10)}catch(_){}t=setTimeout(()=>svg.classList.remove('hop'),700)});
 return w}
window.addEventListener('pointermove',(()=>{let f=0;return e=>{if(f)return;f=requestAnimationFrame(()=>{f=0;document.querySelectorAll('.rb').forEach(v=>{const r=v.getBoundingClientRect();if(!r.width)return;const dx=(e.clientX-(r.left+r.width/2))/Math.max(260,innerWidth*.35);v.style.setProperty('--rbx',Math.max(-1,Math.min(1,dx)).toFixed(2))})})}})(),{passive:true});
function splash(){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 300 190');svg.setAttribute('class','sp-court');svg.innerHTML='<rect x="4" y="4" width="292" height="182" rx="10" pathLength="1"/><path d="M150 4v182" pathLength="1"/><circle cx="150" cy="95" r="26" pathLength="1"/><path d="M4 55h44v80H4M296 55h-44v80h44" pathLength="1"/>';
 return h('div',{class:'splash'},svg,h('div',{class:'sp-core'},mascot({size:132,cls:'rb-splash'}),h('div',{class:'sp-word',dir:'ltr'},[...'ROVEX'].map((c,i)=>h('span',{class:i>2?'spb':'',style:'--i:'+i},c))),h('small',null,'by Rido'),
  h('div',{class:'sp-ball'},h('i',{class:'ball'}),h('i',{class:'shadow'})),h('div',{class:'sp-bar'},h('i',null))))}

// Admin entry: 5 fast clicks on the logo -> password box. The password is checked against a SHA-256 hash (not stored in plain text).
// This is only a door in the UI: writing admin data still needs an account with admin permission on the page (enforced by the server).
const ADMIN_HASH="a6cb4fb63097c1a18c67fb9447a0c8ccfa794606f9f4f84df0852047dff42912";
let pwFails=0,pwLockUntil=0;try{pwLockUntil=+sessionStorage.getItem('cb_lock')||0}catch(e){}
async function sha(x){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x));return[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}
function adminPrompt(){if(document.getElementById('admbox'))return;const msg=h('div',{class:'err'});const inp=h('input',{type:'password',dir:'ltr',autocomplete:'off',placeholder:t('adminPw')});
 const close=()=>box.remove();
 const go2=async()=>{msg.textContent='';if(Date.now()<pwLockUntil)return msg.textContent=t('locked');let ok=false;try{ok=(await sha(inp.value))===ADMIN_HASH}catch(e){}
  if(!ok){pwFails++;msg.textContent=t('wrongPw');inp.value='';if(pwFails>=3){pwFails=0;pwLockUntil=Date.now()+60000;try{sessionStorage.setItem('cb_lock',String(pwLockUntil))}catch(e){}msg.textContent=t('locked')}return}
  pwFails=0;if(!S.uid){try{sessionStorage.setItem('cb_adm','1')}catch(e){}msg.style.color='var(--b)';msg.textContent=t('adminLoginFirst');setTimeout(close,2600);return}if(!S.isAdmin){msg.textContent=t('noRights');return}close();S.secret=true;go('admin')};
 const box=h('div',{id:'admbox',style:'position:fixed;inset:0;background:rgba(11,16,32,.78);z-index:120;display:flex;align-items:center;justify-content:center;padding:18px'},
  h('div',{class:'card',style:'width:100%;max-width:380px;margin:0'},h('h3',null,t('adminPw')),inp,msg,h('div',{class:'row',style:'margin-top:12px'},h('button',{class:'btn',onclick:go2},t('enter')),h('button',{class:'btn out',onclick:close},t('cancelEdit')))));
 inp.addEventListener('keydown',e=>{if(e.key==='Enter')go2()});document.body.append(box);inp.focus()}
let logoTs=[];function logo(){return h('button',{class:'logo','aria-label':'ROVEX',onclick:()=>{const n=Date.now();logoTs=logoTs.filter(x=>n-x<3000);logoTs.push(n);if(logoTs.length>=5){logoTs=[];adminPrompt()}}},h('img',{class:'lg-mark',src:'assets/icon-192.png',alt:'',width:36,height:36,decoding:'async'}),h('span',{class:'lg-word'},'ROV',h('b',null,'EX')))}
const seenN=new Set();let seenInit=false;
function updTitle(){const c=S.uid?S.notifs.filter(n=>n.to===S.uid&&!n.read).length:0;document.title=(c?'('+c+') ':'')+'ROVEX'}
function showToast(n){let box=document.querySelector('.toasts');if(!box){box=h('div',{class:'toasts','aria-live':'polite'});document.body.appendChild(box)}
 const el=h('div',{class:'toast',role:'status',onclick:()=>{if(!n.read)S.db.doc('notifs/'+n.id).update({read:true});el.remove();nGo(n)}},ico('bell'),h('div',null,nText(n)));
 box.appendChild(el);setTimeout(()=>el.remove(),7000);try{navigator.vibrate&&navigator.vibrate([120,60,120])}catch(e){}
 try{if('Notification' in window&&Notification.permission==='granted'&&document.hidden)new Notification(t('n_new'),{body:nText(n),icon:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#84CC16"/></svg>')})}catch(e){}}
function checkNew(){const mine=S.notifs.filter(n=>n.to===S.uid);if(!seenInit){mine.forEach(n=>seenN.add(n.id));seenInit=true;updTitle();return}
 const fresh=mine.filter(n=>!n.read&&!seenN.has(n.id));mine.forEach(n=>seenN.add(n.id));updTitle();fresh.slice(0,3).forEach(showToast)}
const PAL={
 court:{ar:'روفكس',en:'ROVEX',d:null,l:null,sw:['#071f15','#0c2e20','#C6FF1A']},
 newyear:{ar:'رأس السنة',en:'New Year',d:{o:'#F5C451',ink:'#1a1304',w:'#070b1c',s:'#0d1330',s2:'#151c42'},l:{o:'#8A5F00',ink:'#fff',w:'#FBF7EA',s:'#fff',s2:'#F4EBCB'}},
 mint:{ar:'نعناع',en:'Mint',d:{o:'#2DD4BF',ink:'#031512',w:'#09100f',s:'#0f1817',s2:'#172321'},l:{o:'#0F766E',ink:'#fff',w:'#F0F9F7',s:'#fff',s2:'#DDF1ED'}},
 crimson:{ar:'أحمر ناري',en:'Crimson',d:{o:'#F87171',ink:'#2a0707',w:'#140d0d',s:'#1b1212',s2:'#271a1a'},l:{o:'#B91C1C',ink:'#fff',w:'#FEF3F2',s:'#fff',s2:'#FBE0DD'}},
 arctic:{ar:'جليد',en:'Arctic',d:{o:'#A5F3FC',ink:'#04181c',w:'#0a1114',s:'#10191d',s2:'#192429'},l:{o:'#0E7490',ink:'#fff',w:'#F0FAFC',s:'#fff',s2:'#DDF1F5'}},
 graphite:{ar:'جرافيت',en:'Graphite',d:{o:'#EDEDED',ink:'#111111',w:'#0e0e0f',s:'#151516',s2:'#1e1e20'},l:{o:'#27272A',ink:'#fff',w:'#F6F6F7',s:'#fff',s2:'#EAEAEC'}},
 sage:{ar:'مريمية هادية',en:'Sage',d:{o:'#A3B18A',ink:'#10140c',w:'#11140f',s:'#171b14',s2:'#20251b'},l:{o:'#4F6B3B',ink:'#fff',w:'#F3F5EE',s:'#fff',s2:'#E8EDDF'}},
 peach:{ar:'غروب خوخي',en:'Peach',d:{o:'#FB923C',ink:'#1a0e05',w:'#15110e',s:'#1b1612',s2:'#261f19'},l:{o:'#C2410C',ink:'#fff',w:'#FFF7F0',s:'#fff',s2:'#FDEBDD'}},
 ocean:{ar:'محيط',en:'Ocean',d:{o:'#38BDF8',ink:'#04131c',w:'#0b1016',s:'#111820',s2:'#1a232d'},l:{o:'#0369A1',ink:'#fff',w:'#F1F7FB',s:'#fff',s2:'#E3EEF6'}},
 lavender:{ar:'لافندر',en:'Lavender',d:{o:'#C4B5FD',ink:'#150d2b',w:'#110f17',s:'#171520',s2:'#211e2c'},l:{o:'#6D28D9',ink:'#fff',w:'#F6F3FC',s:'#fff',s2:'#ECE6F8'}},
 rose:{ar:'وردي',en:'Rose',d:{o:'#FB7185',ink:'#2a0a12',w:'#150f11',s:'#1c1417',s2:'#281c21'},l:{o:'#BE123C',ink:'#fff',w:'#FDF2F4',s:'#fff',s2:'#F9E1E6'}},
 mocha:{ar:'موكا',en:'Mocha',d:{o:'#D4A373',ink:'#1d1209',w:'#14110e',s:'#1a1613',s2:'#251f1a'},l:{o:'#8B5E34',ink:'#fff',w:'#F7F1E8',s:'#FFFDF8',s2:'#EFE5D6'}},
 neon:{ar:'ليل نيون',en:'Neon night',d:{o:'#E879F9',ink:'#200626',w:'#0c0a12',s:'#131019',s2:'#1c1826'},l:{o:'#A21CAF',ink:'#fff',w:'#FAF3FC',s:'#fff',s2:'#F2E3F6'}},
 sand:{ar:'رمل الصحراء',en:'Desert sand',d:{o:'#E9C46A',ink:'#1f1704',w:'#14120d',s:'#1a1812',s2:'#25221a'},l:{o:'#A16207',ink:'#fff',w:'#FBF6E9',s:'#fff',s2:'#F3EACB'}}};
const nyOn=()=>{const d=new Date(),m=d.getMonth(),n=d.getDate();return(m===11&&n>=20)||(m===0&&n<=7)};
const palKey=()=>{let k='';try{k=localStorage.getItem('cb_pal')||''}catch(e){}if(!k)k=nyOn()?'newyear':'court';return PAL[k]?k:'court'};
function applyPal(){const r=document.documentElement;r.dataset.pal=palKey();const m=r.dataset.theme==='light'?'l':'d',v=PAL[palKey()][m];['--o','--ink','--w','--s','--s2','--sec'].forEach(n=>r.style.removeProperty(n));if(v){r.style.setProperty('--o',v.o);r.style.setProperty('--ink',v.ink);r.style.setProperty('--w',v.w);r.style.setProperty('--s',v.s);r.style.setProperty('--s2',v.s2);r.style.setProperty('--sec',v.s2)}}
function setPal(k){try{localStorage.setItem('cb_pal',k)}catch(e){}applyPal();render(true);if(window.CBfx)CBfx.confetti()}
function applyTheme(){let m='dark';try{m=localStorage.getItem('cb_theme')||'dark'}catch(e){}if(m==='auto')m=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.dataset.theme=m;applyPal()}
function setTheme(m){try{localStorage.setItem('cb_theme',m)}catch(e){}applyTheme();render(true)}
function menuPanel(){let cur='dark';try{cur=localStorage.getItem('cb_theme')||'dark'}catch(e){}
 const close=()=>{S.menu=false;render(true)};const it=(ic,l,fn,cls)=>h('button',{class:'mi'+(cls?' '+cls:''),role:'menuitem',onclick:()=>{S.menu=false;fn()}},ico(ic),h('span',null,l));
 return h('div',null,h('div',{class:'mback',onclick:close}),h('div',{class:'mpanel',role:'menu'},h('div',{class:'mh'},t('theme')),
  h('div',{class:'seg3'},[['light',t('th_light')],['dark',t('th_dark')],['auto',t('th_auto')]].map(([k,l])=>h('button',{class:cur===k?'on':'','aria-pressed':cur===k?'true':'false',onclick:()=>setTheme(k)},l))),
  it('palette',t('themes'),()=>go('themes',null,true)),it('user',t('profile'),()=>go('editprofile',null,true)),it('chat',t('support'),()=>go('support',null,true)),
  it('globe',t('lang'),()=>{lang=lang==='ar'?'en':'ar';try{localStorage.setItem('cb_lang',lang)}catch(e){}render(true)}),
  ('Notification' in window)?(Notification.permission==='granted'?h('div',{class:'mi',style:'color:var(--mute)'},ico('bell'),h('span',null,t('n_on'))):Notification.permission==='default'?it('bell',t('n_enable'),()=>{try{Notification.requestPermission().then(()=>render(true))}catch(e){}}):null):null,
  it('logout',t('logout'),()=>CB.auth.signOut().then(()=>location.reload()),'dg'),h('div',{class:'mver'},'ROVEX v'+APP_VERSION+' · Rido')))}

function themesPage(){let cur='dark';try{cur=localStorage.getItem('cb_theme')||'dark'}catch(e){}const pk=palKey();const mode=document.documentElement.dataset.theme==='light'?'l':'d';
 return h('div',null,h('button',{class:'chip',onclick:()=>go('home')},t('home')),h('h1',null,t('themes')),h('div',{class:'mute'},t('themesHint')),
  h('div',{class:'seg3',style:'margin:14px 0'},[['light',t('th_light')],['dark',t('th_dark')],['auto',t('th_auto')]].map(([k,l])=>h('button',{class:cur===k?'on':'','aria-pressed':cur===k?'true':'false',onclick:()=>setTheme(k)},l))),
  h('div',{class:'pals'},Object.keys(PAL).map(k=>{const P=PAL[k],v=P[mode]||{w:mode==='l'?'#fafafa':'#141415',s:mode==='l'?'#ffffff':'#19191b',s2:mode==='l'?'#f4f4f5':'#232325',o:mode==='l'?'#4D7C0F':'#84CC16'};
   return h('button',{class:'pal'+(pk===k?' on':''),'aria-pressed':pk===k?'true':'false',onclick:()=>setPal(k)},
    h('span',{class:'pv',style:'background:'+v.w},h('i',{style:'background:'+v.s}),h('i',{style:'background:'+v.s2}),h('b',{style:'background:'+v.o})),
    h('span',{class:'pn2'},lang==='ar'?P.ar:P.en,pk===k?ico('check'):null))})))}

/* ===== welcome for brand-new accounts: animation + voice (welcome.mp3 if present, else the browser voice) ===== */
const WELCOME_KEY=u=>'cb_welcomed_'+u;
function welcomeDue(){const p=S.profile;if(!p||!S.uid||p.blocked)return false;if(!p.created||Date.now()-p.created>30*60*1000)return false;try{return !localStorage.getItem(WELCOME_KEY(S.uid))}catch(e){return false}}
let welcomeAudio=null;
function welcomeLine(p){const n=(p.name||'').split(' ')[0];return lang==='ar'?`أهلاً بيك يا ${n} في روفكس. ملعبك بقى أقرب من أي وقت. يلا نبدأ.`:`Welcome to ROVEX, ${n}. Your court is closer than ever. Let's get started.`}
function speakWelcome(p,btn){
 const done=()=>btn&&btn.classList.remove('on');
 const fallback=()=>{try{if(!('speechSynthesis' in window))return done();speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(welcomeLine(p));u.lang=lang==='ar'?'ar-EG':'en-US';const vs=speechSynthesis.getVoices();const v=vs.find(x=>x.lang===u.lang)||vs.find(x=>x.lang.toLowerCase().startsWith(lang==='ar'?'ar':'en'));if(v)u.voice=v;u.rate=.95;u.onend=done;u.onerror=done;btn&&btn.classList.add('on');speechSynthesis.speak(u)}catch(e){done()}};
 try{if(welcomeAudio){welcomeAudio.pause()}welcomeAudio=new Audio(lang==='ar'?'welcome.mp3':'welcome_en.mp3');welcomeAudio.onended=done;welcomeAudio.onerror=fallback;btn&&btn.classList.add('on');const pr=welcomeAudio.play();if(pr&&pr.catch)pr.catch(fallback)}catch(e){fallback()}}
function maybeWelcome(){if(document.getElementById('welcome')||!welcomeDue())return;const p=S.profile;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 300 190');svg.setAttribute('class','sp-court');svg.innerHTML='<rect x="4" y="4" width="292" height="182" rx="10" pathLength="1"/><path d="M150 4v182" pathLength="1"/><circle cx="150" cy="95" r="26" pathLength="1"/><path d="M4 55h44v80H4M296 55h-44v80h44" pathLength="1"/>';
 const first=(p.name||'').split(' ')[0];const msg={player:t('wlPlayer'),owner:t('wlOwner'),coach:t('wlCoach')}[p.role]||'';
 const snd=h('button',{class:'wl-snd','aria-label':t('wlSound'),onclick:()=>speakWelcome(p,snd)},ico('sound'),h('span',null,t('wlSound')));
 const close=()=>{try{localStorage.setItem(WELCOME_KEY(S.uid),'1')}catch(e){}try{welcomeAudio&&welcomeAudio.pause();speechSynthesis&&speechSynthesis.cancel()}catch(e){}el.classList.add('out');setTimeout(()=>el.remove(),400)};
 const el=h('div',{id:'welcome',class:'welcome',role:'dialog','aria-modal':'true'},svg,
  h('div',{class:'sp-core'},mascot({size:156,cls:'rb-hello'}),
   h('div',{class:'wl-hi'},t('wlHi')),h('div',{class:'sp-word',dir:'ltr'},[...'ROVEX'].map((c,i)=>h('span',{class:i>2?'spb':'',style:'--i:'+(i+3)},c))),
   h('h2',{class:'wl-name'},first),h('p',{class:'wl-msg'},msg),snd,
   h('button',{class:'btn full wl-go',onclick:close},t('wlGo'))));
 document.body.appendChild(el);
 setTimeout(()=>{if(window.CBfx)CBfx.confetti()},700);
 setTimeout(()=>speakWelcome(p,snd),500)}
function langBtn(){return h('button',{class:'chip',onclick:()=>{lang=lang==='ar'?'en':'ar';try{localStorage.setItem('cb_lang',lang)}catch(e){}render(true)}},t('lang'))}

const RESERVED=['admin','administrator','root','support','rovex','courtbook','moderator','owner','coach','official','system','help'];
const validName=n=>{n=(n||'').trim().replace(/\s+/g,' ');const w=n.split(' ');return n.length<=60&&w.length>=3&&w.every(x=>x.length>=2&&/^[\p{L}\u064B-\u065F'’-]+$/u.test(x))};
const validUser=u=>/^[a-z0-9._]{3,30}$/.test(u)&&!/^\.|\.$|\.\./.test(u);
const validPw=p=>/^[A-Z]/.test(p)&&p.length>=8&&p.length<=16;
const LG={mode:'login',email:'',pw:'',name:'',user:'',phone:'',code:'',msg:'',ok:false,busy:false};
function authErr(e){const m=(e&&e.message)||'';if(/database error saving new user|username/i.test(m))return t('userTaken');if(/invalid login/i.test(m))return t('badLogin');if(/already|registered/i.test(m))return t('emailUsed');if(/at least|weak|password should/i.test(m))return t('weakPw');if(/not confirmed/i.test(m))return t('notConfirmed');if(/rate limit|too many|only request this after/i.test(m))return t('tooManyTries');if(/invalid.*email|email.*invalid|unable to validate/i.test(m))return t('badEmail');return m||t('error')}
function setupScreen(){return h('div',null,h('div',{class:'top'},logo(),langBtn()),h('div',{class:'wrap'},h('div',{class:'hero'},h('h1',null,t('setupTitle'))),h('p',{style:'font-weight:700'},t('setupMsg'))))}
function recoveryScreen(){S.editing=true;let pw='',pw2='';const msg=h('div',{class:'err'});const btn=h('button',{class:'btn full',style:'margin-top:14px'},t('setPw'));
 btn.onclick=async()=>{msg.textContent='';msg.style.color='';if(!validPw(pw))return msg.textContent=t('badPw');if(pw!==pw2)return msg.textContent=lang==='ar'?'الباسورد مش متطابق':'Passwords do not match';btn.disabled=true;const r=await CB.auth.updateUser({password:pw});if(r.error){msg.textContent=/session/i.test(r.error.message||'')?t('linkExpired'):authErr(r.error);btn.disabled=false;return}
  msg.style.color='var(--b)';msg.textContent=t('pwChanged');history.replaceState(null,'',location.pathname);setTimeout(()=>location.reload(),1000)};
 return h('div',null,h('div',{class:'top'},logo(),langBtn()),h('div',{class:'wrap'},h('div',{class:'hero'},h('div',{class:'sub'},'ROVEX'),h('h1',null,t('newPw'))),field(t('newPw'),h('input',{type:'password',autocomplete:'new-password',maxlength:16,oninput:e=>pw=e.target.value})),h('div',{class:'mute',style:'font-size:13px;margin:2px 0 12px'},t('pwHint')),field(lang==='ar'?'أعد كتابة الباسورد':'Repeat password',h('input',{type:'password',autocomplete:'new-password',onkeydown:e=>{if(e.key==='Enter')btn.click()},oninput:e=>pw2=e.target.value})),msg,btn,h('button',{class:'btn out full',style:'margin-top:10px',onclick:async()=>{history.replaceState(null,'',location.pathname);try{await CB.auth.signOut()}catch(e){}location.reload()}},t('back'))))}
function loginScreen(){S.editing=true;const cfg=window.CB_CONFIG||{};const m=LG.mode;
 const mode=x=>{LG.mode=x;LG.msg='';LG.ok=false;render(true)};
 const run=async fn=>{LG.busy=true;LG.msg='';LG.ok=false;render(true);try{await fn()}catch(e){LG.msg=authErr(e)}LG.busy=false;render(true)};
 const inp=(k,type,ex)=>h('input',{type:type||'text',value:LG[k],oninput:e=>LG[k]=e.target.value,onkeydown:e=>{if(e.key==='Enter'){e.preventDefault();const b=document.querySelector('.lgsub');if(b)b.click()}},...(ex||{})});
 const msg=h('div',{class:'err',style:LG.ok?'color:var(--b)':''},LG.msg);
 const tabs=h('div',{class:'row',style:'margin:14px 0'},[['login',t('lgLogin')],['signup',t('lgSignup')]].map(([k,l])=>h('button',{class:'chip'+((m===k||(k==='login'&&m==='forgot'))?' on':''),onclick:()=>mode(k)},l)));
 const submit=label=>h('button',{class:'btn full lgsub',style:'margin-top:14px',disabled:LG.busy},LG.busy?t('loading'):label);
 let form;
 if(m==='login'){const b=submit(t('lgLogin'));b.onclick=()=>run(async()=>{if(!LG.email||!LG.pw)throw{message:t('required')};const r=await CB.auth.signInWithPassword({email:LG.email.trim(),password:LG.pw});if(r.error)throw r.error});
  form=[field(t('lgEmail'),inp('email','email',{dir:'ltr',autocomplete:'email'})),field(t('lgPw'),inp('pw','password',{autocomplete:'current-password'})),msg,b,h('button',{class:'btn out full',style:'margin-top:10px',onclick:()=>mode('forgot')},t('lgForgot'))]}
 else if(m==='signup'){const b=submit(t('lgSignup'));b.onclick=()=>run(async()=>{const nm=LG.name.trim().replace(/\s+/g,' ');const us=LG.user.trim().toLowerCase();
   if(!validName(nm))throw{message:t('badName')};if(!validUser(us))throw{message:t('badUser')};if(RESERVED.includes(us))throw{message:t('userReserved')};
   if(!LG.email.trim())throw{message:t('required')};if(!validPw(LG.pw))throw{message:t('badPw')};
   const av=await CB.sb.rpc('username_available',{u:us});if(av.error)throw av.error;if(av.data===false)throw{message:t('userTaken')};
   const r=await CB.auth.signUp({email:LG.email.trim(),password:LG.pw,options:{data:{full_name:nm,username:us},emailRedirectTo:location.origin+location.pathname}});if(r.error)throw r.error;
   if(!r.data.session){LG.ok=true;LG.msg=t('lgConfirmSent');LG.mode='login'}});
  const hint=x=>h('div',{class:'mute',style:'font-size:13px;margin:2px 0 12px'},x);
  form=[field(t('lgName'),inp('name','text',{autocomplete:'name',maxlength:60})),hint(t('nameHint')),field(t('lgUser'),inp('user','text',{dir:'ltr',autocomplete:'username',maxlength:30,autocapitalize:'none',spellcheck:'false'})),hint(t('userHint')),field(t('lgEmail'),inp('email','email',{dir:'ltr',autocomplete:'email'})),field(t('lgPw'),inp('pw','password',{autocomplete:'new-password',maxlength:16})),hint(t('pwHint')),msg,b]}
 else if(m==='forgot'){const b=submit(t('lgForgotGo'));b.onclick=()=>run(async()=>{if(!LG.email)throw{message:t('required')};const r=await CB.auth.resetPasswordForEmail(LG.email.trim(),{redirectTo:location.origin+location.pathname});if(r.error)throw r.error;LG.ok=true;LG.msg=t('lgForgotSent')});
  form=[field(t('lgEmail'),inp('email','email',{dir:'ltr'})),msg,b,h('button',{class:'btn out full',style:'margin-top:10px',onclick:()=>mode('login')},t('back'))]}
 else if(m==='phone'){const b=submit(t('lgSend'));b.onclick=()=>run(async()=>{if(!isEg(LG.phone))throw{message:t('badPhone')};const r=await CB.auth.signInWithOtp({phone:'+20'+LG.phone.slice(1)});if(r.error)throw r.error;LG.mode='otp'});
  form=[field(t('phone'),inp('phone','tel',{dir:'ltr',maxlength:11,inputmode:'tel'})),msg,b,h('button',{class:'btn out full',style:'margin-top:10px',onclick:()=>mode('login')},t('back'))]}
 else{const b=submit(t('lgVerify'));b.onclick=()=>run(async()=>{const r=await CB.auth.verifyOtp({phone:'+20'+LG.phone.slice(1),token:LG.code.trim(),type:'sms'});if(r.error)throw r.error});
  form=[field(t('lgCode'),inp('code','text',{dir:'ltr',inputmode:'numeric',maxlength:6})),msg,b,h('button',{class:'btn out full',style:'margin-top:10px',onclick:()=>mode('phone')},t('back'))]}
 const social=(m==='login'||m==='signup')?[ (cfg.GOOGLE||cfg.PHONE_OTP)?h('div',{class:'mute',style:'text-align:center;margin:16px 0 8px;font-weight:800'},t('lgOr')):null,
  cfg.GOOGLE?h('button',{class:'btn out full',onclick:()=>run(async()=>{const r=await CB.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});if(r.error)throw r.error})},t('lgGoogle')):null,
  cfg.PHONE_OTP?h('button',{class:'btn out full',style:'margin-top:10px',onclick:()=>mode('phone')},t('lgPhone')):null]:null;
 return h('div',null,h('div',{class:'top'},logo(),langBtn()),h('div',{class:'wrap'},h('div',{class:'hero'},h('div',{class:'sub'},'ROVEX'),h('h1',null,m==='signup'?t('lgSignup'):t('lgLogin'))),
  (m==='login'||m==='signup')?tabs:h('div',{style:'height:14px'}),form,social))}


applyTheme();
