/* ===== Painel "O que falta", topo compacto, filtros recolhidos, ajuda recolhível e estados vazios ===== */
(()=>{
const L=(pt,en)=>window.LANG==='en'?en:pt;
const root=document.documentElement;
const num=n=>n.toLocaleString(LOC);

/* ---------- qual aba está aberta (o estilo do topo depende disso) ---------- */
function tabOf(){const h=location.hash.slice(1);
 if(['living-dex','living-dex-shiny','jogos','ribbon-quest','minhas-boxes'].includes(h))return h;
 if(h==='saves')return 'jogos';if(['eventos','eventos-boxes','dream-world'].includes(h))return 'eventos';return 'inicio'}
function onRoute(){root.dataset.tab=tabOf();fade();if(root.dataset.tab==='inicio')drawTodo()}
addEventListener('hashchange',onRoute);

/* ---------- abas: esmaece a borda quando dá para rolar ---------- */
const tabs=document.querySelector('header .tabs');
function fade(){if(!tabs)return;const max=tabs.scrollWidth-tabs.clientWidth;tabs.classList.toggle('more-r',max>4&&tabs.scrollLeft<max-4);tabs.classList.toggle('more-l',max>4&&tabs.scrollLeft>4)}
if(tabs){tabs.addEventListener('scroll',fade,{passive:true});addEventListener('resize',fade)}

/* ---------- eventos: filtros num botão no celular ---------- */
const bar=document.getElementById('bar');
if(bar){bar.insertAdjacentHTML('beforeend',`<button type="button" class="fbtn" aria-expanded="false" aria-controls="bar">${L('Filtros','Filters')} <b></b></button>`);
 const btn=bar.querySelector('.fbtn'),wrap=bar.closest('.bar');
 const count=()=>{let n=0;try{if(fg!=='all')n++;if(fs!=='all')n++;if(typeof fsh!=='undefined'&&fsh!=='all')n++;if(fr!=='all')n++}catch(e){}btn.querySelector('b').textContent=n||''};
 btn.addEventListener('click',e=>{e.stopPropagation();const open=!wrap.classList.contains('fopen');wrap.classList.toggle('fopen',open);btn.setAttribute('aria-expanded',String(open))});
 bar.addEventListener('click',()=>setTimeout(count,0));bar.addEventListener('change',()=>setTimeout(count,0));count()}

/* ---------- textos de ajuda longos viram "Como usar esta aba" ---------- */
function helpify(){document.querySelectorAll('body>div[id^="tab-"] p.note').forEach(p=>{
 if(p.textContent.length<160||p.id||p.getAttribute('role')||p.closest('details,.card,#savehub,.svwrap,.gi,.ms,.dwhero'))return;
 const d=document.createElement('details');d.className='help';d.innerHTML=`<summary>${L('Como usar esta aba','How to use this tab')}</summary>`;p.before(d);d.append(p)})}

/* ---------- Minhas Boxes vazia ---------- */
const cb=document.getElementById('custom-boxes');
function emptyBoxes(){if(!cb)return;const has=cb.querySelector('.custom-box');const e=cb.querySelector('.cb-empty');
 if(has){if(e)e.remove();return}if(e)return;
 cb.insertAdjacentHTML('afterbegin',`<div class="cb-empty"><h3>${L('Monte suas primeiras boxes','Build your first boxes')}</h3>
  <p>${L('Comece por uma lista pronta, como o time inteiro do Ash ou todos os Pokémon do Dream World, ou crie uma box vazia e escolha você mesmo.','Start from a ready-made list, like Ash\'s whole team or every Dream World Pokémon, or create an empty box and pick them yourself.')}</p>
  <div><button type="button" class="pri" data-cbe="preset">${L('Ver listas prontas','See ready-made lists')}</button><button type="button" data-cbe="add">${L('Criar box vazia','Create empty box')}</button></div></div>`)}
if(cb)cb.addEventListener('click',e=>{const b=e.target.closest('[data-cbe]');if(!b)return;document.getElementById(b.dataset.cbe==='preset'?'custom-preset':'custom-add').click()});

let t=null;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(()=>{helpify();emptyBoxes()},60)}).observe(document.body,{childList:true,subtree:true});

