/* ===== Melhorias: tamanho das boxes, arrastar, vários saves, fotos de uma vez, detalhes dos jogos, animações ===== */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const EASE='cubic-bezier(.2,.8,.2,1)';
const savePrefs=()=>{try{localStorage.setItem('prefs-v1',JSON.stringify(PREFS))}catch(e){}};
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();

/* ---------- time: comparar sem ligar para a ordem ---------- */
const numOf=k=>{if(!k)return null;const e=CUSTOM_PICKER_POKEMON.find(x=>x.k===String(k));return e?e.n:(+String(k).replace(/\D.*$/,'')||null)};
window.sameTeam=(a,b)=>{const A=(a||[]).map(numOf).filter(Boolean).sort((x,y)=>x-y),B=(b||[]).map(numOf).filter(Boolean).sort((x,y)=>x-y);return A.length>0&&A.length===B.length&&A.every((v,i)=>v===B[i])};
window.teamRegistered=g=>gst(g).t.some(Boolean);

/* ---------- confirmação dentro da página (o confirm() do navegador some em alguns lugares) ---------- */
window.askConfirm=(msg,ok='Confirmar',danger=true)=>new Promise(res=>{
 const d=document.createElement('div');d.className='cfm';d.setAttribute('role','alertdialog');d.setAttribute('aria-modal','true');
 d.innerHTML=`<div class="cfm-box"><p></p><div class="cfm-row"><button type="button" class="cfm-no">Cancelar</button><button type="button" class="cfm-ok${danger?' danger':''}"></button></div></div>`;
 d.querySelector('p').textContent=msg;d.querySelector('.cfm-ok').textContent=ok;document.body.append(d);
 const prev=document.activeElement;const done=v=>{d.classList.add('out');setTimeout(()=>d.remove(),160);document.removeEventListener('keydown',key,true);prev&&prev.focus&&prev.focus({preventScroll:true});res(v)};
 const key=e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();done(false)}};
 document.addEventListener('keydown',key,true);
 d.addEventListener('click',e=>{if(e.target===d||e.target.closest('.cfm-no'))done(false);else if(e.target.closest('.cfm-ok'))done(true)});
 requestAnimationFrame(()=>d.querySelector('.cfm-ok').focus());
});

/* ---------- aviso rápido no rodapé ---------- */
let toastT;window.toast=t=>{let el=$('#xtoast');if(!el){el=document.createElement('div');el.id='xtoast';el.setAttribute('role','status');el.setAttribute('aria-live','polite');document.body.append(el)}
 el.textContent=t;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),2600)};

