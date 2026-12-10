# Pokémon HOME Tracker (Gen 3 → 3DS)

Site estático (HTML + arquivos JSON de imagens e tipos). Não precisa de build.

## Arquivos
- `index.html`: o site.
- `extras.js` e `extras.css`: as melhorias (tamanho das boxes, arrastar, vários saves e fotos de uma vez, detalhes dos jogos, presets, paisagens, layout Minimalista com menu lateral). **Precisam ir junto com o `index.html`.**
- `saves-hub.js`, `saves-multi.js` e `saves-hub.css`: o Gerenciador de saves (`#saves`) e os vários saves por jogo. **Também precisam ir junto.**
- `pwa.js`, `sw.js`, `manifest.webmanifest` e `icons/`: instalar como app, uso sem internet e imagem de prévia do link. **Também precisam ir junto.** Depois de saber o endereço final do site, troque `/icons/og.png` no `index.html` pelo endereço completo (`https://…/icons/og.png`).
- `ajustes.css` e `painel.js`: ajustes de estilo (topo compacto, filtros e ajuda recolhíveis) e o painel "O que falta" do Início. **Também precisam ir junto.**
- `i18n.js`: tradução para inglês. O site abre em inglês quando o navegador não está em português, e dá para trocar em Configurações → Idioma.
- `ld-normal.json`, `ld-shiny.json`, `rq-extra-normal.json`, `rq-extra-shiny.json`: imagens de reserva dos Pokémon (usadas quando o serviço de imagens não responde).
- `pokemon-types.json`: tipos dos Pokémon (filtro por tipo e cor dos lendários).
- `guia/`: prints usados na aba Início.
- `vercel.json`: cache na Vercel (o `index.html` sempre é conferido; JS/CSS ficam em cache longo porque têm `?v=` no endereço).

Ao mudar `extras.js`, `extras.css` ou `i18n.js`, troque o número em `?v=` no fim do `index.html` (por exemplo `?v=20261127`) para os navegadores baixarem a versão nova na hora.

## Publicar na Vercel
Não suba o `index-anterior.html.bak` (o `.gitignore` já ignora).

1. Suba esta pasta para um repositório no GitHub (ou use `vercel` na linha de comando dentro da pasta).
2. Na Vercel: **Add New → Project**, escolha o repositório.
3. Framework Preset: **Other**. Build Command: vazio. Output Directory: `.` (raiz).
4. Deploy.

Pela CLI: `npm i -g vercel` e depois `vercel --prod` dentro desta pasta.

## Testar no PC sem internet
Abra um servidor local na pasta (o navegador bloqueia o carregamento dos JSON se abrir o index.html direto com duplo clique):
`python -m http.server 8000` e acesse http://localhost:8000

## Progresso
O progresso fica salvo no navegador (localStorage e IndexedDB, para fotos e saves) e é separado por endereço do site.
Use **Salvar Progresso (JSON)** para baixar um backup de todas as abas e **Abrir Progresso (JSON)** para restaurá-lo em outro navegador ou aparelho.

Ao escolher um Pokémon no time dos jogos, na Ribbon Quest ou nas boxes personalizadas, use os filtros por tipo, Mega e gênero para encontrar mais rápido. Na Ribbon Quest, o seletor mostra todos os jogos de origem; as fitas são limitadas pelo caminho possível de transferência. Pokémon do Virtual Console passam para Sun/Moon ou Ultra Sun/Ultra Moon, então fitas exclusivas de jogos anteriores não aparecem. Os jogos indicados em cada fita refletem apenas os alcançáveis nessa rota, mesmo quando a fita também existiu em gerações anteriores. Use o botão **+** no fim das boxes para adicionar Pokémon; novas boxes aparecem automaticamente a cada 30 espaços. Fitas de distribuição de evento e marcas não fazem parte da lista.

## Conta (login opcional)

O site funciona sem conta. Com o servidor da pasta `server/` ele ganha o botão **Entrar**, que guarda progresso, saves e fotos na conta para abrir no celular e no PC. Hospedado só como arquivos (Vercel), o botão não aparece e o resto funciona igual.

Arquivos: `nuvem.js` (tela de conta e sincronização), `server/`, `Dockerfile` e `.dockerignore`.

### Publicar com login na Upbase (como o Rotino)

1. Coloque esta pasta num repositório do GitHub.
2. Crie um projeto na Upbase e ligue o repositório.
3. Crie um banco **Postgres** no projeto (a Upbase grava `DATABASE_URL` sozinha).
4. O servidor cria sozinho a chave que assina os logins e guarda no banco (ou use a variável `AUTH_SECRET`, se preferir).
5. Publique.

Login com Google é opcional: crie um Client ID para o endereço do site e grave em `GOOGLE_CLIENT_ID`.

### Testar o login no PC

```powershell
$env:AUTH_SECRET = "troque-por-um-texto-com-pelo-menos-32-caracteres"; node server/server.mjs
```

Depois abra http://localhost:3000.

### Como sincroniza

- Salva sozinho alguns segundos depois de cada mudança, e confere de novo quando você volta para a aba.
- Se o aparelho e a conta tiverem mudado ao mesmo tempo, o site pergunta qual manter.
- Limite de 60 MB de saves e fotos por conta. Ainda não há recuperação de senha por e-mail.
