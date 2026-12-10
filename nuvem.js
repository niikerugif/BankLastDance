/* ===== Conta opcional: o mesmo progresso no celular e no PC =====
   Só aparece quando o site está num servidor com login (pasta server/). Sem conta, nada muda:
   o progresso continua no navegador e dá para baixar o JSON. */
(async()=>{
const L=(pt,en)=>window.LANG==='en'?en:pt;
const API='api',TK='tracker-token',ST='cloud-state';
const rd=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const wr=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
const state=()=>{try{return JSON.parse(rd(ST))||{}}catch(e){return {}}};
const saveState=s=>wr(ST,JSON.stringify(s));

let server=null;
try{const r=await fetch(API+'/health',{cache:'no-store'});if(r.ok)server=await r.json()}catch(e){}
const offline=!server&&rd(TK)&&!navigator.onLine;
if(!(server&&server.ok)&&!offline)return;

async function call(method,path,body){
 const h={'Content-Type':'application/json'};if(rd(TK))h.Authorization='Bearer '+rd(TK);
 const r=await fetch(API+path,{method,headers:h,body:body?JSON.stringify(body):undefined});
 const j=await r.json().catch(()=>({}));
 if(!r.ok){const e=new Error(j.error||'http '+r.status);e.status=r.status;throw e}
 return j}

/* ---------- o que existe neste aparelho ---------- */
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return s.length+':'+h};
let filesReady=null;const loadFiles=()=>filesReady||(filesReady=Promise.all([SAVES.load(),prLoad()]));
const sig={
 progress:()=>hash(JSON.stringify(BACKUP_KEYS.map(k=>rd(k)))),
 files:()=>hash(JSON.stringify([Object.keys(SAVES.META).sort().map(k=>[k,SAVES.META[k].date,SAVES.META[k].size]),Object.keys(PR).sort().map(k=>[k,(PR[k].thumb||'').length,(PR[k].thumb||'').slice(-24)])]))};
const parse=k=>{try{return JSON.parse(rd(k))||{}}catch(e){return {}}};
const any=o=>Object.values(o||{}).some(Boolean);
const hasData={
 progress:()=>['livingdex-forms-v2','livingdex-shiny-v1','livingdex-807-v1'].some(k=>/[^A]/.test((rd(k)||'').slice(4)))
  ||any(parse('evboxes-v1'))||any(parse('dreamworld-v1'))
  ||Object.entries(parse('jogos-v1')).some(([k,s])=>s&&(k==='demos'?any(s):s.h||s.p||s.r||s.n||s.e||s.z||any(s.L)||any(s.F)||(s.t||[]).some(Boolean)))
  ||(parse('ribbonquest-v1').s||[]).some(x=>x&&x.k)
  ||(parse('custom-boxes-v1').boxes||[]).some(b=>(b.slots||[]).some(Boolean)),
 files:()=>Object.keys(SAVES.META).length>0||Object.keys(PR).length>0};
const read={
 progress:async()=>({keys:Object.fromEntries(BACKUP_KEYS.map(k=>[k,rd(k)]))}),
 files:async()=>({saves:await SAVES.exportAll(),prints:await prExport()})};
const clearStore=(db,store)=>new Promise((res,rej)=>{const r=indexedDB.open(db,1);r.onupgradeneeded=()=>r.result.createObjectStore(store);r.onerror=()=>rej(r.error);
 r.onsuccess=()=>{const d=r.result,t=d.transaction(store,'readwrite');t.objectStore(store).clear();t.oncomplete=()=>{d.close();res()};t.onerror=()=>rej(t.error)}});
const apply={
 progress:async d=>{for(const k of BACKUP_KEYS){const v=d.keys?d.keys[k]:null;if(typeof v==='string')localStorage.setItem(k,v);else localStorage.removeItem(k)}},
 files:async d=>{await clearStore('tracker-saves','saves');await clearStore('tracker-prints','prints');
  for(const k of Object.keys(SAVES.META))delete SAVES.META[k];for(const k of Object.keys(PR))delete PR[k];
  await SAVES.importAll(d.saves||{});await prImport(d.prints||{});await SAVES.load();await prLoad()}};

/* ---------- sincronizar ---------- */
let user=null,status='',busy=false,again=false;
const say=t=>{status=t;const el=document.getElementById('acc-status');if(el)el.textContent=t;paintButton()};
const now=()=>new Date().toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'});

async function push(part,force){const s=state(),mark=sig[part](),data=await read[part]();
 const r=await call('PUT','/data/'+part,{data,base:s[part]?s[part].at:null,force:!!force});
 const n=state();n[part]={at:r.updated_at,sig:mark};saveState(n)}
async function pull(part){const r=await call('GET','/data/'+part);if(!r.data)return false;await apply[part](r.data);const n=state();n[part]={at:r.updated_at,sig:sig[part]()};saveState(n);return true}

async function sync(){
 if(!user||!rd(TK))return;if(busy){again=true;return}busy=true;
 try{
  await loadFiles();say(L('Sincronizando…','Syncing…'));
  const {parts}=await call('GET','/data'),s=state(),todo=[],conflict=[];
  for(const p of ['files','progress']){
   const remote=parts[p]||null,known=s[p];
   const remoteChanged=remote&&(!known||known.at!==remote);
   const localChanged=known?known.sig!==sig[p]():hasData[p]();
   if(!remote){if(localChanged||known)todo.push([p,'force'])}
   else if(remoteChanged&&localChanged)conflict.push(p);
   else if(remoteChanged)todo.push([p,'pull']);
   else if(localChanged)todo.push([p,'push'])}
  if(conflict.length){const keep=await askConflict();if(!keep){say(L('Sincronização pausada: escolha qual progresso manter.','Sync paused: choose which progress to keep.'));return}
   conflict.forEach(p=>todo.push([p,keep==='cloud'?'pull':'force']))}
  let pulled=false;
  for(const [p,what] of todo){if(what==='pull')pulled=await pull(p)||pulled;else await push(p,what==='force')}
  if(pulled){say(L('Progresso recebido. Atualizando…','Progress received. Reloading…'));location.reload();return}
  say(L(`Tudo salvo na sua conta às ${now()}.`,`Everything saved to your account at ${now()}.`));
 }catch(e){
  if(e.status===401){logout();say('')}
  else if(e.status===409){again=true}
  else if(e.status===413)say(L('Seus saves e fotos passaram do limite da conta (60 MB). Use o backup em JSON.','Your saves and photos are over the account limit (60 MB). Use the JSON backup.'));
  else say(L('Sem conexão agora. O progresso fica neste aparelho e sobe depois.','No connection. Progress stays on this device and uploads later.'));
 }finally{busy=false;if(again){again=false;setTimeout(sync,1500)}}}

let asking=null;
function askConflict(){if(asking)return asking;
 return asking=new Promise(res=>{const el=document.createElement('div');el.className='acc-ask';el.setAttribute('role','alertdialog');el.setAttribute('aria-modal','true');
  el.innerHTML=`<div><h3>${L('Qual progresso você quer manter?','Which progress do you want to keep?')}</h3>
  <p>${L('Este aparelho e a sua conta têm informações diferentes. O que você não escolher será substituído. Na dúvida, baixe o JSON deste aparelho antes.','This device and your account have different data. The one you do not pick will be replaced. If unsure, download this device\'s JSON first.')}</p>
  <button type="button" class="pri" data-k="cloud">${L('Usar o da minha conta','Use my account\'s')}</button>
  <button type="button" data-k="local">${L('Usar o deste aparelho','Use this device\'s')}</button>
  <button type="button" data-k="json">${L('Baixar o JSON deste aparelho','Download this device\'s JSON')}</button>
  <button type="button" data-k="">${L('Decidir depois','Decide later')}</button></div>`;
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.dataset.k==='json'){document.getElementById('backup-save').click();return}el.remove();asking=null;res(b.dataset.k||null)});
  document.body.append(el)})}