/* ---------- animações das boxes (FLIP) ---------- */
const anim=(el,kf,ms=300)=>RM.matches||!el.animate?Promise.resolve():el.animate(kf,{duration:ms,easing:EASE}).finished.catch(()=>{});
function rectsOf(sel,attr){const m=new Map();$$(sel).forEach(el=>m.set(el.getAttribute(attr),el.getBoundingClientRect()));return m}
function playFlip(sel,attr,before){$$(sel).forEach(el=>{const r0=before.get(el.getAttribute(attr));if(!r0){anim(el,[{opacity:0,transform:'translateY(10px) scale(.98)'},{opacity:1,transform:'none'}],260);return}
 const r1=el.getBoundingClientRect(),dx=r0.left-r1.left,dy=r0.top-r1.top;if(Math.abs(dx)<1&&Math.abs(dy)<1)return;
 anim(el,[{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],340)})}
window.flipBoxes=()=>{const b=rectsOf('#custom-boxes [data-custom-box]','data-custom-box');return ()=>playFlip('#custom-boxes [data-custom-box]','data-custom-box',b)};
window.leaveBoxes=ids=>Promise.all(ids.map(id=>{const el=$(`#custom-boxes [data-custom-box="${CSS.escape(id)}"]`);return el?anim(el,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(.94)'}],200).then(()=>{el.style.visibility='hidden'}):null}));

/* =====================================================================
   1) TAMANHO DAS BOXES
   ===================================================================== */
const BZ=[150,200,260,330,420,600];
if(typeof PREFS.bz!=='number'||PREFS.bz<0||PREFS.bz>=BZ.length)PREFS.bz=3;
const applyBZ=()=>{const r=document.documentElement;r.style.setProperty('--bxmin',BZ[PREFS.bz]+'px');r.classList.toggle('bz-s',PREFS.bz<=1);r.classList.toggle('bz-xs',PREFS.bz===0);
 $$('.bzoom:not(.gzoom)').forEach(z=>{z.querySelector('[data-bz="-1"]').disabled=PREFS.bz===0;z.querySelector('[data-bz="1"]').disabled=PREFS.bz===BZ.length-1;z.querySelectorAll('.bz-dots i').forEach((d,i)=>d.classList.toggle('on',i<=PREFS.bz))})};
const zoomHTML=()=>`<div class="bzoom" role="group" aria-label="Tamanho das boxes"><span class="bz-l">Tamanho</span><button type="button" data-bz="-1" aria-label="Boxes menores">−</button><span class="bz-dots" aria-hidden="true">${BZ.map(()=>'<i></i>').join('')}</span><button type="button" data-bz="1" aria-label="Boxes maiores">+</button></div>`;
function placeZoom(){let add=false;$$('.boxes').forEach(bx=>{const host=bx.closest('[id^="tab-"],#evboxes');if(!host||host.querySelector('.bzoom'))return;
  const bar=host.querySelector('.dexbar');if(bar){bar.insertAdjacentHTML('beforeend',zoomHTML());add=true}});if(add)applyBZ()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-bz]');if(!b)return;
 const keep=(()=>{const bx=$$('.boxes').find(x=>x.offsetParent);if(!bx)return null;const first=[...bx.children].find(c=>c.getBoundingClientRect().bottom>80);return first?{el:first,top:first.getBoundingClientRect().top}:null})();
 const nz=Math.max(0,Math.min(BZ.length-1,PREFS.bz+ +b.dataset.bz));if(nz===PREFS.bz)return;
 /* as boxes crescem ou encolhem até o novo tamanho (só as que estão na tela) */
 const vis=$$('.boxes').filter(x=>x.offsetParent).flatMap(x=>[...x.children]).filter(c=>{const r=c.getBoundingClientRect();return r.bottom>-200&&r.top<innerHeight+200}).slice(0,60);
 const before=new Map(vis.map(c=>[c,c.getBoundingClientRect()]));
 PREFS.bz=nz;savePrefs();applyBZ();
 if(keep&&keep.el.isConnected)window.scrollBy(0,keep.el.getBoundingClientRect().top-keep.top);
 const dots=b.closest('.bzoom').querySelector('.bz-dots');dots.classList.remove('bump');void dots.offsetWidth;dots.classList.add('bump');
 if(!RM.matches)before.forEach((r0,c)=>{const r1=c.getBoundingClientRect();if(!r1.width)return;const sx=r0.width/r1.width,sy=r0.height/r1.height,dx=r0.left-r1.left,dy=r0.top-r1.top;
  if(Math.abs(dx)<1&&Math.abs(dy)<1&&Math.abs(sx-1)<.01)return;c.style.transformOrigin='0 0';
  c.animate([{transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`},{transform:'none'}],{duration:340,easing:EASE}).finished.then(()=>{c.style.transformOrigin=''}).catch(()=>{})})});
applyBZ();

/* tamanho dos cards do Diário de jogos (jogos, demos e jogos extras)
   cada nível é uma quantidade de colunas que cabe na tela: todo clique muda o layout */
const GMIN=230,GGAP=14,GMAX=6;
const gzWidth=()=>{const g=$$('#tab-jogos .games').find(x=>x.offsetParent);return g?g.clientWidth:Math.min(innerWidth,1140)};
const GCAP=620;/* card nunca passa disso: a capa não estica demais */
const gzOpts=()=>{const w=gzWidth(),mx=Math.max(1,Math.min(GMAX,Math.floor((w+GGAP)/(GMIN+GGAP)))),mn=Math.min(mx,Math.max(1,Math.ceil((w+GGAP)/(GCAP+GGAP))));return Array.from({length:mx-mn+1},(_,i)=>mx-i)};/* ex.: [4,3,2] */
const gzDefault=()=>Math.max(1,Math.floor((gzWidth()+GGAP)/(330+GGAP)));
const gzCols=()=>{const o=gzOpts(),want=typeof PREFS.gcols==='number'?PREFS.gcols:gzDefault();return Math.max(o[o.length-1],Math.min(o[0],want))};
const applyGZ=()=>{const tab=$('#tab-jogos');if(!tab)return;const o=gzOpts(),n=gzCols(),lvl=o.indexOf(n);/* 0 = menor (mais colunas) */
 tab.style.setProperty('--gcols',n);document.documentElement.classList.add('gcols-on');document.documentElement.classList.toggle('gz-s',n>=4);
 $$('.gzoom').forEach(z=>{z.hidden=o.length<2;z.querySelector('[data-gz="-1"]').disabled=lvl===0;z.querySelector('[data-gz="1"]').disabled=lvl===o.length-1;
  const d=z.querySelector('.bz-dots');if(d.children.length!==o.length)d.innerHTML=o.map(()=>'<i></i>').join('');[...d.children].forEach((x,i)=>{x.classList.toggle('on',i<=lvl);x.style.height=(5+i*(8/Math.max(1,o.length-1)))+'px'})})};
function placeGZoom(){const tab=$('#tab-jogos');if(!tab||tab.querySelector('.gzoom'))return;const bar=tab.querySelector('.dexbar');if(!bar)return;
 bar.insertAdjacentHTML('beforeend',`<div class="bzoom gzoom" role="group" aria-label="Tamanho dos jogos"><span class="bz-l">Tamanho</span><button type="button" data-gz="-1" aria-label="Jogos menores">−</button><span class="bz-dots" aria-hidden="true"></span><button type="button" data-gz="1" aria-label="Jogos maiores">+</button></div>`);applyGZ()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-gz]');if(!b)return;const o=gzOpts(),cur=o.indexOf(gzCols()),ni=Math.max(0,Math.min(o.length-1,cur+(+b.dataset.gz)));if(ni===cur)return;
 const vis=$$('#tab-jogos .game').filter(c=>{const r=c.getBoundingClientRect();return r.width&&r.bottom>-200&&r.top<innerHeight+200}).slice(0,40);const before=new Map(vis.map(c=>[c,c.getBoundingClientRect()]));
 PREFS.gcols=o[ni];savePrefs();applyGZ();const dots=b.closest('.bzoom').querySelector('.bz-dots');dots.classList.remove('bump');void dots.offsetWidth;dots.classList.add('bump');
 if(!RM.matches)before.forEach((r0,c)=>{const r1=c.getBoundingClientRect();if(!r1.width)return;const sx=r0.width/r1.width,sy=r0.height/r1.height,dx=r0.left-r1.left,dy=r0.top-r1.top;if(Math.abs(dx)<1&&Math.abs(dy)<1&&Math.abs(sx-1)<.01)return;
  c.style.transformOrigin='0 0';c.animate([{transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`},{transform:'none'}],{duration:340,easing:EASE}).finished.then(()=>{c.style.transformOrigin=''}).catch(()=>{})})});
let gzT=0;addEventListener('resize',()=>{clearTimeout(gzT);gzT=setTimeout(applyGZ,120)});
addEventListener('hashchange',()=>requestAnimationFrame(applyGZ));
placeGZoom();applyGZ();

/* =====================================================================
   2) FILTRO DE PLATAFORMA NO DIÁRIO DE JOGOS + BOTÃO DE VÁRIOS SAVES
   ===================================================================== */
const PLATS=[['all','Todas'],['gb','Game Boy (VC)'],['gbc','Game Boy Color (VC)'],['gba','GBA'],['gc','GameCube'],['ds','DS'],['3ds','3DS']];
const platOf=pl=>/GameCube/.test(pl)?'gc':/Game Boy Color/.test(pl)?'gbc':/Game Boy/.test(pl)?'gb':/^GBA/.test(pl)?'gba':/^3DS/.test(pl)?'3ds':'ds';
let PF='all';try{PF=localStorage.getItem('jogos-plat')||'all'}catch(e){}if(!['all','gb','gbc','gba','gc','ds','3ds'].includes(PF))PF='all';
function setupGames(){const tab=$('#tab-jogos');if(!tab||tab.querySelector('.platbar'))return;
 const bar=tab.querySelector('.dexbar');
 bar.insertAdjacentHTML('beforeend',`<button type="button" id="multi-save" class="msave-btn">Integrar vários saves</button><input type="file" id="multi-save-file" multiple hidden>`);
 bar.insertAdjacentHTML('afterend',`<div class="platbar" role="group" aria-label="Filtrar por plataforma"><span class="flab">Plataforma</span>${PLATS.map(([k,t])=>`<button type="button" data-pf="${k}" aria-pressed="${PF===k}">${t}<small>${k==='all'?GAMES.length:GAMES.filter(g=>platOf(g[2])===k).length}</small></button>`).join('')}</div>`);
 const games=$('#games');games.dataset.pf=PF;
 tab.querySelector('.platbar').addEventListener('click',e=>{const b=e.target.closest('[data-pf]');if(!b)return;PF=b.dataset.pf;try{localStorage.setItem('jogos-plat',PF)}catch(x){}
  $$('[data-pf]',tab).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  games.dataset.pf=PF;$$('.game',games).forEach((g,i)=>{if(PF==='all'||g.dataset.plat===PF)anim(g,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],220+Math.min(i,8)*25)})});
 $('#multi-save').addEventListener('click',()=>$('#multi-save-file').click());
 $('#multi-save-file').addEventListener('change',e=>{const fs=[...e.target.files];e.target.value='';if(fs.length)multiSave(fs)});
}

/* =====================================================================
   3) VÁRIOS SAVES DE UMA VEZ
   ===================================================================== */
const READ=GAMES.map(g=>g[0]).filter(g=>SAVES.canRead(g));
const GNAME=id=>(GAMES.find(g=>g[0]===id)||[])[1]||id;
/* dicas pelo nome do arquivo (as mais longas primeiro) */
const HINTS=[['ultra ?sun','us'],['ultra ?moon','um'],['omega ?ruby','or'],['alpha ?sapphire','as'],['black ?2|\\bb2\\b|\\bbw2\\b','b2'],['white ?2|\\bw2\\b','w2'],['heart ?gold|\\bhg\\b','hg'],['soul ?silver|\\bss\\b','ss'],['fire ?red|\\bfr\\b','fr'],['leaf ?green|\\blg\\b','lg'],['platinum|platina|\\bpt\\b','pt'],['diamond|diamante','d'],['pearl|perola','p'],['emerald|esmeralda','e'],['sapphire|safira','sa'],['ruby|rubi','r'],['crystal|cristal','c'],['\\bgold\\b|\\bouro\\b','g'],['silver|prata','s'],['yellow|amarel','y'],['\\bblue\\b|\\bazul\\b','bl'],['\\bred\\b|vermelh','rb'],['\\bgreen\\b|midori','gr'],['colosseum','co'],['\\bxd\\b|gale of darkness','xd'],['\\bblack\\b|\\bpreto\\b','b'],['\\bwhite\\b|\\bbranco\\b','w'],['\\bsun\\b|\\bsol\\b','su'],['\\bmoon\\b|\\blua\\b','mo'],['pokemon ?x\\b|\\(x\\)|^x[ ._-]','x'],['pokemon ?y\\b|\\(y\\)|^y[ ._-]','yy']].map(([r,g])=>[new RegExp(r),g]);
const hintOf=name=>{const n=norm(name).replace(/\.[a-z0-9]{2,4}$/,'').replace(/[_]+/g,' ');for(const [re,g] of HINTS)if(re.test(n))return g;return null};
let ZIPP=null;const zipLib=()=>ZIPP||(ZIPP=new Promise((res,rej)=>{if(window.JSZip)return res(window.JSZip);const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';s.onload=()=>res(window.JSZip);s.onerror=()=>{ZIPP=null;rej(new Error('Não deu para abrir o .zip agora (sem internet?). Extraia o arquivo e coloque o save direto.'))};document.head.append(s)}));
async function expand(files){const out=[];for(const f of files){
  if(/\.zip$/i.test(f.name)||f.type==='application/zip'){try{const Z=await zipLib(),z=await Z.loadAsync(f);for(const ent of Object.values(z.files)){if(ent.dir||/(^|\/)(__MACOSX|\.)/.test(ent.name))continue;const data=await ent.async('uint8array');if(data.length<1024||data.length>4*1024*1024)continue;out.push({file:new File([data],ent.name.split('/').pop()),from:f.name})}}catch(e){out.push({file:f,err:e.message})}}
  else out.push({file:f})}return out}
function detect(buf,name){const hint=hintOf(name);const ok=[];
 for(const g of READ){try{const P=SAVES.parse(buf,g);if(P)ok.push({g,P})}catch(e){}}
 const clean=ok.filter(x=>!x.P.warn);let pool=clean.length?clean:ok;
 if(!pool.length)return {g:hint&&!SAVES.canRead(hint)?hint:hint||'',P:null,how:hint?'pelo nome do arquivo':'',sure:false,readErr:true};
 if(pool.length===1)return {...pool[0],how:'pelo conteúdo do save',sure:true};
 if(hint&&pool.some(x=>x.g===hint))return {...pool.find(x=>x.g===hint),how:'pelo conteúdo e pelo nome do arquivo',sure:true};
 /* empate (Ruby × Sapphire, Red × Blue…): vê de qual jogo vieram os Pokémon pegos pelo próprio treinador */
 const P=pool[0].P,votes={};[...P.party,...P.boxes.flatMap(b=>b.list)].forEach(m=>{if(!m||m.mine===false)return;const nm=norm(m.game);const hit=pool.find(x=>norm(GNAME(x.g))===nm);if(hit)votes[hit.g]=(votes[hit.g]||0)+1});
 const best=Object.entries(votes).sort((a,b)=>b[1]-a[1]);
 if(best.length&&(best.length===1||best[0][1]>best[1][1]*2))return {...pool.find(x=>x.g===best[0][0]),how:'pelos Pokémon do save',sure:true};
 return {...pool[0],how:'',sure:false,alts:pool.map(x=>x.g)}}
const gameOpts=(sel,alts)=>`<option value="">Escolha o jogo…</option>${alts&&alts.length>1?`<optgroup label="Mais provável">${alts.map(g=>`<option value="${g}"${g===sel?' selected':''}>${esc(GNAME(g))}</option>`).join('')}</optgroup><optgroup label="Todos os jogos">`:''}${GAMES.filter(g=>!(alts&&alts.length>1&&alts.includes(g[0]))).map(g=>`<option value="${g[0]}"${g[0]===sel?' selected':''}>${esc(g[1])} · ${esc(g[2].split(' · ')[0])}</option>`).join('')}${alts&&alts.length>1?'</optgroup>':''}<option value="-">Não integrar este arquivo</option>`;
let MS=null;
async function multiSave(files){
 if(!MS||modal.classList.contains('hidden')||!mbody.querySelector('.ms'))MS={rows:[]};const rows=MS.rows;
 $('#mtitle').textContent='Integrar vários saves';modal.classList.add('wide');modal.classList.remove('hidden');
 mbody.onclick=mbody.onchange=mbody.oninput=null;
 mbody.innerHTML=`<div class="ms"><p class="ms-lead">Lendo ${files.length} ${files.length===1?'arquivo':'arquivos'}…</p><div class="ms-bar"><i></i></div></div>`;
 const items=await expand(files);let i=0;
 for(const it of items){i++;const b=mbody.querySelector('.ms-bar i');if(b)b.style.width=(i/items.length*100)+'%';await new Promise(r=>setTimeout(r,0));
  if(it.err){rows.push({name:it.file.name,err:it.err,g:'-'});continue}
  let buf;try{buf=await it.file.arrayBuffer()}catch(e){rows.push({name:it.file.name,err:'Não deu para abrir esse arquivo.',g:'-'});continue}
  if(buf.byteLength<1024||buf.byteLength>4*1024*1024){rows.push({name:it.file.name,from:it.from,err:'Não parece um save (tamanho estranho).',g:'-'});continue}
  const d=detect(buf,it.file.name);rows.push({name:it.file.name,from:it.from,file:it.file,buf,...d})}
 /* dois arquivos para o mesmo jogo: o segundo fica para conferir */
 const seen={};rows.forEach(r=>{r.dup=false;if(!r.g||r.g==='-')return;if(seen[r.g]){r.dup=true;r.sure=false}seen[r.g]=1});
 const draw=()=>{const n=rows.filter(r=>r.g&&r.g!=='-'&&!r.err).length;
  mbody.innerHTML=`<div class="ms"><p class="ms-lead">Confira para qual jogo vai cada save. O site já separou sozinho; troque se algum estiver errado.</p>
  <ul class="ms-list">${rows.map((r,k)=>{const P=r.P;const has=r.g&&r.g!=='-'&&SAVES.META[r.g];
   const st=r.err?['bad','✕']:!r.g?['ask','?']:r.g==='-'?['off','–']:!r.sure?['ask','?']:['ok','✓'];
   const info=r.err?esc(r.err):P?`${esc(P.name||'?')} · ${P.play.h}h${String(P.play.m).padStart(2,'0')} · ${P.party.length} no time${r.how?` · <em>reconhecido ${r.how}</em>`:''}${P.warn?` · <em>${esc(P.warn)}</em>`:''}`:r.g&&r.g!=='-'?(SAVES.canRead(r.g)?'Não consegui ler esse save neste jogo: ele fica guardado como backup.':'Este jogo ainda não tem leitura: o save fica guardado como backup.'):r.g==='-'?'Não vai ser integrado.':'Não reconheci o jogo. Escolha na lista.';
   return `<li class="ms-row ${st[0]}" style="animation-delay:${Math.min(k,10)*30}ms"><span class="ms-ic" aria-hidden="true">${st[1]}</span><div class="ms-tx"><b title="${esc(r.name)}">${esc(r.name)}</b><small>${r.from?`de ${esc(r.from)} · `:''}${info}</small>${r.dup?'<small class="ms-warn">Tem outro arquivo para este mesmo jogo: confira qual vale.</small>':''}${has&&!r.err&&!r.dup?'<small class="ms-warn">Este jogo já tem save: se for do mesmo treinador, ele é atualizado; se não, entra como mais um save.</small>':''}</div>${r.err?'':`<select data-ms="${k}" aria-label="Jogo do arquivo ${esc(r.name)}">${gameOpts(r.g,r.alts)}</select>`}</li>`}).join('')}</ul>
  <label class="ms-more"><input type="file" multiple hidden data-ms-more>+ Adicionar mais arquivos</label>
  <div class="ms-foot"><span class="note">${n} de ${rows.length} ${rows.length===1?'pronto':'prontos'}</span><button type="button" class="ms-go" data-ms-go${n?'':' disabled'}>Integrar ${n} ${n===1?'save':'saves'}</button></div></div>`};
 draw();
 mbody.onchange=e=>{const s=e.target.closest('[data-ms]');if(s){const r=rows[+s.dataset.ms];r.g=s.value;r.sure=true;r.P=null;r.how='';
   if(r.g&&r.g!=='-'&&SAVES.canRead(r.g)){try{r.P=SAVES.parse(r.buf,r.g)}catch(x){r.P=null}}
   const seen2={};rows.forEach(x=>{x.dup=false;if(!x.g||x.g==='-'||x.err)return;if(seen2[x.g])x.dup=true;seen2[x.g]=1});draw();return}
  if(e.target.matches('[data-ms-more]')){const more=[...e.target.files];if(more.length)multiSave(more)}};
 mbody.onclick=async e=>{const go=e.target.closest('[data-ms-go]');if(!go)return;go.disabled=true;go.textContent='Integrando…';
  const done=[];const used=new Set();for(const r of rows.slice().reverse()){if(!r.g||r.g==='-'||r.err||used.has(r.g))continue;used.add(r.g);try{await (SAVES.putSmart||SAVES.put)(r.g,r.file,r.P);done.unshift(r)}catch(x){r.err=x.message}}
  MS=null;renderGames();afterSaves(done)}}
function afterSaves(done){
 const parsed=done.filter(r=>r.P&&!r.P.warn);
 const all=parsed.flatMap(r=>[...r.P.party,...r.P.boxes.flatMap(b=>b.list)]).filter(m=>m&&!m.egg&&m.n);
 const sp=[...new Set(all.map(m=>String(m.n)))],sh=[...new Set(all.filter(m=>m.shiny).map(m=>String(m.n)))];
 const nN=DEXN.count?DEXN.count(sp):sp.length,nS=DEXS.count?DEXS.count(sh):sh.length;
 mbody.onchange=mbody.oninput=null;
 mbody.innerHTML=`<div class="ms"><div class="ms-done"><b>${done.length} ${done.length===1?'save integrado':'saves integrados'}</b><span>${done.map(r=>esc(GNAME(r.g))).join(' · ')||'Nenhum'}</span></div>
 ${parsed.length?`<section class="ms-ask"><h4>Quer anotar na Living Dex os Pokémon desses saves?</h4><p class="note">Só os Pokémon que estão <b>no time e nas boxes</b> dos saves. A Pokédex do jogo (vistos e capturados) não conta. Nada é desmarcado.</p>
  <ul class="ms-cnt"><li><b>${nN}</b><span>${nN===1?'espécie nova':'espécies novas'} na Living Dex <small>(${sp.length} no total nos saves)</small></span></li><li><b>${nS}</b><span>${nS===1?'shiny novo':'shinies novos'} na Living Dex Shiny</span></li></ul>
  <label class="tgl"><input type="checkbox" id="ms-ld"${nN?' checked':' disabled'}><span class="sw"></span>Living Dex</label><label class="tgl"><input type="checkbox" id="ms-lds"${nS?' checked':' disabled'}><span class="sw"></span>Living Dex Shiny</label>
  <label class="tgl"><input type="checkbox" id="ms-diary" checked><span class="sw"></span>Também marcar no Diário: zerado, Dex e lendários de cada jogo <small>e o time, onde ainda não tem</small></label>
  <div class="ms-foot"><button type="button" class="ms-skip" data-ms-a="x">Agora não</button><button type="button" class="ms-go" data-ms-a="ok">Sim, anotar</button></div></section>`:`<div class="ms-foot"><button type="button" class="ms-go" data-ms-a="x">Fechar</button></div>`}</div>`;
 mbody.onclick=e=>{const b=e.target.closest('[data-ms-a]');if(!b)return;if(b.dataset.msA==='x'){modal.classList.add('hidden');return}
  const out=[];if($('#ms-ld').checked&&!$('#ms-ld').disabled)out.push(DEXN.mark(sp)+' na Living Dex');if($('#ms-lds').checked&&!$('#ms-lds').disabled)out.push(DEXS.mark(sh)+' na Living Dex Shiny');
  if($('#ms-diary').checked){let c=0;for(const r of parsed){const st=gst(r.g),P=r.P,game=GAMES.find(x=>x[0]===r.g);const sps=new Set([...P.party,...P.boxes.flatMap(b=>b.list)].filter(m=>m&&!m.egg).map(m=>m.n));
    if(P.clear&&!st.h){st.h=1;c++}if(P.regMiss===0&&!st.r){st.r=1;c++}if(P.natMiss===0&&!st.n){st.n=1;c++}
    for(const l of game[4]){const s=sps.has(l[1])?'save':(P.legend||{})[l[1]];if((s==='save'||s==='caught')&&!st.L[l[1]]){st.L[l[1]]=1;c++}}
    if(!st.t.some(Boolean)){const t=[0,1,2,3,4,5].map(i=>{const m=P.party[i];return m&&!m.egg&&m.n?String(m.n):null});if(t.some(Boolean)){st.t=t;st.ts='save';c++}}}
   gsave();renderGames();out.push(c+' itens no Diário')}
  mbody.querySelector('.ms-ask').innerHTML=`<div class="ms-done"><b>Pronto ✓</b><span>Marcado: ${out.join(' · ')}</span></div><div class="ms-foot"><button type="button" class="ms-go" data-ms-a="x">Fechar</button></div>`}}

/* =====================================================================
   4) FOTOS DE UMA VEZ: o site descobre qual é qual
   ===================================================================== */
const KW={
 liga:[/hall ?of ?fame/,/welcome to the hall/,/champion/,/congratulations/,/hall da fama/,/dendou|殿堂/],
 diploma:[/diploma/,/certif/,/complet/,/game ?freak/,/hereby/,/pokedex/],
 carteira:[/trainer ?card/,/\bid ?no/,/id ?n[o°]/,/money/,/play ?time/,/badges?/,/signature/,/adventure started/,/league card/],
 time:[/\blv\.?\s?\d/,/\bl\d{1,3}\b/,/choose a pok/,/\bhp\b/]};
let TP=null;const tessLib=()=>TP||(TP=new Promise((res,rej)=>{if(window.Tesseract)return res(window.Tesseract);const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=()=>res(window.Tesseract);s.onerror=()=>{TP=null;rej(new Error('offline'))};document.head.append(s)}));
let WK=null;const worker=()=>WK||(WK=Promise.race([tessLib().then(T=>T.createWorker('eng')),new Promise((_,rej)=>setTimeout(()=>rej(new Error('offline')),25000))]).catch(e=>{WK=null;throw e}));
function hintKind(name){const n=norm(name);return /liga|hall|fame|champion|campe/.test(n)?'liga':/diplom|dex/.test(n)?'diploma':/carteir|card|trainer|treinador|id/.test(n)?'carteira':/time|team|party|equipe/.test(n)?'time':null}
async function classify(file){const out={kind:hintKind(file.name),dex:null,score:0,how:file.name&&hintKind(file.name)?'nome do arquivo':''};
 try{const w=await worker();const url=URL.createObjectURL(file);const {data}=await w.recognize(url);URL.revokeObjectURL(url);const t=norm(data.text).replace(/[“”"]/g,'');
  const sc={};for(const [k,res] of Object.entries(KW))sc[k]=res.reduce((a,re)=>a+(t.match(new RegExp(re.source,'g'))||[]).length,0);
  sc.time+=Math.max(0,(t.match(/\blv/g)||[]).length-1);sc.diploma+=/diploma/.test(t)?3:0;sc.liga+=/hall ?of ?fame/.test(t)?3:0;sc.carteira+=/trainer ?card/.test(t)?3:0;
  const best=Object.entries(sc).sort((a,b)=>b[1]-a[1])[0];if(best[1]>0){out.kind=best[0];out.score=best[1];out.how='texto da imagem'}
  if(/national/.test(t))out.dex='n';else if(/(kanto|johto|hoenn|sinnoh|unova|kalos|alola|regional|central|coastal|mountain)/.test(t))out.dex='r';
 }catch(e){out.ocrOff=true}
 return out}
const PK=()=>PKINDS;
window.photoStage=async(g,files,api)=>{
 files=files.filter(f=>f.type.startsWith('image/')).slice(0,8);if(!files.length)return;
 const old=mbody.querySelector('.pstage');if(old)old.remove();
 const box=document.createElement('section');box.className='pstage';mbody.querySelector('.pgrid').before(box);
 const items=files.map(f=>({f,url:URL.createObjectURL(f),kind:null,busy:true}));
 const free=()=>{const used=new Set(items.map(i=>i.kind).filter(Boolean));return PK().map(p=>p[0]).filter(k=>!used.has(k))};
 const draw=()=>{const ready=items.filter(i=>i.kind&&i.kind!=='-').length,busy=items.some(i=>i.busy);const kinds=items.map(i=>i.kind);const dupe=kinds.some((k,i)=>k&&k!=='-'&&kinds.indexOf(k)!==i);
  box.innerHTML=`<h4>${busy?'Descobrindo qual foto é qual…':'Confira onde cada foto vai'}</h4><p class="note">${busy?'O site está lendo o texto das imagens. Leva alguns segundos.':'Se alguma estiver no lugar errado, troque na lista. Nada é salvo antes de você tocar em Aplicar.'}</p>
  <ul class="ps-list">${items.map((it,k)=>`<li class="ps-it${it.busy?' busy':''}"><img alt="" src="${it.url}"><div><select data-ps="${k}" aria-label="Onde vai esta foto"${it.busy?' disabled':''}><option value="">Escolha…</option>${PK().map(([kk,ic,t])=>`<option value="${kk}"${it.kind===kk?' selected':''}>${ic} ${t}${PR[prKey(g,kk)]?' (troca a atual)':''}</option>`).join('')}<option value="-"${it.kind==='-'?' selected':''}>Não usar</option></select><small>${it.busy?'lendo…':it.how?`pelo ${it.how}${it.kind==='diploma'&&it.dex?` · ${it.dex==='n'?'Dex nacional':'Dex regional'}`:''}`:it.ocrOff?'sem internet para ler a imagem: escolha na lista':'escolha na lista'}</small></div></li>`).join('')}</ul>
  ${dupe?'<p class="ps-warn">Duas fotos estão no mesmo lugar. Troque uma delas.</p>':''}
  <div class="ps-foot"><button type="button" class="ps-cancel" data-ps-a="x">Cancelar</button><button type="button" class="ps-apply" data-ps-a="ok"${busy||!ready||dupe?' disabled':''}>Aplicar ${ready||''} ${ready===1?'foto':'fotos'}</button></div>`};
 draw();box.scrollIntoView({behavior:'smooth',block:'nearest'});
 box.addEventListener('change',e=>{const s=e.target.closest('[data-ps]');if(!s)return;items[+s.dataset.ps].kind=s.value||null;items[+s.dataset.ps].how='';draw()});
 box.addEventListener('click',async e=>{e.stopPropagation();const b=e.target.closest('[data-ps-a]');if(!b)return;
  if(b.dataset.psA==='x'){items.forEach(i=>URL.revokeObjectURL(i.url));box.remove();return}
  b.disabled=true;b.textContent='Salvando…';let dexG=null,hasDip=false,hasTeam=false;
  for(const it of items){if(!it.kind||it.kind==='-')continue;await api.add(it.kind,it.f,{batch:true});if(it.kind==='diploma'){hasDip=true;dexG=it.dex}if(it.kind==='time')hasTeam=true}
  items.forEach(i=>URL.revokeObjectURL(i.url));await api.draw();renderGames();
  api.msg(`${items.filter(i=>i.kind&&i.kind!=='-').length} fotos salvas ✓`);if(hasDip)api.dexAsk(dexG);if(hasTeam)api.teamAsk()});
 /* lê uma por vez e já ocupa os espaços livres */
 for(const it of items){const r=await classify(it.f);it.busy=false;it.how=r.how;it.dex=r.dex;it.ocrOff=r.ocrOff;
  const fr=free();it.kind=r.kind&&fr.includes(r.kind)?r.kind:null;if(box.isConnected)draw()}
 /* o que sobrou vai para os espaços vazios, na ordem */
 for(const it of items){if(!it.kind){const fr=free();if(fr.length){it.kind=fr[0];it.how='lugar que estava livre'}}}if(box.isConnected)draw();
};

/* =====================================================================
   5) DETALHES DE CADA JOGO
   ===================================================================== */
window.__infoBack=null;
window.openGameInfo=async id=>{const game=GAMES.find(x=>x[0]===id);if(!game)return;window.__giId=id;const [,nm,pl,col,leg]=game,s=gst(id);if(!s.F)s.F={};
 const V=VD(false),pic=(k,cls='')=>`<img class="${cls}" loading="lazy" decoding="async" alt="" src="${IMSRC(IM[String(k)]||V[String(k)],320)}">`;
 const FX=(FIXED[id]||[]);const sv=SAVES.META[id];const mode=DEXMODE[id]||'both';
 const ch=chipsFor(id);const done=ch.filter(([k])=>s[k]).length,lg=leg.filter(l=>s.L[l[1]]).length,fx=FX.filter(f=>s.F[f[0]]).length,ph=PKINDS.filter(([k])=>PR[prKey(id,k)]).length;
 $('#mtitle').textContent=`Pokémon ${nm}`;modal.classList.add('wide');
 mbody.onchange=mbody.oninput=null;
 mbody.innerHTML=`<div class="gi" style="--c:${col}">
 <div class="gi-hero" data-reg="${window.regionOf?regionOf(id):''}"><span class="scn" aria-hidden="true"></span><div class="gi-tt"><small>POKÉMON</small><h3>${esc(nm)}</h3><span>${esc(pl)} · ${esc(COVER[id][1])}</span>
  <div class="gi-stats"><span><b>${done}/${ch.length}</b> objetivos</span><span><b>${lg}/${leg.length}</b> lendários</span>${FX.length?`<span><b>${fx}/${FX.length}</b> presentes e fixos</span>`:''}<span><b>${s.z}</b> ${s.z===1?'vez zerado':'vezes zerado'}</span><span><b>${ph}/4</b> fotos</span></div></div>
  <div class="gi-art">${COVER[id][0].map(k=>pic(k)).join('')}</div></div>
 <div class="gi-grid">
  <section class="gi-card"><h4>Objetivos</h4><div class="gi-chips">${ch.map(([k,t])=>`<button type="button" class="chip${s[k]?' on':''}" data-gi-k="${k}" aria-pressed="${!!s[k]}">${t}</button>`).join('')}</div>
   <div class="row">Zerado <span class="cnt2"><button type="button" data-gi-z="-1" aria-label="Menos">−</button><span>${s.z}</span><button type="button" data-gi-z="1" aria-label="Mais">+</button></span> vezes</div>
   <dl class="gi-dl"><dt>Pokédex</dt><dd>${mode==='one'?'Uma só (151)':mode==='none'?'Não tem (Strategy Memo)':mode==='reg'?'Só a Dex de Alola':'Regional e Nacional'}</dd>${BATTLE[id]?`<dt>Batalha</dt><dd>${esc(BATTLE[id])}</dd>`:''}<dt>Rota ao HOME</dt><dd>${/\(VC/.test(pl)?'Poké Transporter → Bank':/^GBA|GameCube/.test(pl)?'Pal Park → Gen 4 → Gen 5 → Bank':/Gen 4/.test(pl)?'Poké Transfer → Gen 5 → Bank':/Gen 5/.test(pl)?'Poké Transporter → Bank':'Direto no Bank'}</dd></dl></section>
  <section class="gi-card"><h4>Time <small>toque para trocar · arraste para mudar a ordem</small></h4><div class="team gi-team">${(normTeam(id),s.t).map((k,i)=>{const e=GAME_PICKER_POKEMON.find(x=>x.k===k);return `<div class="tslot${k?' full':''}${i===0&&isStarter(id,k)?' starter':''}" data-gi-t="${i}" role="button" tabindex="0" aria-label="${k?esc(e?.l||'Pokémon'):'Escolher Pokémon'}">${k?pic(k):'+'}${k?`<small>${esc((e?.l||'').replace(/ [♂♀]$/,''))}</small>`:''}</div>`}).join('')}</div>
   ${s.ts?`<p class="note">Time registrado ${s.ts==='save'?'pelo save':'pela foto'}.</p>`:''}</section>
  <section class="gi-card gi-wide"><h4>Lendários e míticos <small>${lg}/${leg.length} · toque para marcar</small></h4><div class="gi-legs">${leg.map(([n,k,f])=>`<button type="button" class="gi-leg${s.L[k]?' on':''}" data-gi-l="${k}" aria-pressed="${!!s.L[k]}">${pic(legK(id,k))}<b>${esc(n)}</b>${f?'<i title="Só por evento ou ticket">E</i>':''}</button>`).join('')}</div></section>
  ${FX.length?`<section class="gi-card gi-wide"><h4>Presentes e encontros fixos <small>${fx}/${FX.length}</small></h4><div class="gi-fix">${FX.map(([n,k,t,obs,shy,evt])=>`<button type="button" class="gi-fx${s.F[n]?' on':''}" data-gi-f="${esc(n)}" aria-pressed="${!!s.F[n]}">${pic(k)}<span><b>${esc(n)}${shy?' ★':''}</b><small>${t==='P'?'Presente':'Encontro fixo'} · ${esc(obs)}${evt?' · precisa de evento':''}</small></span></button>`).join('')}</div></section>`:''}
  <section class="gi-card gi-wide"><h4>Fotos <small>${ph}/4</small></h4><div class="gi-photos">${PKINDS.map(([k,ic,t])=>{const r=PR[prKey(id,k)];return r?`<button type="button" class="gi-ph" data-gi-ph="${k}"><img alt="${t}" src="${r.thumb}"><span>${ic} ${t}</span></button>`:`<button type="button" class="gi-ph empty" data-gi-ph="add"><b>+</b><span>${ic} ${t}</span></button>`}).join('')}</div></section>
  <section class="gi-card gi-wide gi-save"><h4>Save</h4>${sv?`<div class="gi-sv"><p class="note">Carregando o save…</p></div><button type="button" class="pbtn" data-gi-a="save">Ver o save completo</button>`:`<p class="note">Ainda sem save. Integrando, o site lê o time, as boxes, a Pokédex e as insígnias.</p><button type="button" class="pbtn" data-gi-a="save">Integrar save</button>`}</section>
 </div></div>`;
 modal.classList.remove('hidden');
 if(sv&&SAVES.canRead(id))SAVES.get(id).then(v=>{const el=mbody.querySelector('.gi-sv');if(!el||!v)return;let P;try{P=SAVES.parse(v.data,id)}catch(e){el.innerHTML=`<p class="note">${esc(e.message)}</p>`;return}
  el.innerHTML=`<div class="gi-svg"><div><b>${esc(P.name||'?')}</b><span>treinador${P.gender?'a':''}</span></div><div><b>${P.play.h}h${String(P.play.m).padStart(2,'0')}</b><span>de jogo</span></div><div><b>${P.badges.filter(Boolean).length}/${P.badges.length}</b><span>${esc(P.badgeLabel||'insígnias')}</span></div><div><b>${P.own}</b><span>capturados na Dex</span></div><div><b>${[...P.party,...P.boxes.flatMap(b=>b.list)].filter(m=>m&&!m.egg&&m.n).length}</b><span>Pokémon no save</span></div></div>`}).catch(()=>{});
 else if(sv){const el=mbody.querySelector('.gi-sv');if(el)el.innerHTML='<p class="note">Save guardado como backup.</p>'}
 /* marca na hora e atualiza só os números; o card do jogo é redesenhado logo depois */
 const flip=(b,on)=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));gsave();counts();clearTimeout(window.__giT);window.__giT=setTimeout(()=>renderGames(id),120)};
 const counts=()=>{const d=ch.filter(([k])=>s[k]).length,l=leg.filter(x=>s.L[x[1]]).length,f=FX.filter(x=>s.F[x[0]]).length;const st=mbody.querySelector('.gi-stats');if(!st)return;const sp=st.querySelectorAll('span b');
  sp[0].textContent=`${d}/${ch.length}`;sp[1].textContent=`${l}/${leg.length}`;if(FX.length)sp[2].textContent=`${f}/${FX.length}`;
  const hs=mbody.querySelectorAll('.gi-card h4 small');hs.forEach(h=>{if(/lendários|toque para marcar/.test(h.textContent)&&h.closest('.gi-card').querySelector('.gi-legs'))h.textContent=`${l}/${leg.length} · toque para marcar`;if(h.closest('.gi-card').querySelector('.gi-fix'))h.textContent=`${f}/${FX.length}`})};
 const re=()=>{const y=mbody.scrollTop;openGameInfo(id).then(()=>{mbody.scrollTop=y})};
 mbody.onclick=e=>{const t=e.target;let b;
  if(b=t.closest('[data-gi-k]')){s[b.dataset.giK]=s[b.dataset.giK]?0:1;flip(b,!!s[b.dataset.giK]);return}
  if(b=t.closest('[data-gi-z]')){s.z=Math.max(0,s.z+ +b.dataset.giZ);gsave();renderGames(id);re();return}
  if(b=t.closest('[data-gi-l]')){const k=b.dataset.giL;if(s.L[k])delete s.L[k];else s.L[k]=1;flip(b,!!s.L[k]);return}
  if(b=t.closest('[data-gi-f]')){const k=b.dataset.giF;if(s.F[k])delete s.F[k];else s.F[k]=1;flip(b,!!s.F[k]);return}
  if(b=t.closest('[data-gi-t]')){if(window.__dragged)return;window.__infoBack=id;openPick(id,+b.dataset.giT);return}
  if(b=t.closest('[data-gi-ph]')){if(b.dataset.giPh==='add'){window.__infoBack=id;openPrints(id)}else prViewGame(id,b.dataset.giPh);return}
  if(b=t.closest('[data-gi-a]')){window.__infoBack=id;openSave(id);return}};
};
/* fechar uma tela aberta pelos detalhes volta para os detalhes */
new MutationObserver(()=>{if(modal.classList.contains('hidden')&&window.__infoBack){const id=window.__infoBack;window.__infoBack=null;openGameInfo(id)}}).observe(modal,{attributes:true,attributeFilter:['class']});

/* =====================================================================
   6) ARRASTAR (mouse: arrasta direto · toque: segure um pouco e arraste)
   ===================================================================== */
const DRAG=[
 {item:'#games .tslot.full',zone:it=>it.closest('.game'),target:'.tslot',drop(a,b){const g=a.closest('.game').dataset.g,s=gst(g),i=+a.dataset.t,j=+b.dataset.t;if(i===j)return;[s.t[i],s.t[j]]=[s.t[j],s.t[i]];gsave();renderGames(g);land(`#games .game[data-g="${g}"] [data-t="${j}"]`,`#games .game[data-g="${g}"] [data-t="${i}"]`)}},
 {item:'.gi-team .tslot.full',zone:it=>it.closest('.gi-team'),target:'.tslot',drop(a,b){const g=window.__giId;const s=gst(g),i=+a.dataset.giT,j=+b.dataset.giT;if(i===j)return;[s.t[i],s.t[j]]=[s.t[j],s.t[i]];gsave();renderGames(g);openGameInfo(g).then(()=>land(`.gi-team [data-gi-t="${j}"]`,`.gi-team [data-gi-t="${i}"]`))}},
 {item:'#custom-boxes .custom-slot.filled',when:()=>!customSel,zone:()=>$('#custom-boxes'),target:'.custom-slot',drop(a,b){const B=customBoxesState.boxes,ba=B.find(x=>x.id===a.dataset.customSlot),bb=B.find(x=>x.id===b.dataset.customSlot),i=+a.dataset.slotIndex,j=+b.dataset.slotIndex;if(!ba||!bb||(ba===bb&&i===j))return;
   [ba.slots[i],bb.slots[j]]=[bb.slots[j],ba.slots[i]];saveCustomBoxes();renderCustomBoxes();land(`[data-custom-slot="${CSS.escape(bb.id)}"][data-slot-index="${j}"]`,`[data-custom-slot="${CSS.escape(ba.id)}"][data-slot-index="${i}"]`)}},
 {item:'#custom-boxes .bx-grip',ghostOf:it=>it.closest('.custom-box'),zone:()=>$('#custom-boxes'),target:'.custom-box',drop(a,b){const B=customBoxesState.boxes,from=B.findIndex(x=>x.id===a.closest('.custom-box').dataset.customBox),to=B.findIndex(x=>x.id===b.dataset.customBox);if(from<0||to<0||from===to)return;
   const f=flipBoxes();const [m]=B.splice(from,1);B.splice(to,0,m);saveCustomBoxes();renderCustomBoxes();f()}}];
function land(...sels){requestAnimationFrame(()=>sels.forEach(s=>{const el=$(s);if(el)anim(el,[{transform:'scale(.86)',opacity:.4},{transform:'none',opacity:1}],240)}))}
let D=null;
const cfgOf=t=>{for(const c of DRAG){const it=t.closest(c.item);if(it&&(!c.when||c.when()))return [c,it]}return null};
document.addEventListener('pointerdown',e=>{if(e.button!==0||D)return;if(e.target.closest('input,select,textarea'))return;const m=cfgOf(e.target);if(!m)return;const [c,it]=m;
 D={c,it,x:e.clientX,y:e.clientY,id:e.pointerId,touch:e.pointerType!=='mouse',on:false,t:null};
 if(D.touch){D.t=setTimeout(()=>{if(D&&!D.on)start()},260)}},true);
function start(){D.on=true;const src=D.c.ghostOf?D.c.ghostOf(D.it):D.it,r=src.getBoundingClientRect();
 const g=src.cloneNode(true);g.classList.add('drag-ghost');g.removeAttribute('id');Object.assign(g.style,{width:r.width+'px',height:r.height+'px',left:r.left+'px',top:r.top+'px'});document.body.append(g);
 D.g=g;D.ox=D.x-r.left;D.oy=D.y-r.top;D.src=src;src.classList.add('drag-src');document.documentElement.classList.add('dragging');
 if(navigator.vibrate)try{navigator.vibrate(8)}catch(e){}}
function move(x,y){D.g.style.transform=`translate(${x-D.x}px,${y-D.y}px) scale(1.06)`;
 const el=document.elementFromPoint(x,y);const z=D.c.zone(D.it);let tg=el&&el.closest(D.c.target);if(tg&&(!z||!z.contains(tg)||tg===D.src||tg===D.it))tg=null;
 if(D.over&&D.over!==tg)D.over.classList.remove('drop-over');if(tg){tg.classList.add('drop-over');D.over=tg}else D.over=null;
 const edge=60,h=innerHeight;D.vy=y<edge?-(edge-y)/4:y>h-edge?(y-(h-edge))/4:0;
 const sc=D.it.closest('#mbody');D.sc=sc;if(D.vy&&!D.raf)D.raf=requestAnimationFrame(scrollTick)}
function scrollTick(){D&&(D.raf=null);if(!D||!D.on||!D.vy)return;if(D.sc)D.sc.scrollTop+=D.vy;else window.scrollBy(0,D.vy);D.raf=requestAnimationFrame(scrollTick)}
document.addEventListener('pointermove',e=>{if(!D||e.pointerId!==D.id)return;
 if(!D.on){const dist=Math.hypot(e.clientX-D.x,e.clientY-D.y);if(D.touch){if(dist>10){clearTimeout(D.t);D=null}return}if(dist<6)return;start()}
 e.preventDefault();D.lx=e.clientX;D.ly=e.clientY;move(e.clientX,e.clientY)},{passive:false});
document.addEventListener('touchmove',e=>{if(D&&D.on)e.preventDefault()},{passive:false});
const end=ok=>{if(!D)return;clearTimeout(D.t);const d=D;D=null;if(!d.on)return;
 d.src.classList.remove('drag-src');document.documentElement.classList.remove('dragging');if(d.over)d.over.classList.remove('drop-over');
 window.__dragged=true;setTimeout(()=>{window.__dragged=false},60);
 if(ok&&d.over){d.g.remove();d.c.drop(d.it,d.over)}else{const r=d.src.getBoundingClientRect();anim(d.g,[{transform:d.g.style.transform},{transform:'none'}],180).then(()=>d.g.remove())}};
document.addEventListener('pointerup',e=>{if(D&&e.pointerId===D.id)end(true)});
document.addEventListener('pointercancel',e=>{if(D&&e.pointerId===D.id)end(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&D&&D.on)end(false)});
document.addEventListener('contextmenu',e=>{if(D&&D.touch)e.preventDefault()});
document.addEventListener('dragstart',e=>{if(e.target.closest&&e.target.closest('.tslot,.custom-slot,.custom-box,.slot'))e.preventDefault()});

/* =====================================================================
   7) ANIMAÇÃO AO TROCAR DE ABA E QUANDO O CONTEÚDO CHEGA
   ===================================================================== */
const visTab=()=>$$('body>div[id^="tab-"]').find(t=>!t.classList.contains('hidden'));
let lastTab=visTab();
window.addEventListener('hashchange',()=>{requestAnimationFrame(()=>{const t=visTab();setupGames();placeZoom();if(t&&t!==lastTab){t.classList.remove('tab-in');void t.offsetWidth;t.classList.add('tab-in')}lastTab=t})});
/* o conteúdo das abas é montado depois: coloca o controle de tamanho quando ele aparecer */
let mq=0;new MutationObserver(()=>{if(mq)return;mq=requestAnimationFrame(()=>{mq=0;placeZoom()})}).observe(document.body,{childList:true,subtree:true});
setupGames();placeZoom();
/* contador "Zerado N vezes" e afins: pulinho quando muda */
document.addEventListener('click',e=>{const b=e.target.closest('.cnt2 button');if(!b)return;requestAnimationFrame(()=>{const sp=document.querySelector(`.game[data-g="${b.closest('.game')?.dataset.g}"] .cnt2 span`)||b.parentElement.querySelector('span');if(sp){sp.classList.remove('bump');void sp.offsetWidth;sp.classList.add('bump')}})});
/* fechar o pop-up com uma saída curta em vez de sumir de vez */
{const cl=modal.classList,add=cl.add.bind(cl),rem=cl.remove.bind(cl);let T=null;
 cl.add=function(...a){if(a.includes('hidden')&&!cl.contains('hidden')&&!T&&!RM.matches&&!window.__infoBack){add('closing');T=setTimeout(()=>{T=null;rem('closing');add(...a)},130);return}return add(...a)};
 cl.remove=function(...a){if(a.includes('hidden')&&T){clearTimeout(T);T=null;rem('closing')}return rem(...a)}}
}

/* =====================================================================
   8) MAIS PRESETS: personagens do anime e a Liga de cada jogo
   Fontes: Serebii (páginas de Elite Four de cada jogo e dos personagens do anime)
   ===================================================================== */
{
const L=(...k)=>k.map(String);
const LEAGUE=[
 ['Red/Blue · FireRed/LeafGreen','Lorelei, Bruno, Agatha, Lance e o Campeão Blue (as 3 versões do time dele, conforme o seu inicial)',[...L(87,91,80,124,131),...L(95,107,106,95,68),...L(94,42,93,24,94),...L(130,148,148,142,149),...L(18,65,112,59,103,130,3,6,9)]],
 ['Gold/Silver/Crystal · HeartGold/SoulSilver','Will, Koga, Bruno, Karen e o Campeão Lance',[...L(178,124,103,80,178),...L(168,49,205,89,169),...L(237,106,107,95,68),...L(197,45,94,198,229),...L(130,149,149,142,6,149)]],
 ['Ruby/Sapphire','Sidney, Phoebe, Glacia, Drake e o Campeão Steven',[...L(262,275,332,319,359),...L(356,354,302,354,356),...L(364,362,364,362,365),...L(372,334,230,330,373),...L(227,344,306,346,348,376)]],
 ['Emerald','Sidney, Phoebe, Glacia, Drake e o Campeão Wallace',[...L(262,275,332,342,359),...L(356,354,302,354,356),...L(364,362,364,362,365),...L(372,334,230,330,373),...L(321,73,272,340,130,350)]],
 ['Diamond/Pearl','Aaron, Bertha, Flint, Lucian e a Campeã Cynthia',[...L(269,214,416,267,452),...L(195,450,185,340,76),...L(78,392,208,428,426),...L(122,203,308,65,437),...L(442,445),'423-east',...L(350,407,448)]],
 ['Platinum','Aaron, Bertha, Flint, Lucian e a Campeã Cynthia',[...L(469,212,416,214,452),...L(340,472,76,464,450),...L(229,136,78,392,467),...L(122,196,437,65,475),...L(442,407,468,448,350,445)]],
 ['Black/White','Shauntal, Grimsley, Caitlin, Marshal e o Campeão Alder',[...L(563,593,623,609),...L(560,510,553,625),...L(579,518,561,576),...L(538,539,534,620),...L(617,626,621,584,589,637)]],
 ['Black 2/White 2','Shauntal, Grimsley, Caitlin, Marshal e a Campeã Iris',[...L(563,426,623,609),...L(510,560,553,625),...L(518,579,561,576),...L(538,539,620,534),...L(635,621,567,306,131,612)]],
 ['X/Y','Malva, Wikstrom, Drasna, Siebold e a Campeã Diantha',['female/668',...L(324,609,663),...L(707,476,212,681),...L(691,334,621,715),...L(693,121,130,689),...L(701,697,699,711,706,282)]],
 ['Omega Ruby/Alpha Sapphire','Sidney, Phoebe, Glacia, Drake e o Campeão Steven',[...L(262,275,332,319,359),...L(356,354,302,354,477),...L(362,478,362,478,365),...L(334,330,230,330,373),...L(227,344,306,346,348,376)]],
 ['Sun/Moon','Hala, Olivia, Acerola, Kahili e o Professor Kukui no fim (o último Pokémon dele muda conforme o seu inicial: entram os 3)',[...L(297,57,760,62,740),...L(369,703,10111,476,10126),...L(302,426,781,478,770),...L(227,169,741,630,733),...L(745,10104,628,462,143,727,730,724)]],
 ['Ultra Sun/Ultra Moon','Molayne, Olivia, Acerola, Kahili e o Hau no fim (dois Pokémon dele mudam conforme o seu inicial: entram todas as opções)',[...L(707,625,462,376,10106),...L(348,346,526,476,10126),...L(354,426,781,478,770),...L(628,701,741,630,733),...L(10100,136,134,470,128,715,740,730,724,727)]]];
const CHAR=[
 {id:'red',n:'Red',g:'Personagens',s:'Jogos',t:'Red (Monte Prata - Mt. Silver)',d:'O time do Red no topo do Monte Prata - Mt. Silver, em HeartGold/SoulSilver.',k:L(25,196,143,3,6,9)},
 {id:'misty',s:'Anime',n:'Misty',g:'Personagens',t:'Misty (anime)',d:'Os Pokémon da Misty no anime, na forma mais evoluída que ela teve.',k:L(176,121,119,55,130,186,184,230,222,370,693)},
 {id:'brock',s:'Anime',n:'Brock',g:'Personagens',t:'Brock (anime)',d:'Os Pokémon do Brock no anime, do Onix (Steelix) ao Comfey.',k:L(208,74,169,37,205,259,272,185,453,242,764)},
 {id:'gary',s:'Anime',n:'Gary',g:'Personagens',t:'Gary (anime)',d:'Os Pokémon do Gary, o rival do Ash, do Blastoise ao Regidrago.',k:L(9,59,34,31,65,197,466,126,212,76,98,85,22,127,227,230,229,248,858,895)},
 {id:'may',s:'Anime',n:'May',g:'Personagens',t:'May (anime)',d:'Os Pokémon da May em Hoenn e nas viagens seguintes.',k:L(257,267,300,446,8,3,471,490)},
 {id:'dawn',s:'Anime',n:'Dawn',g:'Personagens',t:'Dawn (anime)',d:'Os Pokémon da Dawn em Sinnoh.',k:L(393,427,417,473,468,156,424,418)},
 {id:'serena',s:'Anime',n:'Serena',g:'Personagens',t:'Serena (anime)',d:'Os Pokémon da Serena em Kalos.',k:L(655,674,700)},
 {id:'rocket',s:'Anime',n:'Equipe Rocket',g:'Personagens',t:'Equipe Rocket (Jessie, James e Meowth)',d:'Os Pokémon da Jessie e do James em todas as regiões, com o Meowth.',k:L(52,202,24,110,71,108,90,58,129,130,336,269,331,358,187,306,469,439,455,527,562,592,591,711,686,778,747,303,6,877)},
 ...LEAGUE.map(([nm,d,ks],i)=>({id:'liga'+i,g:'Ligas',s:'Elite 4 e Campeão',n:'Liga · '+nm,t:nm,d:d+'. Time da primeira batalha; repetidos ficam repetidos.',k:ks}))];
PRESETS.forEach(p=>{if(!p.g)p.g=p.id==='ash'?'Personagens':'Coleções';if(!p.s)p.s=p.id==='ash'?'Anime':'Coleções'});
PRESETS.push(...CHAR);
const pv=keys=>keys.slice(0,7).map(x=>{const sh=x.endsWith('*'),k=sh?x.slice(0,-1):x;const src=customPokemonImage(k,sh);return src?`<img loading="lazy" alt="" src="${src}">`:''}).join('');
}
const NEWP={"gym": [["Red/Blue · FireRed/LeafGreen", "Brock, Misty, Lt. Surge, Erika, Koga, Sabrina, Blaine e Giovanni", ["74", "95", "120", "121", "100", "25", "26", "71", "114", "45", "109", "109", "89", "110", "64", "122", "49", "65", "58", "77", "78", "59", "111", "51", "31", "34", "112"]], ["Gold/Silver/Crystal · Johto", "Falkner, Bugsy, Whitney, Morty, Chuck, Jasmine, Pryce e Clair", ["16", "17", "11", "14", "123", "35", "241", "92", "93", "93", "94", "57", "62", "81", "81", "208", "86", "87", "221", "148", "148", "148", "230"]], ["Gold/Silver/Crystal · Kanto", "Brock, Misty, Lt. Surge, Erika, Janine, Sabrina, Blaine e Blue", ["75", "111", "139", "141", "95", "55", "195", "131", "121", "26", "101", "101", "82", "125", "114", "71", "189", "182", "169", "110", "110", "168", "49", "196", "122", "65", "219", "126", "78", "18", "65", "112", "130", "103", "59"]], ["HeartGold/SoulSilver · Johto", "Falkner, Bugsy, Whitney, Morty, Chuck, Jasmine, Pryce e Clair", ["16", "17", "11", "14", "123", "35", "241", "92", "93", "93", "94", "57", "62", "81", "81", "208", "86", "87", "221", "148", "148", "130", "230"]], ["HeartGold/SoulSilver · Kanto", "Brock, Misty, Lt. Surge, Erika, Janine, Sabrina, Blaine e Blue", ["75", "111", "139", "95", "141", "55", "195", "131", "121", "26", "101", "101", "82", "125", "189", "114", "71", "182", "169", "110", "168", "168", "49", "196", "122", "65", "126", "219", "78", "103", "68", "59", "112", "130", "18"]], ["Ruby/Sapphire · Omega Ruby/Alpha Sapphire", "Roxanne, Brawly, Wattson, Flannery, Norman, Winona, Tate & Liza e Wallace (em ORAS a Flannery usa Numel no lugar de um Slugma)", ["74", "299", "66", "296", "81", "100", "82", "218", "218", "322", "324", "289", "288", "289", "277", "279", "227", "334", "337", "338", "370", "340", "364", "119", "350"]], ["Emerald", "Roxanne, Brawly, Wattson, Flannery, Norman, Winona, Tate & Liza e Juan", ["74", "74", "299", "66", "307", "296", "100", "82", "309", "310", "322", "218", "323", "324", "327", "288", "264", "289", "333", "357", "279", "227", "334", "344", "178", "337", "338", "370", "340", "364", "342", "230"]], ["Diamond/Pearl", "Roark, Gardenia, Maylene, Crasher Wake, Fantina, Byron, Candice e Volkner", ["74", "95", "408", "420", "387", "407", "307", "67", "448", "130", "195", "419", "426", "94", "429", "436", "208", "411", "459", "215", "308", "460", "26", "424", "224", "405"]], ["Platinum", "Roark, Gardenia, Fantina, Maylene, Crasher Wake, Byron, Candice e Volkner", ["74", "95", "408", "387", "421", "407", "355", "93", "429", "307", "67", "448", "130", "195", "419", "82", "208", "411", "215", "221", "460", "478", "135", "26", "405", "466"]], ["Black/White", "Cilan/Chili/Cress (as 3 opções), Lenora, Burgh, Elesa, Clay, Skyla, Brycen e Drayden/Iris", ["506", "511", "513", "515", "507", "505", "544", "557", "542", "587", "587", "523", "552", "536", "530", "528", "521", "581", "583", "615", "614", "611", "621", "612"]], ["Black 2/White 2", "Cheren, Roxie, Burgh, Elesa, Clay, Skyla, Drayden e Marlon", ["504", "506", "109", "544", "541", "557", "542", "587", "180", "523", "552", "28", "530", "528", "227", "581", "621", "330", "612", "565", "321", "593"]], ["X/Y", "Viola, Grant, Korrina, Ramos, Clemont, Valerie, Olympia e Wulfric", ["283", "666", "698", "696", "619", "67", "701", "189", "70", "673", "587", "82", "695", "122", "303", "700", "561", "199", "678", "460", "713", "615"]], ["Sun/Moon · Kahunas", "Hala, Olivia, Nanu e Hapu (grandes provações)", ["56", "296", "739", "299", "525", "10126", "302", "552", "10108", "10106", "423-west", "330", "750"]], ["Ultra Sun/Ultra Moon · Kahunas", "Hala, Olivia, Nanu e Hapu (grandes provações)", ["66", "296", "739", "347", "345", "10126", "302", "359", "10108", "623", "423-west", "330", "750"]]], "chars": [["tracey", "Tracey (anime)", "O assistente do Professor Oak nas Ilhas Laranja.", ["49", "183", "123"]], ["max", "Max (anime)", "O irmão da May. Inclui os Pokémon com quem ele andou.", ["280", "353", "262", "385", "386"]], ["iris", "Iris (anime)", "Os Pokémon da Iris em Unova e depois.", ["612", "530", "587", "149", "443"]], ["cilan", "Cilan (anime)", "Os Pokémon do Cilan em Unova.", ["511", "558", "618", "550"]], ["clemont", "Clemont (anime)", "Os Pokémon do Clemont em Kalos.", ["650", "405", "695", "82", "660", "702"]], ["bonnie", "Bonnie (anime)", "A irmã do Clemont, com o Dedenne e o Zygarde (Squishy).", ["702", "718"]], ["paul", "Paul (anime)", "O rival do Ash em Sinnoh.", ["389", "466", "467", "217", "461", "430", "306", "423-west", "452", "291", "478", "472", "34", "297", "130", "445", "376", "390", "184", "234", "396"]], ["alola", "Turma de Alola (anime)", "Lillie, Kiawe, Lana, Mallow e Sophocles numa box só.", ["10103", "801", "776", "6", "10115", "730", "133", "763", "10006", "777", "738"]], ["nghetsis", "N e Ghetsis (Black/White)", "Os dois times do N no castelo (Zekrom e Reshiram) e o Ghetsis.", ["644", "643", "565", "584", "567", "571", "601", "563", "626", "537", "625", "604", "635"]]], "ex": [["Gold", ["56", "57", "58", "59", "167", "168", "207", "216", "217", "226"]], ["Silver", ["37", "38", "52", "53", "165", "166", "225", "227", "231", "232"]], ["Ruby", ["273", "274", "275", "303", "335", "338", "383"]], ["Sapphire", ["270", "271", "272", "302", "336", "337", "382"]], ["FireRed", ["23", "24", "43", "44", "45", "182", "54", "55", "58", "59", "90", "91", "239", "125", "123", "212", "194", "195", "198", "211", "225", "227"]], ["LeafGreen", ["27", "28", "37", "38", "69", "70", "71", "79", "80", "199", "120", "121", "240", "126", "127", "298", "183", "184", "200", "215", "223", "224", "226"]], ["Diamond", ["86", "87", "123", "212", "198", "430", "246", "247", "248", "261", "262", "304", "305", "306", "352", "408", "409", "434", "435", "483"]], ["Pearl", ["79", "80", "199", "127", "200", "429", "228", "229", "234", "363", "364", "365", "371", "372", "373", "410", "411", "431", "432", "484"]], ["HeartGold", ["56", "57", "58", "59", "167", "168", "207", "472", "458", "226", "231", "232", "302", "343", "344", "382"]], ["SoulSilver", ["37", "38", "52", "53", "165", "166", "216", "217", "225", "227", "303", "316", "317", "383"]], ["Black", ["13", "14", "15", "198", "430", "228", "229", "285", "286", "311", "313", "546", "547", "574", "575", "576", "629", "630", "641", "643"]], ["White", ["10", "11", "12", "46", "47", "200", "429", "261", "262", "312", "314", "548", "549", "577", "578", "579", "627", "628", "642", "644"]], ["Black 2", ["13", "14", "15", "167", "168", "185", "438", "214", "240", "126", "467", "311", "313", "325", "326", "379", "381", "427", "428", "434", "435", "443", "444", "445", "546", "547", "574", "575", "576", "629", "630", "644"]], ["White 2", ["10", "11", "12", "122", "439", "127", "165", "166", "239", "125", "466", "300", "301", "312", "314", "322", "323", "378", "380", "431", "432", "548", "549", "577", "578", "579", "627", "628", "643"]], ["X", ["120", "121", "127", "228", "229", "261", "262", "304", "305", "306", "345", "346", "347", "348", "539", "684", "685", "692", "693", "716"]], ["Y", ["90", "91", "138", "139", "140", "141", "214", "246", "247", "248", "309", "310", "509", "510", "538", "682", "683", "690", "691", "717"]], ["Omega Ruby", ["140", "141", "250", "273", "274", "275", "303", "335", "338", "383", "410", "411", "422-west", "423-west", "484", "538", "566", "567", "641", "643", "690", "691"]], ["Alpha Sapphire", ["138", "139", "249", "270", "271", "272", "302", "336", "337", "382", "408", "409", "422-east", "423-east", "483", "539", "564", "565", "642", "644", "692", "693"]], ["Sun", ["10103", "10104", "408", "409", "564", "565", "546", "547", "627", "628", "766", "776", "791", "794", "798"]], ["Moon", ["10101", "10102", "410", "411", "566", "567", "548", "549", "629", "630", "765", "780", "792", "795", "797"]], ["Ultra Sun", ["10103", "10104", "10115", "138", "139", "347", "348", "228", "229", "243", "250", "408", "409", "483", "485", "546", "547", "550", "564", "565", "622", "623", "627", "628", "641", "643", "692", "693", "696", "697", "716", "734", "735", "736", "738", "742", "743", "754", "776", "766", "791", "794", "798", "806"]], ["Ultra Moon", ["10091", "10092", "10101", "10102", "140", "141", "244", "249", "309", "310", "343", "344", "345", "346", "380", "382", "410", "411", "484", "486", "548", "549", "10016", "566", "567", "629", "630", "642", "644", "690", "691", "698", "699", "717", "751", "752", "757", "758", "765", "777", "780", "783", "784", "792", "795", "797", "805"]]]};

/* mais presets (Serebii e Pokémon Database) */
{
window.presetNB=p=>p._nb??(p._nb=presetBoxes(p).length);
NEWP.gym.forEach(([nm,d,ks],i)=>PRESETS.push({id:'gym'+i,g:'Ligas',s:'Ginásios e Kahunas',n:'Ginásios · '+nm,t:nm,d:d+'. Time da primeira batalha.',k:ks}));
NEWP.chars.forEach(([id,t,d,ks])=>PRESETS.push({id:'c-'+id,g:'Personagens',s:id==='nghetsis'?'Jogos':'Anime',n:t.replace(/ \(.*\)$/,''),t,d,k:ks}));
const R=(a,z)=>Array.from({length:z-a+1},(_,i)=>String(a+i));const S=(...a)=>a.map(String);
const LDk=f=>LD.filter(f).map(e=>e.k);
const C=[
 ['ini1','Iniciais (só a primeira forma)','Os 21 iniciais da Gen 1 à 7, do jeito que saem do ovo.',S(1,4,7,152,155,158,252,255,258,387,390,393,495,498,501,650,653,656,722,725,728)],
 ['eevee','Eeveelutions','O Eevee e as 8 evoluções.',S(133,134,135,136,196,197,470,471,700)],
 ['fossil','Fósseis','Todos os Pokémon de fóssil da Gen 1 à 6, com as evoluções.',S(138,139,140,141,142,345,346,347,348,408,409,410,411,564,565,566,567,696,697,698,699)],
 ['pseudo','Pseudo-lendários','As linhas de Dratini, Larvitar, Bagon, Beldum, Gible, Deino, Goomy e Jangmo-o.',S(147,148,149,246,247,248,371,372,373,374,375,376,443,444,445,633,634,635,704,705,706,782,783,784)],
 ['ub','Ultra Beasts','As 11 Ultra Beasts de Sun/Moon e Ultra Sun/Ultra Moon.',S(793,794,795,796,797,798,799,803,804,805,806)],
 ['mitic','Míticos','Só os míticos da Gen 1 à 7, separados dos lendários.',S(151,251,385,386,489,490,491,492,493,494,647,648,649,719,720,721,801,802,807,808,809)],
 ['baby','Bebês','Os Pokémon bebês da Gen 2 à 4.',S(172,173,174,175,236,238,239,240,298,360,406,433,438,439,440,446,458)],
 ['trade','Só evoluem por troca','As evoluções que só acontecem trocando o Pokémon (com ou sem item). Bom para planejar antes do Bank fechar.',S(65,68,76,94,186,199,208,212,230,233,367,368,464,466,467,474,477,526,534,589,617,683,685,709,711)],
 ['shinyevt','Shinies só de evento','Os shinies que só saíram por evento até Ultra Sun/Ultra Moon (os mesmos marcados com E na Living Dex Shiny).',[...EVT].filter(k=>!LOCK.has(k)).map(k=>k+'*')]];
C.forEach(([id,t,d,k])=>PRESETS.push({id:'col-'+id,g:'Coleções',s:'Coleções',n:t,t,d,k}));
const F=[
 ['alola','Formas de Alola','As 18 formas regionais de Alola.',S(10091,10092,10100,10101,10102,10103,10104,10105,10106,10107,10108,10109,10110,10111,10112,10113,10114,10115)],
 ['gender','Diferenças de gênero','O macho e a fêmea de cada Pokémon que muda de visual, lado a lado.',LD.filter(e=>e.k.startsWith('female/')).flatMap(e=>[LD.find(x=>x.n===e.n&&!x.k.startsWith('female/'))?.k||String(e.n),e.k])],
 ['unown','Unown completo','As 28 formas, de A a Z, mais ! e ?.',LDk(e=>e.n===201)],
 ['viv','Vivillon','Todos os padrões de asa do Vivillon.',LDk(e=>e.n===666)]];
F.forEach(([id,t,d,k])=>PRESETS.push({id:'form-'+id,g:'Coleções',s:'Formas',n:t,t,d,k}));
const EX=NEWP.ex,pairs=[];for(let i=0;i<EX.length;i+=2)pairs.push([EX[i],EX[i+1]]);
pairs.forEach(([a,b],i)=>PRESETS.push({id:'ex'+i,g:'Coleções',s:'Exclusivos de versão',n:a[0]+' × '+b[0],t:a[0]+' × '+b[0],d:`Uma box com o que só tem no ${a[0]} e outra com o que só tem no ${b[0]}.`,boxes:[['Só no '+a[0],a[1]],['Só no '+b[0],b[1]]],k:[...a[1],...b[1]]}));
}
{
const pv=keys=>keys.slice(0,7).map(x=>{const sh=x.endsWith('*'),k=sh?x.slice(0,-1):x;const src=customPokemonImage(k,sh);return src?`<img loading="lazy" alt="" src="${src}">`:''}).join('');
const PSEL=new Set();let PGT='Personagens';try{PGT=localStorage.getItem('preset-tab')||PGT}catch(e){}
const PG=['Personagens','Ligas','Coleções'];
window.presetCards=()=>{if(!PG.includes(PGT))PGT=PG[0];
 return `<div class="pg-tabs" role="tablist" aria-label="Tipo de preset">${PG.map(g=>`<button type="button" role="tab" data-pg-tab="${g}" aria-selected="${g===PGT}">${g}<small>${PRESETS.filter(p=>p.g===g).length}</small></button>`).join('')}</div>`+
 PG.map(g=>{const ps=PRESETS.filter(p=>p.g===g);const subs=[...new Set(ps.map(p=>p.s||''))];return `<div class="pg-grid${g==='Ligas'?' liga':''}" role="tabpanel" data-pg="${g}"${g===PGT?'':' hidden'}>${subs.map(sb=>`${subs.length>1?`<h4 class="pg-h">${esc(sb)}</h4>`:''}${ps.filter(p=>(p.s||'')===sb).map(p=>{const keys=p.dw?[...new Set(DW.map(d=>String(d[1])))]:p.k;const n=keys.length;const nb=window.presetNB?presetNB(p):Math.ceil(n/30);
   return `<button type="button" class="preset${PSEL.has(p.id)?' on':''}" data-psel="${p.id}" aria-pressed="${PSEL.has(p.id)}"><span class="pchk" aria-hidden="true"></span><span class="pv">${pv(keys)}</span><b>${esc(p.t)}</b><span>${esc(p.d)}</span><small>${n} Pokémon · ${nb} ${nb>1?'boxes':'box'}</small></button>`}).join('')}`).join('')}${g!=='Coleções'?`<button type="button" class="pg-all" data-pg-all="${g}">${g==='Ligas'?'Marcar todas as Ligas':'Marcar todos os Personagens'}</button>`:''}</div>`}).join('')+`<div class="pg-foot"><span class="pg-sum"></span><button type="button" class="pg-clear" data-pg-clear>Limpar</button><button type="button" class="ms-go" data-pg-add disabled>Escolha um ou mais</button></div>`};
const pgSum=root=>{if(!root)return;const sel=PRESETS.filter(p=>PSEL.has(p.id));const boxes=sel.reduce((a,p)=>a+(window.presetNB?presetNB(p):Math.ceil(p.k.length/30)),0),mons=sel.reduce((a,p)=>a+(p.dw?new Set(DW.map(d=>d[1])).size:p.k.length),0);
 const go=root.querySelector('[data-pg-add]'),sm=root.querySelector('.pg-sum');go.disabled=!sel.length;go.textContent=sel.length?`Adicionar ${sel.length} ${sel.length===1?'preset':'presets'}`:'Escolha um ou mais';
 sm.textContent=sel.length?`${boxes} ${boxes===1?'box':'boxes'} · ${mons} Pokémon`:'Toque nos presets para marcar';root.querySelector('[data-pg-clear]').hidden=!sel.length;
 root.querySelectorAll('[data-pg-all]').forEach(b=>{const g=b.dataset.pgAll,all=PRESETS.filter(p=>p.g===g).every(p=>PSEL.has(p.id));b.textContent=g==='Ligas'?(all?'Desmarcar todas as Ligas':'Marcar todas as Ligas'):(all?'Desmarcar todos os Personagens':'Marcar todos os Personagens')})};
new MutationObserver(()=>{const r=mbody.querySelector('.presets.pgroups');if(r&&!r.dataset.ok){r.dataset.ok=1;PSEL.clear();r.querySelectorAll('[data-psel]').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false')});pgSum(r)}}).observe(mbody,{childList:true});
document.addEventListener('click',e=>{const root=e.target.closest('.presets.pgroups');if(!root)return;
 const c=e.target.closest('[data-psel]');if(c){const id=c.dataset.psel,on=!PSEL.has(id);on?PSEL.add(id):PSEL.delete(id);c.classList.toggle('on',on);c.setAttribute('aria-pressed',String(on));pgSum(root);return}
 const al=e.target.closest('[data-pg-all]');if(al){const ps=PRESETS.filter(p=>p.g===al.dataset.pgAll),all=ps.every(p=>PSEL.has(p.id));ps.forEach(p=>all?PSEL.delete(p.id):PSEL.add(p.id));root.querySelectorAll('[data-psel]').forEach(x=>{const on=PSEL.has(x.dataset.psel);x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on))});pgSum(root);return}
 if(e.target.closest('[data-pg-clear]')){PSEL.clear();root.querySelectorAll('[data-psel]').forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false')});pgSum(root);return}
 if(e.target.closest('[data-pg-add]')){const sel=PRESETS.filter(p=>PSEL.has(p.id));if(!sel.length)return;const nb=sel.flatMap(p=>presetBoxes(p));const msg=document.getElementById('custom-msg');
  if(customBoxesState.boxes.length+nb.length>200){msg.textContent='Limite de 200 boxes atingido: escolha menos presets.';return}
  customBoxesState.boxes.push(...nb);saveCustomBoxes();renderCustomBoxes();modal.classList.add('hidden');PSEL.clear();
  msg.textContent=`${nb.length} ${nb.length>1?'boxes criadas':'box criada'}: ${sel.map(p=>p.t).join(', ')}.`;
  requestAnimationFrame(()=>{nb.forEach((b,i)=>{const el=document.querySelector(`[data-custom-box="${CSS.escape(b.id)}"]`);if(el){el.style.animationDelay=Math.min(i,10)*40+'ms';el.classList.add('born')}});const f=document.querySelector(`[data-custom-box="${CSS.escape(nb[0].id)}"]`);if(f)f.scrollIntoView({behavior:'smooth',block:'start'})});return}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-pg-tab]');if(!b)return;PGT=b.dataset.pgTab;try{localStorage.setItem('preset-tab',PGT)}catch(x){}
 const root=b.closest('.presets');root.querySelectorAll('[data-pg-tab]').forEach(x=>x.setAttribute('aria-selected',String(x===b)));
 const c0=document.body;root.querySelectorAll('[data-pg]').forEach(p=>{const on=p.dataset.pg===PGT;p.hidden=!on;if(on&&c0.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)p.querySelectorAll('.preset').forEach((c,i)=>c.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:200+Math.min(i,8)*30,easing:'cubic-bezier(.2,.8,.2,1)'}))})});
}

/* =====================================================================
   9) ILUSTRAÇÕES: paisagem de cada região nas capas e um fundo com a cor do tipo nos lendários
   (desenhos próprios, feitos aqui em SVG)
   ===================================================================== */
{
const W=a=>`rgba(255,255,255,${a})`,K=a=>`rgba(0,0,0,${a})`;
const DEFS=`<defs>
<linearGradient id="gH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient>
<linearGradient id="gF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity=".04"/></linearGradient>
<linearGradient id="gD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".26"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient>
<radialGradient id="gS"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<filter id="b1" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>
<filter id="b0" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation=".6"/></filter></defs>`;
const sun=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r*3.2}" fill="url(#gS)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${W(.6)}"/>`;
const moon=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r*2.6}" fill="url(#gS)" opacity=".6"/><path d="M${x} ${y-r} a${r} ${r} 0 1 0 ${r*.01} 0 a${r*.78} ${r*.78} 0 1 1 -${r*.01} 0z" fill="${W(.62)}"/>`;
const stars=pts=>pts.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${W(.7)}"/>`).join('');
const ridge=(pts,fill,edge)=>{const d='M0 150 L'+pts.map(p=>p.join(' ')).join(' L')+' L400 150Z';return `<path d="${d}" fill="${fill}"/>${edge?`<path d="M${pts.map(p=>p.join(' ')).join(' L')}" fill="none" stroke="${W(edge)}" stroke-width="1.2" stroke-linejoin="round"/>`:''}`};
const smooth=(y,a,ph,fill,edge)=>{const d=`M0 ${y} C${70+ph} ${y-a} ${150+ph} ${y-a} ${210+ph} ${y-a*.35} S${340+ph} ${y+a*.2} 400 ${y-a*.55}`;return `<path d="${d} V150 H0Z" fill="${fill}"/>${edge?`<path d="${d}" fill="none" stroke="${W(edge)}" stroke-width="1.4"/>`:''}`};
const tree=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-1.6" y="0" width="3.2" height="10" rx="1" fill="${K(.25)}"/><circle cx="0" cy="-4" r="9" fill="${K(.2)}"/><circle cx="-3" cy="-7" r="4" fill="${W(.25)}"/></g>`;
const house=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M2 12 H28 V30 H2Z" fill="${W(.7)}"/><path d="M-2 13 L15 0 L32 13Z" fill="${K(.28)}"/><path d="M-2 13 L15 0 L15 3 L1 14Z" fill="${W(.2)}"/><rect x="21" y="2" width="4" height="8" fill="${K(.28)}"/><rect x="12" y="20" width="6" height="10" rx="1" fill="${K(.22)}"/><rect x="5" y="16" width="5" height="5" rx=".8" fill="${K(.15)}"/><rect x="21" y="16" width="5" height="5" rx=".8" fill="${K(.15)}"/></g>`;
const pagoda=(x,y,s)=>{const tier=(w,yy)=>`<path d="M${-w} ${yy} Q0 ${yy-9} ${w} ${yy} Q${w*.55} ${yy-2} ${w*.45} ${yy-6} H${-w*.45} Q${-w*.55} ${yy-2} ${-w} ${yy}Z" fill="${K(.3)}"/><rect x="${-w*.38}" y="${yy}" width="${w*.76}" height="12" fill="${K(.2)}"/><rect x="-2" y="${yy+3}" width="4" height="6" fill="${W(.45)}"/>`;return `<g transform="translate(${x} ${y}) scale(${s})">${tier(26,48)}${tier(21,34)}${tier(16,20)}${tier(11,6)}<path d="M0 -12 V0" stroke="${K(.3)}" stroke-width="2"/><circle cx="0" cy="-13" r="2" fill="${K(.3)}"/></g>`};
const pine=(x,y,s,snow)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 L8 13 H4 L11 24 H6 L14 36 H-14 L-6 24 H-11 L-4 13 H-8Z" fill="${K(.26)}"/>${snow?`<path d="M0 0 L4 7 L1 6 L-1 8 L-4 7Z M-4 13 L4 13 L6 16 L2 15 L-1 17 L-4 15 L-6 16Z M-6 24 L6 24 L9 28 L4 26 L0 29 L-4 26 L-9 28Z" fill="${W(.75)}"/>`:''}<rect x="-1.8" y="36" width="3.6" height="6" fill="${K(.3)}"/></g>`;
const palm=(x,y,s)=>{const leaf=(a,l)=>`<path d="M0 0 Q${l*.5*Math.cos(a-.35)} ${l*.5*Math.sin(a-.35)-4} ${l*Math.cos(a)} ${l*Math.sin(a)} Q${l*.5*Math.cos(a+.25)} ${l*.5*Math.sin(a+.25)+2} 0 0Z" fill="${K(.3)}"/>`;return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2 48 Q4 24 0 0 L3 0 Q7 26 2 48Z" fill="${K(.3)}"/>${[-2.9,-2.3,-1.6,-.9,-.3].map((a,i)=>leaf(a,22+(i%2)*4)).join('')}<circle cx="1" cy="3" r="2.4" fill="${K(.3)}"/></g>`};
const birds=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${W(.6)}" stroke-width="1.4" stroke-linecap="round"><path d="M0 0 q4 -4 8 0 q4 -4 8 0"/><path d="M20 -9 q3 -3 6 0 q3 -3 6 0"/><path d="M34 2 q2.5 -2.5 5 0 q2.5 -2.5 5 0"/></g>`;
const cloud=(x,y,s,a=.5)=>`<g transform="translate(${x} ${y}) scale(${s})" filter="url(#b1)" fill="${W(a)}"><ellipse cx="0" cy="6" rx="34" ry="8"/><ellipse cx="-10" cy="0" rx="14" ry="10"/><ellipse cx="9" cy="-3" rx="17" ry="13"/></g>`;
const waveRow=(y,amp,fill,crest)=>{let d=`M0 ${y}`;for(let i=0;i<8;i++)d+=` q12.5 ${-amp} 25 0 t25 0`;return `<path d="${d} V150 H0Z" fill="${fill}"/>${crest?`<path d="${d}" fill="none" stroke="${W(crest)}" stroke-width="1.3"/>`:''}`};
const sparkles=pts=>pts.map(([x,y])=>`<path d="M${x} ${y-3} L${x+.8} ${y-.8} L${x+3} ${y} L${x+.8} ${y+.8} L${x} ${y+3} L${x-.8} ${y+.8} L${x-3} ${y} L${x-.8} ${y-.8}Z" fill="${W(.7)}"/>`).join('');

const R={
 kanto:{sky:sun(66,40,13)+birds(108,30,.9)+ridge([[0,98],[60,80],[110,92],[170,70],[230,90],[300,76],[360,92],[400,84]],W(.1)),
  move:cloud(70,42,.9)+cloud(230,26,.7,.42)+cloud(345,52,.6,.38),
  fg:smooth(112,22,30,'url(#gH)',.35)+house(222,88,.95)+house(264,94,.75)+tree(306,104,.9)+tree(196,106,.75)+smooth(132,12,-40,'url(#gF)',.3)},
 johto:{sky:sun(330,38,12)+ridge([[0,96],[50,76],[100,90],[160,66],[220,88],[280,72],[340,90],[400,80]],W(.1)),
  move:cloud(90,36,.8)+cloud(240,22,.6,.4),
  fg:smooth(116,18,10,'url(#gH)',.35)+pagoda(206,58,1)+tree(150,110,.9)+tree(262,112,.8)+smooth(134,10,-50,'url(#gF)',.3)},
 hoenn:{sky:sun(70,36,12)+`<path d="M196 118 L246 52 Q256 46 266 52 L320 118Z" fill="url(#gD)"/><path d="M246 52 Q256 46 266 52 L262 60 L256 56 L250 61Z" fill="${W(.35)}"/><g filter="url(#b1)" fill="${W(.4)}"><ellipse cx="258" cy="36" rx="9" ry="7"/><ellipse cx="268" cy="22" rx="12" ry="8"/><ellipse cx="284" cy="12" rx="14" ry="7"/></g>`+`<path d="M112 118 Q148 104 186 118Z" fill="${K(.15)}"/>`+tree(150,107,.7),
  move:waveRow(114,5,W(.16),.4)+waveRow(126,4,W(.14),.35)+waveRow(138,3,W(.14),.3),fg:'',sea:1},
 orre:{sky:sun(322,40,16)+`<path d="M120 112 V74 Q123 68 130 68 H196 Q203 68 206 74 V112Z" fill="url(#gD)"/><path d="M130 82 H196 M126 94 H200" stroke="${W(.18)}" stroke-width="1.5"/><path d="M226 112 V86 Q229 82 234 82 H262 Q267 82 270 86 V112Z" fill="${K(.14)}"/>`,
  move:cloud(80,30,.6,.3)+cloud(270,20,.5,.26),
  fg:`<path d="M0 118 C70 98 150 128 240 108 S350 98 400 110 V150 H0Z" fill="url(#gH)"/><path d="M0 118 C70 98 150 128 240 108 S350 98 400 110" fill="none" stroke="${W(.35)}" stroke-width="1.3"/><path d="M0 134 C110 124 230 142 400 128 V150 H0Z" fill="url(#gF)"/><g fill="${K(.28)}" transform="translate(238 0)"><rect x="66" y="88" width="8" height="32" rx="4"/><path d="M66 104 H58 Q55 104 55 101 V94 Q55 91 58 91 Q61 91 61 94 V99 H66Z"/><path d="M74 100 H81 V93 Q81 90 84 90 Q87 90 87 93 V100 Q87 104 83 104 H74Z"/></g>`},
 sinnoh:{sky:stars([[30,22,1.1],[90,12,.9],[140,30,.8],[330,16,1],[372,38,.8],[250,10,.7]])+moon(70,40,11)+ridge([[0,118],[60,96],[120,104],[190,30],[260,104],[290,64],[350,108],[400,100]],'url(#gD)')+`<path d="M190 30 L172 54 L182 50 L190 58 L199 49 L209 54Z M290 64 L280 77 L288 74 L294 79 L300 76Z" fill="${W(.7)}"/>`,
  move:cloud(120,44,.7,.32)+cloud(320,30,.6,.28),
  fg:pine(146,84,.9,1)+pine(168,92,.72,1)+pine(344,84,.95,1)+pine(372,94,.75,1)+smooth(124,10,20,`${W(.4)}`,.5)},
 unova:{sky:moon(332,32,10)+stars([[40,20,1],[110,34,.8],[250,14,1],[380,26,.8]]),
  move:cloud(80,40,.6,.3)+cloud(250,28,.55,.28),
  fg:`<g fill="url(#gD)"><rect x="150" y="50" width="22" height="70" rx="1"/><rect x="176" y="28" width="20" height="92" rx="1"/><rect x="200" y="60" width="26" height="60" rx="1"/><rect x="230" y="40" width="18" height="80" rx="1"/><rect x="252" y="70" width="24" height="50" rx="1"/><path d="M176 28 L186 16 L196 28Z"/></g><g fill="${W(.55)}">${[[180,38],[188,50],[180,62],[188,74],[154,60],[162,72],[234,52],[240,64],[234,76],[204,70],[214,82],[256,80],[266,92]].map(([x,y])=>`<rect x="${x}" y="${y}" width="4" height="5" rx=".6"/>`).join('')}</g><g stroke="${W(.45)}" fill="none"><path d="M14 106 V70 M120 106 V70" stroke-width="3"/><path d="M0 84 Q14 70 14 70 Q67 104 120 70 Q130 80 140 92" stroke-width="1.4"/><path d="M0 106 H140" stroke-width="3"/>${[30,45,60,75,90,105].map(x=>`<path d="M${x} 106 V${70+Math.abs(x-67)*.45+14}" stroke-width=".8"/>`).join('')}</g><path d="M0 120 H400 V150 H0Z" fill="url(#gF)"/><path d="M0 120 H400" stroke="${W(.3)}"/>`},
 kalos:{sky:sun(80,36,11)+birds(300,28,.9),
  move:cloud(140,34,.7,.4)+cloud(330,48,.6,.34),
  fg:`<g fill="url(#gD)"><path d="M243 122 Q252 80 258 38 H264 Q270 80 279 122 H270 Q265 104 261 100 Q257 104 252 122Z"/><rect x="250" y="84" width="22" height="3" rx="1"/><rect x="254" y="62" width="14" height="2.5" rx="1"/><path d="M260 22 H262 V38 H260Z"/></g><circle cx="261" cy="22" r="2" fill="${W(.7)}"/>${[[90,96],[122,100],[300,98],[332,102]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><path d="M0 26 V8 Q0 2 6 0 H22 Q28 2 28 8 V26Z" fill="${W(.6)}"/><path d="M-2 9 Q0 0 8 -2 H20 Q28 0 30 9Z" fill="${K(.26)}"/><rect x="5" y="12" width="5" height="7" rx="2.5" fill="${K(.16)}"/><rect x="18" y="12" width="5" height="7" rx="2.5" fill="${K(.16)}"/></g>`).join('')}<path d="M0 122 H400 V150 H0Z" fill="url(#gF)"/><path d="M0 122 H400" stroke="${W(.3)}"/>`+sparkles([[30,136],[180,140],[372,134]])},
 alola:{sky:sun(318,44,17)+`<path d="M110 118 Q200 74 300 118Z" fill="url(#gD)"/><path d="M110 118 Q200 74 300 118" fill="none" stroke="${W(.25)}"/>`+palm(184,74,1)+palm(222,84,.8)+birds(70,30,.9),
  move:waveRow(116,5,W(.18),.45)+waveRow(128,4,W(.16),.38)+waveRow(140,3,W(.14),.3),fg:'',sea:1}};
const REG={kanto:'rb gr bl y fr lg',johto:'g s c hg ss',hoenn:'r sa e or as',orre:'co xd',sinnoh:'d p pt',unova:'b w b2 w2',kalos:'x yy',alola:'su mo us um'};
const svg=(body,stretch)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 150" preserveAspectRatio="${stretch?'none':'xMidYMax slice'}">${DEFS}${body}</svg>`)}")`;
let css='';for(const [r,ids] of Object.entries(REG)){const d=R[r];css+=`${ids.split(' ').map(i=>`.game[data-g="${i}"] .scn`).join(',')},.gi-hero[data-reg="${r}"] .scn{--sky:${svg(d.sky)};--move:${svg(d.move,1)};--fg:${svg(d.fg)};--spd:${d.sea?'26s':'90s'}}`}

/* demos usam a paisagem do jogo base; jogos extras têm a sua */
const DREG={dor:'hoenn',dsm:'alola'};
const grass=(x,y,s=1)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 l3 -9 l2 9 l3 -12 l2 12 l3 -8 l1 8Z" fill="${K(.24)}"/>`;
const box=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="0" y="0" width="30" height="22" rx="4" fill="${W(.6)}"/><rect x="-2" y="-4" width="34" height="8" rx="3" fill="${W(.75)}"/><path d="M0 4 H30" stroke="${K(.12)}"/><circle cx="15" cy="13" r="4.5" fill="none" stroke="${K(.25)}" stroke-width="1.6"/><path d="M10.5 13 H19.5" stroke="${K(.25)}" stroke-width="1.6"/></g>`;
const orb=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r*2.4}" fill="url(#gS)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${W(.7)}"/><circle cx="${x-r*.3}" cy="${y-r*.3}" r="${r*.35}" fill="#fff"/>`;
const XR={
 /* Fiore: floresta e o laço do Capture Styler */
 xrg1:{sky:sun(332,36,12)+ridge([[0,96],[70,78],[130,90],[200,68],[270,88],[340,74],[400,86]],W(.1)),
  move:cloud(90,36,.8)+cloud(260,24,.6,.4),
  fg:smooth(114,18,0,'url(#gH)',.35)+tree(132,104,1)+tree(158,109,.78)+tree(342,106,.95)+tree(370,111,.72)+`<g fill="none" stroke="${W(.8)}" stroke-width="1.8" stroke-linecap="round"><path d="M222 99 C220 80 278 78 280 94 C282 110 228 114 226 98 C224 84 270 83 272 95 C273 104 240 106 238 98"/></g>`+sparkles([[284,88],[220,106],[252,78],[262,108]])+smooth(134,10,-40,'url(#gF)',.3)},
 /* Almia: noite e o castelo de Almia */
 xrg2:{sky:moon(68,34,10)+stars([[30,18,1],[120,14,.8],[160,36,.7],[300,12,1],[360,30,.8],[390,10,.7]])+ridge([[0,108],[80,92],[150,102],[260,90],[330,100],[400,94]],W(.08)),
  move:cloud(140,40,.7,.3)+cloud(320,28,.55,.26),
  fg:`<g fill="url(#gD)"><path d="M140 120 Q205 90 280 120Z"/><rect x="182" y="64" width="46" height="44"/><rect x="172" y="50" width="14" height="58"/><rect x="224" y="50" width="14" height="58"/><path d="M169 50 L179 32 L189 50Z M221 50 L231 32 L241 50Z"/><rect x="198" y="44" width="14" height="22"/><path d="M195 44 L205 24 L215 44Z"/><path d="M186 64 h5 v-5 h5 v5 h5 v-5 h5 v5 h5 v-5 h5 v5 h5 v-5 h5 v5 h2Z"/></g><g fill="${W(.6)}">${[[177,60],[229,60],[177,76],[229,76],[203,52],[190,76],[212,76]].map(([x,y])=>`<rect x="${x}" y="${y}" width="4" height="6" rx="2"/>`).join('')}</g><path d="M199 108 v-12 a6 6 0 0 1 12 0 v12Z" fill="${K(.3)}"/>`+pine(110,88,.8)+pine(300,90,.85)+pine(326,96,.7)+smooth(128,8,20,'url(#gF)',.3)},
 /* Oblivia: ilhas, ruínas e um Sinal desenhado no céu */
 xrg3:{sky:sun(318,40,13)+`<circle cx="214" cy="80" r="30" fill="url(#gS)"/><g fill="none" stroke="${W(.75)}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="214" cy="80" r="11"/><path d="M208 86 L214 73 L220 86 M209.5 82 H218.5"/></g>`+`<path d="M40 118 Q90 84 140 118Z" fill="url(#gD)"/>`+palm(90,72,.8)+`<path d="M200 118 Q250 92 310 118Z" fill="url(#gD)"/><g fill="${K(.26)}"><rect x="232" y="92" width="6" height="18"/><rect x="248" y="88" width="6" height="22"/><rect x="264" y="94" width="6" height="16"/><rect x="229" y="86" width="28" height="4" rx="1"/></g>`,
  move:waveRow(116,5,W(.16),.4)+waveRow(128,4,W(.14),.35)+waveRow(140,3,W(.14),.3),fg:'',sea:1},
 /* Pokétopia: o estádio com holofotes */
 xpbr:{sky:`<g fill="${W(.13)}"><path d="M100 150 L40 0 H74Z"/><path d="M300 150 L350 0 H320Z"/><path d="M200 150 L184 0 H218Z"/></g>`+stars([[20,20,1],[140,16,.8],[260,22,.8],[384,14,1]]),
  move:cloud(80,30,.5,.26)+cloud(280,22,.45,.22)+sparkles([[40,60],[150,48],[240,64],[350,52]]),
  fg:`<path d="M60 120 Q60 72 200 66 Q340 72 340 120Z" fill="url(#gD)"/><path d="M60 120 Q60 72 200 66 Q340 72 340 120" fill="none" stroke="${W(.4)}" stroke-width="1.4"/><g fill="${W(.3)}">${Array.from({length:11},(_,i)=>80+i*22).map(x=>`<path d="M${x} 120 v-14 a6 6 0 0 1 12 0 v14Z"/>`).join('')}</g><g stroke="${K(.3)}" stroke-width="1.4">${[110,200,290].map(x=>`<path d="M${x} ${x===200?66:72} v-18"/>`).join('')}</g><g fill="${W(.7)}">${[110,200,290].map(x=>`<path d="M${x+.7} ${x===200?48:54} l12 4 l-12 4Z"/>`).join('')}</g><path d="M30 120 H370 L330 142 H70Z" fill="${K(.2)}"/><path d="M30 120 H370" stroke="${W(.35)}"/>`},
 /* o rancho: celeiro, silo e cerca */
 xranch:{sky:sun(70,38,12)+ridge([[0,98],[90,82],[160,92],[240,74],[320,90],[400,80]],W(.1)),
  move:cloud(150,34,.8)+cloud(320,22,.6,.4),
  fg:smooth(112,16,20,'url(#gH)',.35)+`<g transform="translate(222 64)"><path d="M0 18 L22 0 L44 18 V48 H0Z" fill="${K(.28)}"/><path d="M0 18 L22 0 L44 18" fill="none" stroke="${W(.45)}" stroke-width="2"/><rect x="14" y="28" width="16" height="20" fill="${W(.5)}"/><path d="M14 28 L30 48 M30 28 L14 48" stroke="${K(.25)}" stroke-width="1.5"/><rect x="17" y="10" width="10" height="8" fill="${W(.5)}"/></g><g transform="translate(272 58)"><rect x="0" y="12" width="18" height="42" fill="${W(.55)}"/><path d="M0 12 Q9 -2 18 12Z" fill="${K(.28)}"/><path d="M0 26 H18 M0 40 H18" stroke="${K(.14)}"/></g><g stroke="${W(.6)}" stroke-width="2"><path d="M0 116 H400 M0 124 H400"/>${Array.from({length:23},(_,i)=>i*18).map(x=>`<path d="M${x} 112 V130"/>`).join('')}</g>`+tree(190,104,.85)+tree(340,104,.9)+smooth(136,8,-30,'url(#gF)',.3)},
 /* Pokéwalker: a rota a pé, com placa e mato alto */
 xwalk:{sky:sun(330,36,12)+birds(70,28,.9)+ridge([[0,96],[80,80],[150,92],[230,72],[310,88],[400,80]],W(.1)),
  move:cloud(110,34,.75)+cloud(280,22,.6,.4),
  fg:smooth(110,14,10,'url(#gH)',.35)+`<path d="M130 150 C150 130 124 118 186 106 C222 98 236 94 232 88 L242 88 C248 96 238 104 206 112 C166 122 192 132 196 150Z" fill="${W(.38)}"/><g fill="${K(.18)}">${[[168,140],[178,132],[170,124],[184,118],[198,112],[212,106],[224,100]].map(([x,y],i)=>`<ellipse cx="${x+(i%2?4:0)}" cy="${y}" rx="${2.4-i*.18}" ry="${3.2-i*.25}"/>`).join('')}</g><g transform="translate(112 84)"><rect x="-1.6" y="0" width="3.2" height="26" fill="${K(.3)}"/><rect x="-14" y="-12" width="28" height="15" rx="2" fill="${W(.65)}"/><circle cx="0" cy="-4.5" r="4" fill="none" stroke="${K(.3)}" stroke-width="1.5"/><path d="M-4 -4.5 H4" stroke="${K(.3)}" stroke-width="1.5"/></g>`+grass(60,124)+grass(80,130,.8)+grass(250,122)+grass(270,128,.9)+grass(300,124,.8)+tree(370,104,.9)},
 /* Interdream Zone: radar e Dream Orbs subindo */
 xradar:{sky:`<g fill="none" stroke="${W(.2)}" stroke-width="1.2">${[40,80,120,160].map(r=>`<circle cx="200" cy="150" r="${r}"/>`).join('')}<path d="M200 150 V0 M40 150 H360"/></g><path d="M200 150 L70 40 A170 170 0 0 1 130 0Z" fill="${W(.12)}"/>`+stars([[30,20,1],[340,26,.9],[380,60,.7],[60,70,.7]]),
  move:orb(50,60,4)+orb(140,34,3)+orb(230,74,5)+orb(320,40,3.5)+cloud(110,96,.6,.25)+cloud(300,100,.55,.22),
  fg:cloud(60,132,1.4,.45)+cloud(200,138,1.6,.5)+cloud(350,132,1.4,.45)+smooth(138,6,0,`${W(.25)}`,.4)},
 /* Bank: as caixas guardadas nas nuvens */
 xbank:{sky:sun(70,36,11)+`<g fill="none" stroke="${W(.6)}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M340 54 v-20 m-8 8 l8 -8 l8 8"/></g>`+box(327,58,.85),
  move:cloud(130,30,.75)+cloud(330,20,.55,.4),
  fg:box(226,100,.85)+box(256,100,.85)+box(286,100,.85)+box(241,78,.85)+box(271,78,.85)+cloud(90,128,1.5,.55)+cloud(200,134,1.8,.6)+cloud(330,128,1.5,.55)}};
for(const [id,d] of Object.entries(XR))css+=`.game[data-demo="${id}"] .scn,.gi-hero[data-reg="${id}"] .scn{--sky:${svg(d.sky)};--move:${svg(d.move,1)};--fg:${svg(d.fg)};--spd:${d.sea?'26s':'90s'}}`;
for(const [id,r] of Object.entries(DREG)){const d=R[r];css+=`.game[data-demo="${id}"] .scn{--sky:${svg(d.sky)};--move:${svg(d.move,1)};--fg:${svg(d.fg)};--spd:${d.sea?'26s':'90s'}}`}
const st=document.createElement('style');st.textContent=css;document.head.append(st);
window.regionOf=id=>Object.keys(REG).find(r=>REG[r].split(' ').includes(id));

/* cor de cada tipo, para o fundo dos cartões de lendários */
const TC={normal:'#A8A77A',fire:'#EE8130',water:'#6390F0',electric:'#F7D02C',grass:'#7AC74C',ice:'#96D9D6',fighting:'#C22E28',poison:'#A33EA1',ground:'#E2BF65',flying:'#A98FF3',psychic:'#F95587',bug:'#A6B91A',rock:'#B6A136',ghost:'#735797',dragon:'#6F35FC',dark:'#705746',steel:'#B7B7CE',fairy:'#D685AD'};
const tint=root=>{const T=customTypeIndex;if(!T||!Object.keys(T).length)return;
 root.querySelectorAll('.leg[data-l]:not([data-ty]),.gi-leg[data-gi-l]:not([data-ty])').forEach(el=>{const k=el.dataset.l||el.dataset.giL,ty=T[k]||T[String(parseInt(k))]||[];if(!ty.length)return;
  el.dataset.ty=ty.join(' ');el.style.setProperty('--t1',TC[ty[0]]);el.style.setProperty('--t2',TC[ty[1]||ty[0]]);
  const tag=document.createElement('span');tag.className='tytags';tag.innerHTML=ty.map(t=>`<i class="${['electric','ice','ground','steel','normal','bug','rock','grass'].includes(t)?'lt':''}" style="background:${TC[t]}">${esc(PICKER_TYPE_LABELS[t]||t)}</i>`).join('');el.append(tag)})};
const go=()=>loadPokemonTypeIndex().then(()=>tint(mbody)).catch(()=>{});
new MutationObserver(()=>{if(mbody.querySelector('.leg[data-l]:not([data-ty]),.gi-leg:not([data-ty])'))go()}).observe(mbody,{childList:true,subtree:true});
}

/* =====================================================================
   10) MINHAS BOXES: ações em vários Pokémon selecionados
   ===================================================================== */
{
const selBtn=document.getElementById('custom-select');if(selBtn)selBtn.textContent='Selecionar';
const orig=window.renderCustomBar;
const picked=()=>{if(!customSel)return [];const B=customBoxesState.boxes,out=[];for(const k of customSel.mons){const i=k.lastIndexOf(':'),box=B.find(x=>x.id===k.slice(0,i)),j=+k.slice(i+1);if(box&&box.slots[j])out.push({box,j,key:k,m:box.slots[j]})}return out};
window.renderCustomBar=function(){orig();const bar=document.getElementById('custom-bar');if(!customSel||!bar)return;
 const P=picked(),n=P.length,B=customBoxesState.boxes;const p=bar.querySelector('p');if(p)p.innerHTML='<b>Modo seleção:</b> toque nos Pokémon para marcar vários e escolha o que fazer com eles. Marque a caixinha de uma box para excluir a box inteira.';
 const sh=P.filter(x=>x.m.sh).length,cap=P.filter(x=>x.m.c!==0).length;
 bar.insertAdjacentHTML('beforeend',`<div class="cbx"><div class="cbx-hd"><b>${n?`${n} ${n===1?'Pokémon selecionado':'Pokémon selecionados'}`:'Nenhum Pokémon selecionado'}</b>${n?`<small>${sh} shiny · ${cap} capturado${cap===1?'':'s'} · ${n-cap} meta</small>`:''}<span class="cbx-sp"></span><button type="button" data-cbx="all">Selecionar todos${customSel.boxes.size?' das boxes marcadas':''}</button>${n?'<button type="button" data-cbx="none">Limpar seleção</button>':''}</div>
 <div class="cbx-row"${n?'':' aria-disabled="true"'}>
  <div class="cbx-g"><span>Shiny</span><button type="button" data-cbx="sh1"${n?'':' disabled'}>Shiny</button><button type="button" data-cbx="sh0"${n?'':' disabled'}>Normal</button></div>
  <div class="cbx-g"><span>Situação</span><button type="button" data-cbx="c1"${n?'':' disabled'}>✔ Capturado</button><button type="button" data-cbx="c0"${n?'':' disabled'}>Meta (silhueta)</button></div>
  <div class="cbx-g cbx-mv"><span>Mover para</span><select data-cbx-to aria-label="Box de destino"${n?'':' disabled'}>${B.map(b=>`<option value="${esc(b.id)}">${esc(b.name)} (${b.slots.filter(x=>!x).length} livres)</option>`).join('')}<option value="__new">+ Box nova</option></select><button type="button" data-cbx="mv"${n?'':' disabled'}>Mover</button></div>
 </div></div>`)};
const msg=t=>{const m=document.getElementById('custom-msg');if(m)m.textContent=t;if(window.toast)toast(t)};
document.getElementById('custom-bar').addEventListener('click',e=>{const b=e.target.closest('[data-cbx]');if(!b||!customSel)return;e.stopPropagation();const a=b.dataset.cbx,B=customBoxesState.boxes,P=picked();
 if(a==='all'){const src=customSel.boxes.size?B.filter(x=>customSel.boxes.has(x.id)):B;src.forEach(box=>box.slots.forEach((s,j)=>{if(s)customSel.mons.add(box.id+':'+j)}));renderCustomBoxes();return}
 if(a==='none'){customSel.mons.clear();renderCustomBoxes();return}
 if(!P.length)return;
 if(a==='sh1'||a==='sh0'){P.forEach(x=>x.m.sh=a==='sh1'?1:0);saveCustomBoxes();renderCustomBoxes();msg(`${P.length} Pokémon ${a==='sh1'?'agora shiny':'agora normais'}.`);return}
 if(a==='c1'||a==='c0'){P.forEach(x=>x.m.c=a==='c1'?1:0);saveCustomBoxes();renderCustomBoxes();msg(`${P.length} Pokémon marcados como ${a==='c1'?'capturados':'meta'}.`);return}
 if(a==='mv'){const to=document.querySelector('[data-cbx-to]').value;let dest=B.find(x=>x.id===to);
  if(to==='__new'){const id=globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`;dest={id,name:`Box ${B.length+1}`,slots:Array(30).fill(null)};B.push(dest)}
  if(!dest)return;const moving=P.filter(x=>x.box!==dest);let free=dest.slots.map((s,i)=>s?null:i).filter(i=>i!==null),moved=0;const left=[];
  const f=window.flipBoxes&&flipBoxes();
  for(const x of moving){if(!free.length){left.push(x);continue}const i=free.shift();dest.slots[i]=x.m;x.box.slots[x.j]=null;moved++}
  /* o que não coube vai para boxes novas logo depois da escolhida */
  while(left.length){const id=globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`;const nb={id,name:`${dest.name} (cont.)`,slots:Array(30).fill(null)};B.splice(B.indexOf(dest)+1,0,nb);left.splice(0,30).forEach((x,i)=>{nb.slots[i]=x.m;x.box.slots[x.j]=null;moved++});dest=nb}
  customSel.mons.clear();saveCustomBoxes();renderCustomBoxes();f&&f();msg(`${moved} Pokémon movidos ✓`);
  const el=document.querySelector(`[data-custom-box="${CSS.escape(to==='__new'?B[B.length-1].id:to)}"]`);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.remove('born');void el.offsetWidth;el.classList.add('born')}}},true);
}