/* ---------- painel "O que falta" no Início ---------- */
const DEADLINE=Date.UTC(2027,1,26,3);
function drawTodo(){const anchor=document.querySelector('#tab-inicio .ini-saves');if(!anchor)return;
 let box=document.getElementById('todo');if(!box){anchor.insertAdjacentHTML('beforebegin','<section class="todo-panel" id="todo" aria-labelledby="todo-h"></section>');box=document.getElementById('todo')}
 const days=Math.max(0,Math.ceil((DEADLINE-Date.now())/864e5)),weeks=Math.max(1,days/7);
 let have={};try{have=JSON.parse(localStorage.getItem('evboxes-v1')||'{}')||{}}catch(e){}
 const mons=[];EVENTS.forEach((e,ei)=>e.sp.forEach((p,pi)=>mons.push({ok:e.st==='ok',got:!!have[ei+'-'+pi]})));
 const okAll=mons.filter(m=>m.ok),okLeft=okAll.filter(m=>!m.got).length,evLeft=mons.filter(m=>!m.got).length;
 const saved=GAMES.filter(g=>window.SAVES&&SAVES.META[g[0]]).length,noSave=GAMES.length-saved;
 const ld=typeof DEXN!=='undefined'&&DEXN.stats?DEXN.stats():{h:0,t:0},lds=typeof DEXS!=='undefined'&&DEXS.stats?DEXS.stats():{h:0,t:0};
 const pct=(a,b)=>b?Math.round(a/b*100)+'%':'0%';
 const item=(o)=>`<a class="todo-item${o.left?'':' done'}${o.urgent&&o.left?' urgent':''}" href="#${o.href}"${o.act?` data-todo="${o.act}"`:''} style="--p:${o.p}"><b>${o.left?num(o.left):'✓'}</b><span>${o.title}</span><small>${o.sub}</small><i aria-hidden="true"></i></a>`;
 const pace=(left)=>left?L(`cerca de ${num(Math.ceil(left/weeks))} por semana até o prazo`,`about ${num(Math.ceil(left/weeks))} per week until the deadline`):L('completa!','complete!');
 box.innerHTML=`<h3 id="todo-h">${L('O que falta','What\'s left')}</h3><p>${L(`Faltam <b>${days} dias</b> para o Bank fechar. Toque num item para ir direto.`,`<b>${days} days</b> until the Bank closes. Tap an item to jump there.`)}</p>
 <div class="todo-grid">
 ${item({left:okLeft,href:'eventos',act:'ok',urgent:1,p:pct(okAll.length-okLeft,okAll.length),title:L('Pokémon de evento que ainda dá para pegar hoje','Event Pokémon you can still get today'),sub:L(`${num(okAll.length-okLeft)} de ${num(okAll.length)} marcados · sem PKHeX`,`${num(okAll.length-okLeft)} of ${num(okAll.length)} marked · no PKHeX`)})}
 ${item({left:noSave,href:'saves',p:pct(saved,GAMES.length),title:L('Jogos sem save guardado','Games without a stored save'),sub:L(`${saved} de ${GAMES.length} guardados`,`${saved} of ${GAMES.length} stored`)})}
 ${item({left:ld.t-ld.h,href:'living-dex',p:pct(ld.h,ld.t),title:L('Faltam na Living Dex','Missing from the Living Dex'),sub:`${num(ld.h)} / ${num(ld.t)} · ${pace(ld.t-ld.h)}`})}
 ${item({left:lds.t-lds.h,href:'living-dex-shiny',p:pct(lds.h,lds.t),title:L('Faltam na Living Dex Shiny','Missing from the Shiny Living Dex'),sub:`${num(lds.h)} / ${num(lds.t)}`})}
 ${item({left:evLeft,href:'eventos',p:pct(mons.length-evLeft,mons.length),title:L('Pokémon de evento ainda não marcados','Event Pokémon not marked yet'),sub:L(`${num(mons.length-evLeft)} de ${num(mons.length)} · a maioria só pelo PKHeX`,`${num(mons.length-evLeft)} of ${num(mons.length)} · most only via PKHeX`)})}
 </div>`}
/* "ainda dá hoje" já abre a lista filtrada */
document.addEventListener('click',e=>{const a=e.target.closest('[data-todo="ok"]');if(!a)return;setTimeout(()=>{const b=document.querySelector('#bar button[data-s="ok"]');if(b)b.click()},120)});

onRoute();helpify();emptyBoxes();
if(window.SAVES)SAVES.load().then(()=>{if(root.dataset.tab==='inicio')drawTodo()});
})();