/* percebe mudanças e envia sozinho */
setInterval(()=>{if(!user||busy||asking||document.hidden)return;const s=state();const changed=['progress','files'].some(p=>p==='files'&&!filesReady?false:s[p]?s[p].sig!==sig[p]():hasData[p]());if(changed)sync()},5000);
document.addEventListener('visibilitychange',()=>{if(!asking)sync()});
addEventListener('online',()=>sync());

/* ---------- conta ---------- */
async function enter(j){wr(TK,j.token);if(state().uid!==j.user.id)saveState({uid:j.user.id});user=j.user;wr('tracker-email',j.user.email);paintButton();account();await sync()}
function logout(){wr(TK,null);wr(ST,null);wr('tracker-email',null);user=null;paintButton()}
const friendly=e=>{const m=String(e.message||e);
 if(/invalid email/.test(m))return L('Digite um e-mail válido.','Enter a valid email.');
 if(/weak password/.test(m))return L('A senha precisa ter pelo menos 8 caracteres.','The password needs at least 8 characters.');
 if(/email exists/.test(m))return L('Esse e-mail já tem conta. Use Entrar.','That email already has an account. Use Sign in.');
 if(/credentials/.test(m))return L('E-mail ou senha incorretos.','Wrong email or password.');
 if(/too many/.test(m))return L('Muitas tentativas. Espere um pouco e tente de novo.','Too many attempts. Wait a bit and try again.');
 return L('Não deu certo agora. Tente de novo em instantes.','Something went wrong. Try again shortly.')};