/* ===== desempenho: pausa animações de fundo fora da tela e durante a rolagem ===== */
(()=>{
 const root=document.documentElement;let st=0;
 addEventListener('scroll',()=>{if(!root.classList.contains('scrolling'))root.classList.add('scrolling');clearTimeout(st);st=setTimeout(()=>root.classList.remove('scrolling'),160)},{passive:true});
 if(!('IntersectionObserver' in window))return;
 const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('scn-off',!e.isIntersecting)),{rootMargin:'120px'});
 const seen=new WeakSet();
 const scan=()=>document.querySelectorAll('.scn').forEach(n=>{if(!seen.has(n)){seen.add(n);io.observe(n)}});
 scan();
 let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;scan()})}).observe(document.body,{childList:true,subtree:true});
})();

/* ===== ícones das abas + recolher a lateral (layout minimalista) ===== */
(()=>{
 const S=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
 const IC={
  'inicio':S('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>'),
  'eventos':S('<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8S10 3 7.5 4.5 9 8 12 8zm0 0s2-5 4.5-3.5S15 8 12 8z"/>'),
  'living-dex':S('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  'living-dex-shiny':S('<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/><path d="M19 3v3M17.5 4.5h3"/>'),
  'jogos':S('<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r="1"/><circle cx="18" cy="13.5" r="1"/>'),
  'ribbon-quest':S('<circle cx="12" cy="9" r="5"/><path d="M9 13.5L7 21l5-3 5 3-2-7.5"/>'),
  'minhas-boxes':S('<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>')};
 document.querySelectorAll('.tabs a[data-tab]').forEach(a=>{if(a.querySelector('.ti'))return;const t=a.textContent.trim();a.textContent='';a.title=t;
  a.insertAdjacentHTML('beforeend',`<span class="ti">${IC[a.dataset.tab]||''}</span>`);const l=document.createElement('span');l.className='tl';l.textContent=t;a.appendChild(l)});
 const SH=LANG==='en'?{'inicio':'Home','eventos':'Events','living-dex':'Dex','living-dex-shiny':'Shiny','jogos':'Games','ribbon-quest':'Ribbons','minhas-boxes':'Boxes'}:{'inicio':'Início','eventos':'Eventos','living-dex':'Dex','living-dex-shiny':'Shiny','jogos':'Jogos','ribbon-quest':'Fitas','minhas-boxes':'Boxes'};
 document.querySelectorAll('.tabs a[data-tab]').forEach(a=>{const s=SH[a.dataset.tab];if(s){a.dataset.short=s;const l=a.querySelector('.tl');if(l)l.dataset.short=s}});
 /* imagens sem alt: decorativas para leitores de tela */
 const fixAlt=r=>r.querySelectorAll&&r.querySelectorAll('img:not([alt])').forEach(i=>i.alt='');fixAlt(document);
 let fq=0;new MutationObserver(()=>{if(fq)return;fq=requestAnimationFrame(()=>{fq=0;fixAlt(document)})}).observe(document.body,{childList:true,subtree:true});
 const row=document.querySelector('.navrow');if(!row)return;
 const root=document.documentElement;root.classList.toggle('side-mini',typeof PREFS.sideMini==='boolean'?PREFS.sideMini:innerWidth<1000);
 const b=document.createElement('button');b.type='button';b.className='side-tog';
 const lbl=()=>{const m=root.classList.contains('side-mini');b.setAttribute('aria-label',m?'Expandir menu':'Recolher menu');b.title=m?'Expandir menu':'Recolher menu'};
 b.innerHTML=S('<path d="M15 6l-6 6 6 6"/>')+'<span>Recolher</span>';lbl();
 b.addEventListener('click',()=>{PREFS.sideMini=!root.classList.contains('side-mini');root.classList.toggle('side-mini',PREFS.sideMini);try{localStorage.setItem('prefs-v1',JSON.stringify(PREFS))}catch(e){}lbl()});
 row.appendChild(b);
})();

/* ===== layout completo: barra compacta fixa ao rolar ===== */
(()=>{
 const hdr=document.querySelector('header'),nav=document.querySelector('header .tabs');if(!hdr||!nav||!('IntersectionObserver' in window))return;
 const gear=document.querySelector('#settings-btn svg');
 const bar=document.createElement('div');bar.className='cbar';bar.setAttribute('aria-hidden','true');
 bar.innerHTML=`<div class="wrap"><a href="#inicio" class="cbar-brand" tabindex="-1"><i></i><span>Bank fecha em <b class="cbar-d"></b></span></a><nav class="cbar-tabs"></nav><span class="cbar-cd"></span><button type="button" class="cbar-set" tabindex="-1" aria-label="Configurações" title="Configurações">${gear?gear.outerHTML:'⚙'}</button></div>`;
 const tabs=bar.querySelector('.cbar-tabs');
 nav.querySelectorAll('a[data-tab]').forEach(a=>{const c=document.createElement('a');c.href=a.getAttribute('href');c.dataset.tab=a.dataset.tab;c.tabIndex=-1;c.textContent=(a.querySelector('.tl')||a).textContent.trim();tabs.appendChild(c)});
 document.body.appendChild(bar);
 bar.querySelector('.cbar-set').addEventListener('click',()=>document.getElementById('settings-btn').click());
 const root=document.documentElement;
 const sync=()=>{const on=nav.querySelector('a.on');tabs.querySelectorAll('a').forEach(a=>a.classList.toggle('on',!!on&&a.dataset.tab===on.dataset.tab));const c=tabs.querySelector('a.on');if(c&&root.classList.contains('cbar-on'))c.scrollIntoView({block:'nearest',inline:'nearest'})};
 const cd=()=>{const d=document.getElementById('cdd'),h=document.getElementById('cdh'),m=document.getElementById('cdm');if(!d)return;
  const t=`${d.textContent}d ${h.textContent}h ${m.textContent}min`;bar.querySelector('.cbar-cd').textContent=t;bar.querySelector('.cbar-d').textContent=`${d.textContent} ${LANG==='en'?'days':'dias'}`};
 new MutationObserver(cd).observe(document.getElementById('cd')||document.body,{subtree:true,characterData:true,childList:true});cd();
 new MutationObserver(sync).observe(nav,{subtree:true,attributes:true,attributeFilter:['class']});sync();
 const io=new IntersectionObserver(([e])=>{const show=!e.isIntersecting&&!root.classList.contains('lay-side');if(root.classList.contains('cbar-on')!==show)root.classList.toggle('cbar-on',show);bar.setAttribute('aria-hidden',show?'false':'true');
  bar.querySelectorAll('a,button').forEach(x=>x.tabIndex=show?0:-1);if(show){root.style.setProperty('--cbh',bar.offsetHeight+'px');sync()}},{threshold:0});
 io.observe(nav);
 new MutationObserver(()=>{if(root.classList.contains('lay-side')&&root.classList.contains('cbar-on'))root.classList.remove('cbar-on')}).observe(root,{attributes:true,attributeFilter:['class']});
})();
