<p align="center">
  <a href="https://banklastdance.upbase.page"><img src="docs/inicio.jpg" alt="Tela inicial do Tudo que fazer antes do Bank fechar" width="900"></a>
</p>

<h1 align="center">Tudo que fazer antes do Bank fechar</h1>

<p align="center">
  Em inglês ele atende por <b>Bank Last Dance</b>.
</p>

<p align="center">
  <a href="https://banklastdance.upbase.page"><b>Abrir o site</b></a>
</p>

## Por que isso existe

No dia **26 de fevereiro de 2027** o Pokémon Bank e o Poké Transporter param de funcionar. Eles são a única ponte entre os jogos antigos e o Pokémon HOME. Quem não atravessar até lá, não atravessa mais.

E aí bate aquela dúvida: o que eu ainda tenho guardado naqueles cartuchos? Qual evento ainda dá para pegar? O que falta na minha Living Dex? Eu queria responder tudo isso num lugar só, sem montar planilha e sem deixar vinte abas abertas. Então fiz o site.

Ele é de graça, não tem anúncio e funciona sem criar conta.

## Seus saves num lugar só

Você joga o arquivo de save lá dentro (pode ser vários de uma vez) e o site descobre de qual jogo é cada um.

<p align="center">
  <img src="docs/gerenciador.jpg" alt="Gerenciador de saves com quatro jogos guardados" width="900">
</p>

Dá para ver quantas horas você já jogou somando tudo, quantos shinies estão perdidos por aí e quais jogos ainda estão sem save. Se bater a vontade de guardar uma cópia, um clique baixa todos num `.zip`.

Abrindo um save, aparece o treinador, as insígnias, o time com os IVs e as boxes do PC:

<p align="center">
  <img src="docs/save.jpg" alt="Ficha de um save de Emerald com treinador, insígnias e time" width="900">
</p>

E se você tem mais de um save do mesmo jogo (quem nunca recomeçou?), dá para guardar todos e trocar entre eles pelas setinhas. Cada um fica com o seu próprio time e os seus objetivos.

## Um diário para cada jogo

Do Red do Game Boy até o Ultra Moon. Marque o que já zerou, quantas vezes, quais lendários pegou e monte o time. Dá até para guardar a foto do Hall da Fama e do diploma da Pokédex.

<p align="center">
  <img src="docs/jogos.jpg" alt="Cards dos jogos com objetivos e times" width="900">
</p>

## Eventos, e se dá para vir shiny

Todos os eventos da Gen 3 à 7 que ainda conseguem chegar ao HOME, separados entre os que **ainda dá para pegar hoje** e os que só pelo PKHeX.

Cada Pokémon avisa se podia vir shiny, se vinha sempre shiny ou se nunca. Chega de ficar resetando atrás de um shiny que não existe.

<p align="center">
  <img src="docs/eventos.jpg" alt="Cards de eventos com selos de shiny" width="900">
</p>

## Living Dex

As boxes organizadas como no HOME, com formas e diferenças de gênero. Tocou, marcou. Tem a versão shiny também, para os mais corajosos.

<p align="center">
  <img src="docs/living-dex.jpg" alt="Living Dex organizada em boxes" width="900">
</p>

## Quanto ainda falta

A tela inicial junta tudo o que está pendente e calcula quantos Pokémon por semana você precisaria pegar para terminar antes do prazo. É útil e um pouquinho assustador.

<p align="center">
  <img src="docs/o-que-falta.jpg" alt="Painel mostrando o que falta" width="900">
</p>

## No celular também

Dá para instalar como app, e ele abre mesmo sem internet. Se você entrar com e-mail ou com o Google, o que marcou no computador aparece no celular.

<table align="center">
  <tr>
    <td><img src="docs/celular-inicio.jpg" alt="Início no celular" width="260"></td>
    <td><img src="docs/celular-saves.jpg" alt="Gerenciador de saves no celular" width="260"></td>
    <td><img src="docs/celular-jogos.jpg" alt="Diário de jogos no celular" width="260"></td>
  </tr>
</table>

## E tem mais

- **Ribbon Quest**, que mostra só as fitas que aquele Pokémon ainda consegue ganhar até chegar ao HOME.
- **Dream World**, com o que existia em cada área, as habilidades ocultas e os golpes especiais.
- **Minhas Boxes**, para montar do seu jeito, com listas prontas como o time inteiro do Ash.
- Português e inglês, tema claro e escuro.
- Backup em arquivo, para quem prefere não criar conta.

## E os meus saves, vão para onde?

Sem conta, para lugar nenhum: o arquivo é lido no seu próprio navegador e fica lá. Se você criar uma conta, ele é guardado nela para você abrir em outro aparelho.

## Por baixo do capô

HTML, CSS e JavaScript puros, sem framework. Um servidor pequeno em Node cuida do login, o Postgres guarda os dados e tudo fica hospedado na [Upbase](https://upbase.dev).

Se quiser rodar aí ou entender os arquivos, está tudo em [docs/desenvolvimento.md](docs/desenvolvimento.md).

## Créditos

As informações dos eventos vêm do [Serebii](https://www.serebii.net/events/), os dados de shiny foram conferidos com o [PKHeX](https://github.com/kwsch/PKHeX) e as imagens são da [PokéAPI](https://pokeapi.co).

Faltou algum evento ou achou algo errado? Tem um botão de sugestão no rodapé do site.

---

<sub>Projeto de fã, sem ligação com a Nintendo, a Game Freak ou a The Pokémon Company. Os prints usam saves e dados de exemplo.</sub>