function open(title,html){document.getElementById('mtitle').textContent=title;mbody.onclick=mbody.onchange=mbody.oninput=null;mbody.innerHTML=html;modal.classList.remove('wide','hidden')}
function account(){
 if(user){open(L('Sua conta','Your account'),`<div class="acc"><p class="acc-who">${L('Você entrou como','Signed in as')} <b>${esc(user.email)}</b></p>
   <p class="note" id="acc-status" role="status" aria-live="polite">${esc(status)}</p>
   <p class="note">${L('Entre com este mesmo e-mail no celular ou no computador para abrir o mesmo progresso, saves e fotos.','Sign in with this email on your phone or computer to open the same progress, saves and photos.')}</p>
   <button type="button" class="acc-pri" data-a="sync">${L('Sincronizar agora','Sync now')}</button>
   <button type="button" data-a="json">${L('Baixar JSON (cópia sua)','Download JSON (your copy)')}</button>
   <button type="button" data-a="out">${L('Sair da conta','Sign out')}</button>
   <p class="note">${L('Ao sair, o progresso continua neste aparelho.','When you sign out, progress stays on this device.')}</p></div>`);
  mbody.onclick=e=>{const a=e.target.closest('[data-a]');if(!a)return;if(a.dataset.a==='sync')sync();if(a.dataset.a==='json')document.getElementById('backup-save').click();if(a.dataset.a==='out'){logout();account()}};return}
 let mode='in';
 open(L('Entrar','Sign in'),`<div class="acc">
  <p>${L('<b>É opcional.</b> Com uma conta, o mesmo progresso abre no celular e no PC. Sem conta, tudo continua salvo neste navegador e você pode baixar o JSON.','<b>It\'s optional.</b> With an account, the same progress opens on your phone and PC. Without one, everything stays in this browser and you can download the JSON.')}</p>
  <div class="acc-tabs" role="tablist"><button type="button" role="tab" data-m="in" aria-selected="true">${L('Entrar','Sign in')}</button><button type="button" role="tab" data-m="up" aria-selected="false">${L('Criar conta','Create account')}</button></div>
  <form id="acc-form" novalidate><label>E-mail<input type="email" id="acc-em" autocomplete="email" required></label>
  <label>${L('Senha','Password')}<input type="password" id="acc-pw" autocomplete="current-password" minlength="8" required></label>
  <button type="submit" class="acc-pri">${L('Entrar','Sign in')}</button></form>
  <div id="acc-google"></div>
  <p class="acc-msg" role="alert"></p>
  <p class="note">${L('Guarde sua senha: ainda não dá para recuperar por e-mail.','Keep your password safe: it cannot be recovered by email yet.')}</p></div>`);
 const form=mbody.querySelector('#acc-form'),msg=mbody.querySelector('.acc-msg'),go=form.querySelector('[type=submit]');
 mbody.onclick=e=>{const t=e.target.closest('[data-m]');if(!t)return;mode=t.dataset.m;mbody.querySelectorAll('[data-m]').forEach(x=>x.setAttribute('aria-selected',String(x===t)));
  go.textContent=mode==='up'?L('Criar conta','Create account'):L('Entrar','Sign in');form.querySelector('#acc-pw').autocomplete=mode==='up'?'new-password':'current-password';msg.textContent=''};
 form.onsubmit=async e=>{e.preventDefault();const email=form.querySelector('#acc-em').value.trim(),password=form.querySelector('#acc-pw').value;
  if(!/^\S+@\S+\.\S+$/.test(email)){msg.textContent=friendly(new Error('invalid email'));return}
  if(password.length<8){msg.textContent=friendly(new Error('weak password'));return}
  go.disabled=true;msg.textContent='';
  try{await enter(await call('POST','/auth/'+(mode==='up'?'signup':'login'),{email,password}))}catch(x){msg.textContent=friendly(x);go.disabled=false}};
 if(server&&server.googleClientId)google(mbody.querySelector('#acc-google'),msg)}
