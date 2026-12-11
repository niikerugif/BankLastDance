/* ===== Eventos: o "i" em cada Pokémon mostra bola, item, nível e golpes ===== */
(()=>{
const main=document.getElementById('main');if(!main)return;
const L=(pt,en)=>window.LANG==='en'?en:pt;
main.querySelectorAll('.mon[data-id]').forEach(m=>{const nome=m.querySelector('img')?.alt||'';
 m.insertAdjacentHTML('beforeend',`<button type="button" class="evi" aria-label="${L('Bola, item e golpes de','Ball, item and moves of')} ${esc(nome)}" title="${L('Bola, item e golpes','Ball, item and moves')}">i</button>`)});

let data=null;const load=()=>data||(data=fetch('event-info.json?v=20261211').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).catch(e=>{data=null;throw e}));

const row=(t,v)=>`<dt>${t}</dt><dd>${v}</dd>`;
const variant=(v,i,total)=>`<section class="evi-v">${total>1?`<h4>${L('Versão','Version')} ${i+1}</h4>`:''}<dl>
 ${row(L('Pokébola','Poké Ball'),v.ball?esc(v.ball):L('Sem bola específica','No specific ball'))}
 ${row(L('Item','Held item'),v.item?esc(v.item):L('Não vem com item','No item'))}
 ${row(L('Nível','Level'),v.egg?L('Vem como ovo','Comes as an egg'):v.lv?v.lv:L('Varia','Varies'))}
 ${row(L('Golpes','Moves'),v.mv.length?`<span class="evi-mv">${v.mv.map(x=>`<span>${esc(x)}</span>`).join('')}</span>`:L('Sem golpes específicos','No specific moves'))}
 </dl></section>`;
const note=t=>`<p class="evi-note">${t}</p>`;
function body(info,key){
 if(key==='capture')return note(L('<b>Não tem bola, item nem golpes fixos.</b> Este Pokémon é capturado dentro do jogo: você escolhe a Pokébola (qualquer uma que o jogo permitir) e ele vem com os golpes do nível em que aparece.','<b>No fixed ball, item or moves.</b> This Pokémon is caught in the game: you pick the Poké Ball and it comes with the moves for its level.'));
 if(key==='vcmew')return variant({ball:'',item:'',lv:5,mv:['Pound']},0,1)+note(L('É um jogo de Game Boy, então não existe bola nem item no evento.','It is a Game Boy game, so the event has no ball or item.'));
 const list=info.sets[key];
 if(!list)return note(L('<b>Não tem registro de bola, item ou golpes específicos</b> para este Pokémon neste evento.','<b>No specific ball, item or moves on record</b> for this Pokémon in this event.'));
 const balls=[...new Set(list.map(v=>v.ball).filter(Boolean))],items=[...new Set(list.map(v=>v.item).filter(Boolean))];
 return (list.length>1?note(L(`Existiram <b>${list.length} versões</b> deste Pokémon nos eventos desta geração. Aqui estão todas.<br>Bolas possíveis: <b>${balls.join(', ')||'—'}</b> · Itens possíveis: <b>${items.join(', ')||'nenhum'}</b>`,`There were <b>${list.length} versions</b> of this Pokémon in this generation's events.<br>Possible balls: <b>${balls.join(', ')||'—'}</b> · Possible items: <b>${items.join(', ')||'none'}</b>`)):'')+list.map((v,i)=>variant(v,i,list.length)).join('')}

async function open(mon){const id=mon.dataset.id,nome=mon.querySelector('img')?.alt||'';
 document.getElementById('mtitle').textContent=`${nome}: ${L('o que vem no evento','what the event gives')}`;
 mbody.onclick=mbody.onchange=mbody.oninput=null;mbody.innerHTML=`<p class="note">${L('Carregando…','Loading…')}</p>`;modal.classList.remove('wide','hidden');
 try{const info=await load();mbody.innerHTML=`<div class="evi-box">${body(info,info.mons[id])}<p class="note">${L('Dados do PKHeX.','Data from PKHeX.')}</p></div>`;mbody.scrollTop=0}
 catch(e){mbody.innerHTML=`<p class="note">${L('Não deu para carregar agora. Verifique a internet e tente de novo.','Could not load it now. Check your connection and try again.')}</p>`}}

/* o toque no "i" não pode marcar o Pokémon como capturado */
const stop=e=>{const b=e.target.closest&&e.target.closest('.evi');if(!b)return null;e.stopPropagation();return b};
document.addEventListener('click',e=>{const b=stop(e);if(!b)return;e.preventDefault();open(b.closest('.mon'))},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')stop(e)},true);
})();
