/* ===== Vários saves por jogo =====
   O save que está em uso fica na chave do jogo (ex.: "or"); os outros ficam em "or~2", "or~3"…
   Trocar de save troca os arquivos de lugar e também o diário do jogo (time, objetivos, lendários),
   que fica guardado por save em GS["or@<data do save>"]. */
(()=>{
if(!window.SAVES)return;
const L=(pt,en)=>window.LANG==='en'?en:pt;
const isMain=g=>GAMES.some(x=>x[0]===g);
const nameOf=g=>(GAMES.find(x=>x[0]===g)||[])[1]||g;
const baseOf=k=>String(k).split('~')[0];
/* saves de um jogo, do mais antigo para o mais novo */
function slots(g){return Object.keys(SAVES.META).filter(k=>k===g||k.startsWith(g+'~')).map(k=>({key:k,...SAVES.META[k]})).sort((a,b)=>a.date-b.date||(a.key<b.key?-1:1))}
const freeKey=g=>{for(let i=2;i<100;i++)if(!SAVES.META[g+'~'+i])return g+'~'+i};
const changed=()=>{if(window.__shChanged)window.__shChanged()};

/* ---------- idioma ---------- */
const LNAME={1:['Japonês','Japanese'],2:['Inglês','English'],3:['Francês','French'],4:['Italiano','Italian'],5:['Alemão','German'],7:['Espanhol','Spanish'],8:['Coreano','Korean']};
/* só nos jogos em que o idioma do cartucho ainda muda as trocas e eventos (até a Gen 5) */
const LANGGAMES=new Set(['gr','r','sa','e','fr','lg','d','p','pt','hg','ss','b','w','b2','w2']);
const LC={};/* chave+data -> código do idioma */
function langOf(P,g){if(g==='gr')return 1;const all=[...(P.party||[]),...(P.boxes||[]).flatMap(b=>b.list)].filter(m=>m&&m.lang&&!m.egg);
 const pool=all.filter(m=>m.mine).length?all.filter(m=>m.mine):all;const c={};pool.forEach(m=>c[m.lang]=(c[m.lang]||0)+1);
 const best=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return best?+best[0]:0}
async function scanLangs(){let any=false;for(const k of Object.keys(SAVES.META)){const g=baseOf(k),m=SAVES.META[k],id=g+'@'+m.date;if(!LANGGAMES.has(g)||id in LC)continue;
  LC[id]=0;try{const v=await SAVES.get(k);if(v&&SAVES.canRead(g)){const P=SAVES.parse(v.data,g);if(P&&!P.x)LC[id]=langOf(P,g)}}catch(e){}any=true}
 return any}
const lang=k=>{const m=SAVES.META[k];if(!m)return '';const c=LC[baseOf(k)+'@'+m.date];return c&&LNAME[c]?L(...LNAME[c]):''};

/* ---------- trocar, adicionar, remover ---------- */
const diaryKey=(g,date)=>g+'@'+date;
async function switchTo(g,key){if(key===g||!SAVES.META[key])return;
 const cur=await SAVES.get(g),nxt=await SAVES.get(key);if(!cur||!nxt)return;
 await SAVES.rawPut(g,nxt);await SAVES.rawPut(key,cur);
 /* o diário acompanha o save */
 if(GS[g])GS[diaryKey(g,cur.date)]=GS[g];const keep=GS[diaryKey(g,nxt.date)];delete GS[g];delete GS[diaryKey(g,nxt.date)];if(keep)GS[g]=keep;gsave();
 renderGames();changed()}
async function step(g,dir){const s=slots(g);if(s.length<2)return;const i=s.findIndex(x=>x.key===g);await switchTo(g,s[(i+dir+s.length)%s.length].key)}
async function addSlot(g,file){const buf=await file.arrayBuffer();if(buf.byteLength<512||buf.byteLength>4*1024*1024)throw new Error(L('Esse arquivo não parece um save (tamanho estranho).','This file does not look like a save (odd size).'));
 if(SAVES.canRead(g))SAVES.parse(buf,g);/* erro de leitura aparece antes de guardar */
 const key=freeKey(g);await SAVES.rawPut(key,{name:file.name.slice(0,120),size:buf.byteLength,date:Date.now(),data:buf});
 await switchTo(g,key);await scanLangs();renderGames();changed()}
const trainer=P=>P&&!P.x?`${P.name}|${P.tid}`:null;
/* vários saves de uma vez: mesmo treinador atualiza; outro treinador vira mais um save */
SAVES.putSmart=async(g,file,P)=>{const s=slots(g);if(!s.length||!isMain(g))return SAVES.put(g,file);
 const t=trainer(P);if(t){for(const x of s){try{const v=await SAVES.get(x.key);if(trainer(SAVES.parse(v.data,g))===t){
   if(x.key===g)return SAVES.put(g,file);const buf=await file.arrayBuffer();await SAVES.rawPut(x.key,{name:file.name.slice(0,120),size:buf.byteLength,date:x.date,data:buf});return switchTo(g,x.key)}}catch(e){}}}
 return addSlot(g,file)};
/* remover o save em uso: o próximo assume o lugar */
const del0=SAVES.del;
SAVES.del=async k=>{if(k.includes('~')||!isMain(k))return del0(k);const s=slots(k).filter(x=>x.key!==k);
 if(!s.length){await del0(k);return}
 const cur=SAVES.META[k],v=await SAVES.get(s[0].key);await SAVES.rawPut(k,v);await del0(s[0].key);
 if(cur)delete GS[diaryKey(k,cur.date)];const keep=GS[diaryKey(k,v.date)];delete GS[k];delete GS[diaryKey(k,v.date)];if(keep)GS[k]=keep;gsave()};

/* ---------- controles ---------- */
function pos(g){const s=slots(g);return {n:s.length,i:s.findIndex(x=>x.key===g)+1}}
const langChip=g=>{const l=lang(g);return l?`<span class="svlang" title="${L('Idioma do save','Save language')}">${l}</span>`:''};
const arrows=(g,cls)=>{const {n,i}=pos(g);return n>1?`<span class="svsw ${cls||''}"><button type="button" data-svsw="-1" data-svg="${g}" aria-label="${L('Save anterior','Previous save')}">‹</button><span>${L(`Save ${i} de ${n}`,`Save ${i} of ${n}`)}</span><button type="button" data-svsw="1" data-svg="${g}" aria-label="${L('Próximo save','Next save')}">›</button></span>`:''};
const addBtn=(g,text)=>`<button type="button" class="svadd" data-svadd="${g}">${text}</button>`;
window.SVM={
 /* no card do jogo: setas se tiver mais de um, senão "+ Outro save" */
 cardCtl:g=>{if(!isMain(g))return '';const {n}=pos(g);return `<div class="svm-card">${n>1?arrows(g):addBtn(g,L('+ Outro save','+ Another save'))}${langChip(g)}</div>`},
 slots,lang,step,switchTo,addSlot};

function bar(g){const {n}=pos(g);return `<div class="svm-bar">${arrows(g,'big')}${langChip(g)}<span class="svm-sp"></span>${addBtn(g,n>1?L('Adicionar mais um save','Add another save'):L('Adicionar outro save deste jogo','Add another save for this game'))}</div>`}
/* tela do save e detalhes do jogo */
const si0=window.saveIntro;
window.saveIntro=(g,nm,err)=>!err&&isMain(g)&&SAVES.META[g]?window.saveView(g,nm):si0(g,nm,err);
const sv0=window.saveView;
window.saveView=async(g,...a)=>{await sv0(g,...a);if(!isMain(g)||!SAVES.META[g])return;const w=mbody.firstElementChild;if(w&&!mbody.querySelector('.svm-bar'))w.insertAdjacentHTML('afterbegin',bar(g))};
const gi0=window.openGameInfo;
if(gi0)window.openGameInfo=async id=>{await gi0(id);const sec=mbody.querySelector('.gi-save');if(sec&&SAVES.META[id]&&!sec.querySelector('.svm-bar'))sec.querySelector('h4').insertAdjacentHTML('afterend',bar(id))};

/* cliques (antes dos outros: os controles ficam dentro do card e do modal) */
const file=Object.assign(document.createElement('input'),{type:'file',hidden:true});document.body.append(file);let want=null;
file.addEventListener('change',async()=>{const f=file.files[0];file.value='';if(!f||!want)return;const g=want;want=null;
 try{await addSlot(g,f);openSave(g);setTimeout(()=>{const ok=mbody.querySelector('.svwrap,.svintro');if(ok)ok.insertAdjacentHTML('afterbegin',`<p class="svok">${L('Save adicionado! Use as setas para trocar entre os saves deste jogo.','Save added! Use the arrows to switch between this game\'s saves.')}</p>`)},400)}
 catch(e){openSave(g);setTimeout(()=>{const m=mbody.querySelector('.note');if(m)m.textContent=e.message},400)}});
const inModal=()=>!modal.classList.contains('hidden')&&(mbody.querySelector('.gi')?'info':'save');
document.addEventListener('click',async e=>{const b=e.target.closest('[data-svsw],[data-svadd]');if(!b)return;e.preventDefault();e.stopPropagation();
 if(b.dataset.svadd){want=b.dataset.svadd;file.click();return}
 const g=b.dataset.svg,where=b.closest('#mbody')?inModal():null;b.disabled=true;
 await step(g,+b.dataset.svsw);
 if(where==='info')openGameInfo(g);else if(where==='save')saveView(g,nameOf(g))},true);

SAVES.load().then(scanLangs).then(()=>{renderGames();changed()});
})();