function google(host,msg){const draw=()=>{window.google.accounts.id.initialize({client_id:server.googleClientId,callback:async r=>{try{await enter(await call('POST','/auth/google',{idToken:r.credential}))}catch(x){msg.textContent=friendly(x)}}});
  window.google.accounts.id.renderButton(host,{theme:'outline',size:'large',shape:'pill',text:'continue_with',width:280,locale:window.LANG==='en'?'en':'pt-BR'})};
 if(window.google&&window.google.accounts)return draw();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=draw;document.head.append(s)}

/* ---------- botão no topo e explicação no Início ---------- */
const tools=document.querySelector('.hdtools');
if(tools)tools.insertAdjacentHTML('afterbegin','<button type="button" class="accbtn" id="acc-btn"></button>');
function paintButton(){const b=document.getElementById('acc-btn');if(!b)return;
 const label=user?L('Sua conta','Your account'):L('Entrar','Sign in');
 b.innerHTML=`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg><span>${label}</span>${user?'<i aria-hidden="true"></i>':''}`;
 b.setAttribute('aria-label',label);b.title=user?user.email:label}
document.getElementById('acc-btn')?.addEventListener('click',account);

const warn=document.querySelector('#tab-inicio .ini-warn'),steps=document.querySelector('#tab-inicio .ini-steps');
if(warn&&steps){
 warn.innerHTML=`<p>${L('<b>O progresso é salvo sozinho, na hora, neste navegador.</b> Você não precisa de conta. Para não perder nada ou usar em outro aparelho, tem duas opções, e dá para usar as duas.','<b>Progress is saved automatically in this browser.</b> You don\'t need an account. To keep it safe or use another device, you have two options, and you can use both.')}</p>`;
 steps.innerHTML=`<div class="ini-step"><i>1</i><div><b>${L('Criar uma conta (opcional)','Create an account (optional)')}</b><p>${L('Entre com e-mail e senha e o progresso, os saves e as fotos ficam guardados na conta. Abra no celular ou no PC com o mesmo e-mail.','Sign in with email and password and your progress, saves and photos are stored in your account. Open it on phone or PC with the same email.')}</p><button type="button" class="ini-btn" data-acc>${L('Entrar ou criar conta','Sign in or create account')}</button></div></div>
 <div class="ini-step"><i>2</i><div><b>${L('Baixar o JSON','Download the JSON')}</b><p>${L('Sem conta: clique em <b>Backup → Salvar Progresso (JSON)</b>. No outro aparelho, use <b>Backup → Abrir Progresso (JSON)</b>. Também serve como cópia extra para quem tem conta.','No account: click <b>Backup → Save Progress (JSON)</b>. On the other device, use <b>Backup → Open Progress (JSON)</b>. It also works as an extra copy if you have an account.')}</p></div></div>`;
 steps.querySelector('[data-acc]').addEventListener('click',account)}

/* ---------- avisos sobre os saves: com conta disponível, eles podem sair do aparelho ---------- */
const SAFE=L('<b>Sem conta, o save não sai do seu aparelho:</b> ele é lido no próprio navegador e fica só ali e no seu JSON. <b>Se você entrar numa conta,</b> ele também é guardado nela, para abrir no celular e no PC.','<b>Without an account, your save never leaves your device:</b> it is read in the browser and stays there and in your JSON. <b>If you sign in,</b> it is also stored in your account so you can open it on phone and PC.');
const fixSafe=()=>document.querySelectorAll('.ini-safe,.svsafe,.sh-safe').forEach(el=>{if(!el.dataset.cloud){el.dataset.cloud='1';el.innerHTML=SAFE}});
new MutationObserver(fixSafe).observe(document.body,{childList:true,subtree:true});fixSafe();

/* ---------- começar ---------- */
paintButton();
if(rd(TK)){
 try{user=(await call('GET','/me')).user;paintButton();sync()}
 catch(e){if(e.status===401)logout();else{user={email:rd('tracker-email')||''};say(L('Sem conexão agora.','No connection right now.'))}}
 paintButton()}
})();
