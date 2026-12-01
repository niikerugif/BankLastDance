# Pokémon HOME Tracker (Gen 3 → 3DS)

Site estático (HTML + arquivos JSON de imagens e tipos). Não precisa de build.

## Arquivos
- `index.html`: o site.
- `extras.js` e `extras.css`: as melhorias (tamanho das boxes, arrastar, vários saves e fotos de uma vez, detalhes dos jogos, presets, paisagens, layout Minimalista com menu lateral). **Precisam ir junto com o `index.html`.**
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
