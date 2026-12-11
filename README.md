# Tudo que fazer antes do Bank fechar

*Em inglês: Bank Last Dance*

Aplicativo para gerenciar saves de Pokémon e organizar o que precisa ir para o HOME antes de o Pokémon Bank fechar, em 26/02/2027.

**[Abrir o app](https://banklastdance.upbase.page)**

<p align="center">
  <a href="https://banklastdance.upbase.page"><img src="docs/inicio.jpg" alt="Tela inicial do aplicativo" width="900"></a>
</p>

## Sobre

O Pokémon Bank é o único caminho dos jogos antigos para o Pokémon HOME, e ele vai ser desligado. O app reúne num lugar só os saves dos seus jogos, o progresso de cada um e o que ainda falta transferir.

Funciona no navegador, pode ser instalado no celular ou no computador e não exige conta.

## Gerenciador de saves

- Envie um ou vários arquivos de uma vez. O app identifica de qual jogo é cada um.
- Guarde mais de um save por jogo e alterne entre eles.
- Veja o idioma do save, as horas jogadas, os shinies e os jogos que ainda faltam.
- Baixe qualquer save de volta, ou todos num `.zip`.

<p align="center">
  <img src="docs/gerenciador.jpg" alt="Gerenciador de saves" width="900">
</p>

## Leitura do save

Ao abrir um save, o app mostra treinador, insígnias, Pokédex, time com IVs e as boxes do PC. Com um clique, ele marca essas informações no seu progresso.

<p align="center">
  <img src="docs/save.jpg" alt="Ficha de um save de Emerald" width="900">
</p>

## Diário por jogo

Do Red ao Ultra Moon: objetivos, quantas vezes zerou, lendários, time e fotos.

<p align="center">
  <img src="docs/jogos.jpg" alt="Cards dos jogos com objetivos e times" width="900">
</p>

## Eventos

- Eventos da Gen 3 à 7, separados entre os que ainda dão hoje e os que só pelo PKHeX.
- Indicação de shiny em cada Pokémon: pode vir, sempre vem ou nunca vem.
- Botão de informações com Pokébola, item, nível e golpes.

<p align="center">
  <img src="docs/eventos.jpg" alt="Cards de eventos com indicação de shiny" width="900">
</p>

<p align="center">
  <img src="docs/evento-info.jpg" alt="Informações do Darkrai de evento: Pokébola, item, nível e golpes" width="900">
</p>

## Living Dex e planejamento

Boxes organizadas como no HOME, com versão shiny. Um painel mostra o que está pendente e o ritmo necessário para terminar antes do prazo.

<p align="center">
  <img src="docs/living-dex.jpg" alt="Living Dex organizada em boxes" width="900">
</p>

<p align="center">
  <img src="docs/o-que-falta.jpg" alt="Painel com o que falta" width="900">
</p>

## Aparência

O app tem dois layouts, e você troca quando quiser nas configurações.

| Completo | Minimalista |
|:---:|:---:|
| Menu no topo, cabeçalho colorido e contagem regressiva em destaque | Menu na lateral, visual limpo e sem animações de fundo |
| <img src="docs/estilo-completo.jpg" alt="Layout Completo" width="440"> | <img src="docs/estilo-minimalista.jpg" alt="Layout Minimalista" width="440"> |

Os Pokémon também podem aparecer de dois jeitos:

| Sprites 3D | Sprites 2D |
|:---:|:---:|
| Os modelos do Pokémon HOME | A pixel art dos jogos clássicos |
| <img src="docs/sprites-3d.jpg" alt="Living Dex com sprites 3D" width="440"> | <img src="docs/sprites-2d.jpg" alt="Living Dex com sprites 2D" width="440"> |

Há também tema claro e escuro, em português ou inglês.

## No celular

Instale como aplicativo e use sem internet.

<table align="center">
  <tr>
    <td><img src="docs/celular-inicio.jpg" alt="Início no celular" width="260"></td>
    <td><img src="docs/celular-saves.jpg" alt="Gerenciador de saves no celular" width="260"></td>
    <td><img src="docs/celular-jogos.jpg" alt="Diário de jogos no celular" width="260"></td>
  </tr>
</table>

## Conta e privacidade

Sem conta, seus saves ficam só no seu aparelho. Com conta (e-mail ou Google), eles são sincronizados entre celular e computador. O backup em arquivo funciona nos dois casos.

## Tecnologia

HTML, CSS e JavaScript, sem framework. Servidor em Node, banco Postgres, hospedado na [Upbase](https://upbase.dev). Como rodar e o que cada arquivo faz: [docs/desenvolvimento.md](docs/desenvolvimento.md).

## Créditos

Eventos: [Serebii](https://www.serebii.net/events/). Dados de shiny, itens e golpes: [PKHeX](https://github.com/kwsch/PKHeX). Imagens: [PokéAPI](https://pokeapi.co).

*Projeto de fã, sem ligação com a Nintendo, a Game Freak ou a The Pokémon Company. Os prints usam dados de exemplo.*
