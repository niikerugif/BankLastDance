/* ===== Eventos: o "i" em cada Pokémon abre a ficha do que vem no evento =====
   Parecida com o inventário, mas só para ler: são os dados da distribuição. */
(()=>{
const main=document.getElementById('main');if(!main)return;
const L=(pt,en)=>window.LANG==='en'?en:pt;
main.querySelectorAll('.mon[data-id]').forEach(m=>{const nome=m.querySelector('img')?.alt||'';
 m.insertAdjacentHTML('beforeend',`<button type="button" class="evi" aria-label="${L('Ficha do evento de','Event data for')} ${esc(nome)}" title="${L('O que vem no evento','What the event gives')}">i</button>`)});

let data=null;const load=()=>data||(data=fetch('event-info.json?v=20261211b').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).catch(e=>{data=null;throw e}));

const STATS=['HP','Atk','Def','SpA','SpD','Spe'];
const SHINY={a:L('★ Sempre shiny','★ Always shiny'),n:L('Nunca shiny','Never shiny'),r:L('Pode vir shiny','Can be shiny')};
const ABIL={'1':L('1ª habilidade','Ability 1'),'2':L('2ª habilidade','Ability 2'),H:L('Habilidade oculta','Hidden ability'),'12':L('1ª ou 2ª (sorteada)','Ability 1 or 2 (random)'),'12H':L('Qualquer uma (sorteada)','Any (random)')};
const field=(label,value,free)=>`<div class="evc-f"><span>${label}</span><b class="${free?'free':''}">${value}</b></div>`;
const val=(label,v,freeText)=>field(label,v?esc(String(v)):freeText,!v);
const item=(label,v,freeText)=>field(label,v?(window.itemIcon?itemIcon(v):'')+esc(v):freeText,!v);
const grid=(title,hint,values,empty)=>`<h4>${title} <small>${hint}</small></h4><div class="evc-st">${STATS.map((s,i)=>{const v=values[i];return `<div class="evc-f"><span>${s}</span><b class="${v==null?'free':v===31||v===252?'max':''}">${v==null?empty:v}</b></div>`}).join('')}</div>`;

function sheet(v){
 const random=L('Aleatório','Random'),randomF=L('Aleatória','Random');
 const ots=(v.ots||[]).map(([n,id])=>`${esc(n)}${id?` · ${esc(id)}`:''}`).join('<br>');
 const ivs=v.iv?grid('IVs',L('fixos neste evento','fixed by this event'),v.iv,'?')
  :`<h4>IVs</h4><p class="evc-line">${v.perf?L(`Aleatórios, com <b>${v.perf} ${v.perf===1?'perfeito garantido':'perfeitos garantidos'}</b> (31).`,`Random, with <b>${v.perf} guaranteed perfect</b> (31).`):L('Aleatórios: o evento não define.','Random: not set by the event.')}</p>`;
 const evs=v.ev?grid('EVs',L('já vêm treinados','already trained'),v.ev,0):'';
 return `<div class="evc-grid">
  ${val(L('Apelido','Nickname'),v.nick,L('Sem apelido','No nickname'))}
  ${field(L('Nível','Level'),v.egg?L('Vem como ovo','Comes as an egg'):v.lv||random,!v.egg&&!v.lv)}
  ${val(L('Gênero','Gender'),v.gd==='M'?'♂':v.gd==='F'?'♀':'',random)}
  ${val(L('Natureza','Nature'),v.nat,randomF)}
  ${val(L('Habilidade','Ability'),ABIL[v.ab],randomF)}
  ${item(L('Item','Held item'),v.item,L('Não vem com item','No item'))}
  ${item('Poké Ball',v.ball,L('Sem bola específica','No specific ball'))}
  ${field('OT / ID',ots||L('O seu próprio nome','Your own name'),!ots)}
 </div>
 <h4>${L('Golpes','Moves')}</h4>
 <div class="evc-mv">${[0,1,2,3].map(i=>field(`${L('Golpe','Move')} ${i+1}`,v.mv[i]?esc(v.mv[i]):'—',!v.mv[i])).join('')}</div>
 ${ivs}${evs}`}

const head=(img,chips,text)=>`<div class="evc-top"><div class="evc-art"><img alt="" src="${img}"></div><div class="evc-sum"><span class="evc-tag">${L('Dados do evento','Event data')}</span>${chips}<p>${text}</p></div></div>`;
const note=t=>`<p class="evc-line">${t}</p>`;

function render(info,key,img){
 if(key==='capture')return head(img,'',L('<b>Não tem ficha fixa.</b> Este Pokémon é capturado dentro do jogo.','<b>No fixed data.</b> This Pokémon is caught in the game.'))+note(L('Você escolhe a Pokébola, e nível, golpes, natureza e IVs são os de uma captura normal.','You pick the Poké Ball; level, moves, nature and IVs are those of a normal capture.'));
 if(key==='vcmew')return head(img,`<span class="evc-chip">${SHINY.n}</span>`,L('Distribuição do Game Boy: sem bola e sem item.','Game Boy distribution: no ball and no item.'))+sheet({lv:5,ball:'',item:'',mv:['Pound'],ots:[['GF','22796']],iv:null});
 const list=info.sets[key];
 if(!list)return head(img,'',L('<b>Não tem registro específico</b> deste Pokémon neste evento.','<b>No specific data</b> for this Pokémon in this event.'));
 const text=list.length>1?L(`Existiram <b>${list.length} versões</b> nos eventos desta geração. Escolha uma para ver.`,`There were <b>${list.length} versions</b> in this generation's events. Pick one.`):L('Existiu uma versão só.','There was only one version.');
 return head(img,'<span class="evc-chip" data-shy></span>',text)
  +(list.length>1?`<div class="evc-vs" role="tablist">${list.map((v,i)=>`<button type="button" role="tab" data-v="${i}" aria-selected="${i===0}">${i+1}</button>`).join('')}</div>`:'')
  +'<div class="evc-sheet"></div>'}

async function open(mon){const id=mon.dataset.id,el=mon.querySelector('img'),nome=el?.alt||'';
 document.getElementById('mtitle').textContent=`${nome} — ${L('no evento','event')}`;
 mbody.onclick=mbody.onchange=mbody.oninput=null;mbody.innerHTML=`<p class="note">${L('Carregando…','Loading…')}</p>`;modal.classList.add('wide');modal.classList.remove('hidden');
 try{const info=await load(),key=info.mons[id];
  mbody.innerHTML=`<div class="evc">${render(info,key,el?el.src:'')}<p class="note">${L('Dados do PKHeX.','Data from PKHeX.')}</p></div>`;mbody.scrollTop=0;
  const list=info.sets[key];if(!list)return;
  const show=i=>{const v=list[i];mbody.querySelector('.evc-sheet').innerHTML=sheet(v);
   const chip=mbody.querySelector('[data-shy]');chip.textContent=SHINY[v.sh]||'';chip.className='evc-chip '+(v.sh||'');
   mbody.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-selected',String(+b.dataset.v===i)))};
  show(0);mbody.onclick=e=>{const b=e.target.closest('[data-v]');if(b)show(+b.dataset.v)}}
 catch(e){console.warn(e);mbody.innerHTML=`<p class="note">${L('Não deu para carregar agora. Verifique a internet e tente de novo.','Could not load it now. Check your connection and try again.')}</p>`}}

/* o toque no "i" não pode marcar o Pokémon como capturado */
const stop=e=>{const b=e.target.closest&&e.target.closest('.evi');if(!b)return null;e.stopPropagation();return b};
document.addEventListener('click',e=>{const b=stop(e);if(!b)return;e.preventDefault();open(b.closest('.mon'))},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')stop(e)},true);
})();
