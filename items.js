/* ===== Desenho dos itens e das Pokébolas dentro das janelas de informações =====
   Imagens da PokéAPI, achadas pelo nome em inglês. Se não existir, fica só o texto. */
(()=>{
const OUTRO_NOME={'pretty-feather':'pretty-wing'};
const slug=n=>String(n||'').trim().normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/['’.]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const url=n=>{const s=slug(n);return s?`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${OUTRO_NOME[s]||s}.png`:''};
window.itemIcon=n=>url(n)?`<img class="itic" alt="" width="30" height="30" src="${url(n)}" onerror="this.remove()">`:'';

const body=document.getElementById('mbody');if(!body)return;
/* inventário: o desenho aparece dentro do campo e acompanha o que for digitado */
function field(input){if(input.dataset.itic)return;input.dataset.itic='1';
 const wrap=document.createElement('span');wrap.className='itwrap';input.before(wrap);wrap.append(input);
 const img=new Image(30,30);img.className='itic';img.alt='';wrap.prepend(img);
 const draw=()=>{const u=url(input.value);wrap.classList.remove('has');if(!u){img.removeAttribute('src');return}img.src=u};
 img.onload=()=>wrap.classList.add('has');img.onerror=()=>wrap.classList.remove('has');
 input.addEventListener('input',draw);draw()}
function decorate(){
 body.querySelectorAll('.inv input[data-f="item"],.inv input[data-f="ball"]').forEach(field);
 /* ficha do save: a Pokébola de cada Pokémon */
 body.querySelectorAll('.svtags>span:first-child:not([data-itic])').forEach(s=>{s.dataset.itic='1';const t=s.textContent.trim();if(/ Ball$/.test(t))s.insertAdjacentHTML('afterbegin',itemIcon(t))})}
new MutationObserver(decorate).observe(body,{childList:true,subtree:true});
})();
