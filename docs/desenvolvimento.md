# Para quem for mexer no código

Não tem etapa de build. É HTML, CSS e JavaScript puros.

## Rodar no computador

Com login (precisa do Node 20 ou mais novo):

```
node server/server.mjs
```

Depois abra http://localhost:3000. Sem banco configurado, os dados vão para um arquivo em `server/data/`.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `index.html` | o site |
| `extras.js`, `extras.css` | tamanho das boxes, arrastar, vários saves e fotos de uma vez, detalhes dos jogos, layout Minimalista |
| `saves-hub.js`, `saves-multi.js`, `saves-hub.css` | gerenciador de saves e vários saves por jogo |
| `painel.js`, `ajustes.css` | painel "O que falta", topo compacto, filtros e ajuda recolhíveis |
| `nuvem.js` | login e sincronização |
| `evinfo.js`, `event-info.json` | botão de informações dos eventos (bola, item, nível e golpes) |
| `items.js` | desenho dos itens e Pokébolas nas janelas de informações |
| `pwa.js`, `sw.js`, `manifest.webmanifest`, `icons/` | instalar como app, uso sem internet e prévia do link |
| `i18n.js` | tradução para inglês |
| `ld-*.json`, `rq-extra-*.json` | imagens de reserva dos Pokémon |
| `pokemon-types.json` | tipos (filtro e cor dos lendários) |
| `guia/` | prints usados na tela inicial |
| `server/` | login e armazenamento |

Ao mudar um arquivo `.js` ou `.css`, troque o número em `?v=` no `index.html` para os navegadores baixarem a versão nova.

## Publicar

O site roda na [Upbase](https://upbase.dev) com o `Dockerfile` da raiz e um banco Postgres do projeto. Cada push na `main` publica sozinho.

| Variável | Para quê |
|---|---|
| `DATABASE_URL` | conexão do Postgres (a Upbase preenche) |
| `GOOGLE_CLIENT_ID` | login com Google (opcional). O endereço do site precisa estar nas origens autorizadas no Google Cloud |
| `AUTH_SECRET` | opcional. Sem ela, o servidor cria uma chave e guarda no banco |

## Como a conta sincroniza

- Salva sozinho alguns segundos depois de cada mudança e confere de novo quando você volta para a aba.
- Se o aparelho e a conta mudaram ao mesmo tempo, o site pergunta qual manter.
- Limite de 60 MB de saves e fotos por conta.
- Ainda não tem recuperação de senha por e-mail.
