/* ===== Instalar como app e usar sem internet ===== */
(()=>{
if(!('serviceWorker' in navigator))return;
const L=(pt,en)=>window.LANG==='en'?en:pt;
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);

navigator.serviceWorker.register('sw.js').catch(e=>console.warn('Modo sem internet indisponível:',e));
const offlineImages=()=>navigator.serviceWorker.ready.then(r=>r.active&&r.active.postMessage('offline-images'));
if(standalone){offlineImages();return}

/* o navegador avisa quando dá para instalar; guardamos o aviso para usar no clique */
let prompt=null;
async function install(){if(!prompt)return false;const p=prompt;prompt=null;p.prompt();const c=await p.userChoice;return c&&c.outcome==='accepted'}

/* cartão no Início */
let card=null;
const anchor=document.querySelector('.ini-saves');
if(anchor){anchor.insertAdjacentHTML('afterend',`<section class="ini-app" hidden><div><h3>${L('Instale no celular','Install on your phone')}</h3>
 <p>${ios?L('No Safari, toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>. O site vira um app e abre sem internet.','In Safari, tap <b>Share</b> and then <b>Add to Home Screen</b>. The site becomes an app and opens offline.'):L('O site vira um app na sua tela inicial e abre sem internet.','The site becomes an app on your home screen and opens offline.')}</p></div>
 ${ios?'':`<button type="button" class="ini-btn">${L('Instalar app','Install app')}</button>`}</section>`);
 card=document.querySelector('.ini-app');if(ios)card.hidden=false;
 const b=card.querySelector('button');if(b)b.addEventListener('click',async()=>{if(await install()){card.hidden=true;close('done')}})}

/* ---------- pop-up pequeno no canto (some depois de instalado) ---------- */
const K='pwa-pop',DAY=864e5;
const rd=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){return {}}};
const wr=o=>{try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}};
function eligible(){const s=rd();if(s.installed||s.never)return false;if(s.until&&Date.now()<s.until)return false;return !!prompt||ios}
/* "Agora não": volta em 7 dias; na terceira vez não pergunta mais */
function close(kind){const e=document.getElementById('pwa-pop');if(e){e.classList.add('out');setTimeout(()=>e.remove(),320)}
 const s=rd();if(kind==='later'){s.count=(s.count||0)+1;s.until=Date.now()+7*DAY;if(s.count>=3)s.never=true}if(kind==='done')s.installed=true;wr(s)}
function show(){
 if(document.getElementById('pwa-pop')||!eligible())return;
 /* espera se tiver alguma janela aberta */
 if(document.hidden||[...document.querySelectorAll('#modal,#layout-pick,.acc-ask,.cfm')].some(x=>getComputedStyle(x).display!=='none')){arm(8000);return}
 const el=document.createElement('div');el.id='pwa-pop';el.setAttribute('role','dialog');el.setAttribute('aria-label',L('Instalar o app','Install the app'));
 const share='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
 el.innerHTML=`<div class="pwa-in"><img src="icons/icon-192.png" alt="" width="48" height="48"><div><b>${L('Instalar o app?','Install the app?')}</b>
  <p>${prompt?L('Abra direto da tela inicial, em tela cheia e sem internet.','Open it from your home screen, full screen and offline.'):L(`No Safari, toque em ${share} Compartilhar e depois em <b>Adicionar à Tela de Início</b>.`,`In Safari, tap ${share} Share and then <b>Add to Home Screen</b>.`)}</p></div></div>
  <div class="pwa-b"><button type="button" data-p="later">${L('Agora não','Not now')}</button><button type="button" class="p" data-p="${prompt?'go':'ok'}">${prompt?L('Instalar','Install'):L('Entendi','Got it')}</button></div>`;
 el.addEventListener('click',async e=>{const b=e.target.closest('[data-p]');if(!b)return;e.stopPropagation();
  if(b.dataset.p==='go')close(await install()?'done':'later');else close('later')});
 document.body.appendChild(el)}
let timer=null;function arm(ms){clearTimeout(timer);timer=setTimeout(show,ms)}

window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;if(card)card.hidden=false;arm(4000)});
window.addEventListener('appinstalled',()=>{if(card)card.hidden=true;close('done');offlineImages()});
if(ios)arm(8000);
})();
