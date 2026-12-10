/* ===== Gerenciador de saves (#saves, dentro da aba de jogos) =====
   Mostra os saves guardados, o que falta, estatísticas, envio em lote e download de todos. */
(()=>{
const tab=document.getElementById('tab-jogos');if(!tab||!window.SAVES)return;
const wrap=tab.querySelector('.wrap');
const L=(pt,en)=>window.LANG==='en'?en:pt;
const num=n=>n.toLocaleString(LOC);

wrap.insertAdjacentHTML('afterbegin',`<nav class="subnav sh-nav" aria-label="${L('Visão da aba de jogos','Games view')}">
 <a href="#jogos" data-sh="diary">${L('Diário de jogos','Game Log')}</a>
 <a href="#saves" data-sh="saves">${L('Gerenciador de saves','Save Manager')} <span class="sh-count"></span></a></nav>
 <section id="savehub" class="hidden" aria-label="${L('Gerenciador de saves','Save Manager')}"></section>`);
const hub=document.getElementById('savehub');

/* nome e plataforma de um save (jogos principais e extras) */
function info(id){const g=GAMES.find(x=>x[0]===id);if(g)return {nm:g[1],pl:g[2],col:g[3],main:true};
 const x=typeof EXTRAS!=='undefined'&&EXTRAS.find(e=>e.id===(XSV_ID[id]||id));return {nm:x?x.nm:id,pl:x?x.pl||'':'',col:x&&x.col||'#6b7280',main:false}}
const cover=id=>(COVER[id]?COVER[id][0]:[]).map(k=>`<img alt="" loading="lazy" decoding="async" src="${IMSRC(VD(false)[String(k)],192)}">`).join('');

/* lê todos os saves guardados */
async function collect(){await SAVES.load();
 const ids=Object.keys(SAVES.META),order=GAMES.map(g=>g[0]);
 const base=k=>k.split('~')[0];ids.sort((a,b)=>(order.indexOf(base(a))+1||999)-(order.indexOf(base(b))+1||999)||SAVES.META[a].date-SAVES.META[b].date);
 const list=[];for(const id of ids){const g=base(id);let P=null;try{const v=await SAVES.get(id);if(!v)continue;if(SAVES.canRead(g)){const r=SAVES.parse(v.data,g);if(r&&!r.x)P=r}}catch(e){}
  const mons=P?[...P.party,...P.boxes.flatMap(b=>b.list)].filter(m=>m&&!m.egg&&m.n):[];
  const sl=window.SVM&&SVM.slots(g)||[],pos=sl.findIndex(x=>x.key===id)+1;list.push({id,g,meta:SAVES.META[id],P,mons,n:sl.length,pos,active:id===g,lang:window.SVM?SVM.lang(id):'',...info(g)})}
 return list}

let seq=0;
async function draw(){const my=++seq;if(!hub.firstChild)hub.innerHTML=`<p class="note">${L('Carregando os saves…','Loading saves…')}</p>`;
 const list=await collect();if(my!==seq)return;
 const have=new Set(list.map(s=>s.g)),main=[...new Set(list.filter(s=>s.main).map(s=>s.g))],missing=GAMES.filter(g=>!have.has(g[0])),total=GAMES.length;
 tab.querySelector('.sh-count').textContent=list.length||'';
 const mons=list.flatMap(s=>s.mons),species=new Set(mons.map(m=>m.n)).size,shiny=mons.filter(m=>m.shiny).length;
 const mins=list.reduce((a,s)=>a+(s.P?s.P.play.h*60+s.P.play.m:0),0),clear=list.filter(s=>s.P&&s.P.clear).length;
 const size=list.reduce((a,s)=>a+s.meta.size,0),pct=Math.round(main.length/total*100);
 const stat=(v,t)=>`<div><b>${v}</b><span>${t}</span></div>`;
 const row=s=>{const P=s.P,badges=P&&!P.noBadges&&P.badges?`${P.badges.filter(Boolean).length}/${P.badges.length} ${L('insígnias','badges')}`:'';
  const det=P?[esc(P.name||'?'),`${P.play.h}h${String(P.play.m).padStart(2,'0')}`,badges,`${num(s.mons.length)} Pokémon`].filter(Boolean).join(' · '):L('Guardado como backup','Stored as backup');
  return `<li class="sh-row" style="--c:${s.col}"><div class="sh-art">${cover(s.g)}</div><div class="sh-tx"><b>${esc(s.nm)}${s.n>1?` <small class="sh-slot">${L(`save ${s.pos} de ${s.n}`,`save ${s.pos} of ${s.n}`)}${s.active?L(' · em uso',' · in use'):''}</small>`:''}${s.lang?` <span class="svlang">${esc(s.lang)}</span>`:''}</b><span>${det}</span><small>${esc(s.meta.name)} · ${num(Math.round(s.meta.size/1024))} KB · ${new Date(s.meta.date).toLocaleDateString(LOC)}</small></div>
  <div class="sh-act"><button type="button" data-sh-open="${s.id}">${L('Ver','View')}</button><button type="button" data-sh-dl="${s.id}">${L('Baixar','Download')}</button></div></li>`};
 hub.innerHTML=`<div class="sh-head"><div><h2>${L('Seus saves','Your saves')}</h2><p>${L(`<b>${main.length}</b> de ${total} jogos com save guardado`,`<b>${main.length}</b> of ${total} games have a stored save`)}</p></div>
   <div class="sh-btns"><button type="button" class="sh-pri" data-sh-a="add">${L('Adicionar vários saves','Add multiple saves')}</button><button type="button" data-sh-a="all"${list.length?'':' disabled'}>${L('Baixar todos (.zip)','Download all (.zip)')}</button></div></div>
  <div class="sh-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>
  <p class="sh-msg note" role="status" aria-live="polite"></p>
  <div class="sh-stats">${stat(num(Math.floor(mins/60))+'h',L('de jogo somadas','total play time'))}${stat(num(mons.length),L('Pokémon nos saves','Pokémon in saves'))}${stat(num(species),L('espécies diferentes','different species'))}${stat(num(shiny),'shinies')}${stat(num(clear),L('jogos zerados','games beaten'))}${stat(num(Math.round(size/1024))+' KB',L('espaço usado','space used'))}</div>
  <h3>${L('Guardados','Stored')} <small>${list.length}</small></h3>
  ${list.length?`<ul class="sh-list">${list.map(row).join('')}</ul>`:`<div class="sh-empty"><b>${L('Nenhum save ainda','No saves yet')}</b><p>${L('Coloque todos de uma vez: o site descobre de qual jogo é cada arquivo. Também aceita .zip.','Add them all at once: the site figures out which game each file belongs to. .zip works too.')}</p></div>`}
  ${missing.length?`<h3>${L('Ainda sem save','Missing')} <small>${missing.length}</small></h3><div class="sh-miss">${missing.map(g=>`<button type="button" data-sh-open="${g[0]}" style="--c:${g[3]}"><b>${esc(g[1])}</b><span>${esc(g[2].split(' · ')[0])}</span><em aria-hidden="true">+</em></button>`).join('')}</div>`:''}
  <p class="sh-safe">${L('<b>Os saves não saem do seu aparelho.</b> Ficam guardados só neste navegador, então baixe o .zip de vez em quando para ter uma cópia.','<b>Your saves never leave your device.</b> They are stored only in this browser, so download the .zip now and then to keep a copy.')}</p>`}

let ZIP=null;const zipLib=()=>window.JSZip?Promise.resolve(window.JSZip):ZIP||(ZIP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';s.onload=()=>res(window.JSZip);s.onerror=()=>{ZIP=null;rej(new Error('zip'))};document.head.append(s)}));
async function downloadAll(btn){const msg=hub.querySelector('.sh-msg');btn.disabled=true;msg.textContent=L('Preparando o .zip…','Preparing the .zip…');
 try{const Z=await zipLib(),z=new Z();let n=0;
  for(const id of Object.keys(SAVES.META)){const v=await SAVES.get(id);if(!v)continue;const folder=info(id.split('~')[0]).nm.replace(/[\\/:*?"<>|]+/g,'-');const fn=String(v.name||id+'.sav').replace(/[\\/]+/g,'-');z.file(`${folder}/${id.includes('~')?id.split('~')[1]+' - ':''}${fn}`,v.data);n++}
  const a=document.createElement('a');a.href=URL.createObjectURL(await z.generateAsync({type:'blob'}));a.download='meus-saves-pokemon.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  msg.textContent=L(`${n} ${n===1?'save baixado':'saves baixados'} ✓`,`${n} ${n===1?'save':'saves'} downloaded ✓`)}
 catch(e){msg.textContent=L('Não deu para montar o .zip agora (sem internet?). Dá para baixar um por um.','Could not build the .zip (offline?). You can download them one by one.')}
 btn.disabled=false}

hub.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.shA==='add'){const f=document.getElementById('multi-save-file');if(f)f.click();return}
 if(b.dataset.shA==='all'){downloadAll(b);return}
 if(b.dataset.shDl){SAVES.download(b.dataset.shDl);return}
 const id=b.dataset.shOpen;if(!id)return;const g=id.split('~')[0],i=info(g);if(!i.main){saveView(id,i.nm);return}if(id!==g&&window.SVM)SVM.switchTo(g,id).then(()=>openSave(g));else openSave(g)});

function sync(){const on=location.hash==='#saves';tab.classList.toggle('sh-on',on);hub.classList.toggle('hidden',!on);
 tab.querySelectorAll('.sh-nav a').forEach(a=>{const cur=(a.dataset.sh==='saves')===on;a.classList.toggle('on',cur);if(cur)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(on)draw()}
window.addEventListener('hashchange',sync);

/* redesenha quando um save entra ou sai */
let t=null;window.__shChanged=()=>changed();const changed=()=>{clearTimeout(t);t=setTimeout(async()=>{if(location.hash==='#saves')draw();else await count();home()},150)};
for(const k of ['put','del','importAll']){const f=SAVES[k];SAVES[k]=async(...a)=>{const r=await f(...a);changed();return r}}
async function count(){await SAVES.load();tab.querySelector('.sh-count').textContent=Object.keys(SAVES.META).length||''}
function home(){const el=document.getElementById('ini-savecount');if(!el)return;const n=Object.keys(SAVES.META).filter(id=>GAMES.some(g=>g[0]===id)).length;
 el.textContent=n?L(`Você já guardou ${n} de ${GAMES.length} jogos.`,`You have stored ${n} of ${GAMES.length} games.`):''}
count().then(home);sync();
})();
