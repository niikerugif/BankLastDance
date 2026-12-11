/* Faz o site abrir sem internet.
   - Página: tenta a internet primeiro (para pegar atualizações) e usa a cópia guardada se não der.
   - Arquivos com ?v=: guardados na primeira vez; mudou o número, baixa de novo.
   - Imagens dos Pokémon: guardadas conforme aparecem na tela. */
const SHELL='shell-v1',IMG='img-v1',IMG_MAX=2000;
const EXTRA=['manifest.webmanifest','pokemon-types.json','event-info.json?v=20261211b','icons/icon-192.png','icons/icon-512.png',
 'guia/04-prints-jogos.png','guia/04-prints-jogos-escuro.png','guia/05-eventos.png','guia/05-eventos-escuro.png'];
const OFFLINE_IMAGES=['ld-normal.json','ld-shiny.json','rq-extra-normal.json','rq-extra-shiny.json'];
const HOSTS=['wsrv.nl','raw.githubusercontent.com','cdnjs.cloudflare.com','cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'];

self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(SHELL);
 const page=await fetch('./',{cache:'reload'});if(!page.ok)throw new Error('página indisponível');
 const html=await page.clone().text();await c.put('./',page);
 /* os scripts e estilos são os que a própria página pede */
 const assets=[...html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css)\?v=[\w-]+)"/g)].map(m=>m[1]);
 await c.addAll(assets);
 await Promise.allSettled(EXTRA.map(u=>c.add(u)));
 await self.skipWaiting()})()));

self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k!==SHELL&&k!==IMG)await caches.delete(k);
 await self.clients.claim()})()));

/* pedido pela página quando o app está instalado: imagens de reserva (cerca de 11 MB) */
self.addEventListener('message',e=>{if(e.data!=='offline-images')return;
 e.waitUntil((async()=>{const c=await caches.open(SHELL);for(const u of OFFLINE_IMAGES)if(!await c.match(u))await c.add(u).catch(()=>{})})())});

async function page(req){const c=await caches.open(SHELL);
 const root=new URL(req.url).pathname===new URL(self.registration.scope).pathname;
 try{const r=await fetch(req);if(r.ok&&root)await c.put('./',r.clone());return r}
 catch(err){const hit=await c.match('./');if(hit)return hit;throw err}}

async function versioned(req){const c=await caches.open(SHELL),hit=await c.match(req);if(hit)return hit;
 const r=await fetch(req);
 if(r.ok){const path=new URL(req.url).pathname;
  for(const old of await c.keys())if(new URL(old.url).pathname===path)await c.delete(old);
  await c.put(req,r.clone())}
 return r}

async function refresh(e){const c=await caches.open(SHELL),hit=await c.match(e.request);
 const net=fetch(e.request).then(async r=>{if(r.ok)await c.put(e.request,r.clone());return r});
 if(hit){e.waitUntil(net.catch(()=>{}));return hit}
 return net}

let puts=0;
async function remote(req){const c=await caches.open(IMG),hit=await c.match(req.url);if(hit)return hit;
 let r;
 /* com CORS a resposta ocupa só o tamanho real no armazenamento do navegador */
 try{r=await fetch(req.url,{mode:'cors',credentials:'omit'})}catch(err){return fetch(req)}
 if(r.ok){try{await c.put(req.url,r.clone());if(++puts%100===0){const keys=await c.keys();for(const k of keys.slice(0,Math.max(0,keys.length-IMG_MAX)))await c.delete(k)}}catch(err){}}
 return r}

self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
 /* a conta nunca vem da cópia guardada */
 if(u.pathname.includes('/api/'))return;
 if(u.origin===location.origin){
  if(req.mode==='navigate')e.respondWith(page(req));
  else if(u.searchParams.has('v'))e.respondWith(versioned(req));
  else e.respondWith(refresh(e))}
 else if(HOSTS.includes(u.hostname))e.respondWith(remote(req))});
