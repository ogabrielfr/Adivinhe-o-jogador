# Estado do projeto

Documento de passagem. O que está pronto, o que foi decidido e por quê, e o que
falta. Leia junto com o `README.md`, que cobre a arquitetura.

**Repositório:** `ogabrielfr/Adivinhe-o-jogador`, branch `main`
**No ar:** https://ogabrielfr.github.io/Adivinhe-o-jogador/ (GitHub Pages, deploy a cada push na `main`)

---

## O jogo

"Acerte o jogador pela carreira". Os escudos dos clubes por onde um jogador
passou aparecem em ordem cronológica, e o usuário tem 3 chutes e duas dicas
para descobrir quem é. Três níveis independentes, um jogador novo em cada um por dia.
Público brasileiro; jogadores do mundo todo, filtrados por "o torcedor
brasileiro reconhece".

Site estático (Vite + React + TS + Tailwind), sem back-end e sem chave de API.

### Decisões já tomadas com o cliente

| Decisão | Escolha |
| --- | --- |
| Fonte dos jogadores | Biblioteca interna curada, não API externa |
| Escudos | Reais, versionados no repositório |
| Mecânica | Todos os escudos de uma vez, 3 tentativas |
| Stack | Vite + React, GitHub Pages |
| Níveis | Por reconhecimento do torcedor brasileiro, não por número de clubes nem por época |
| Dica | **Duas por jogador**: a 1ª situa, a 2ª entrega. Nenhuma gasta chute; marcam no resultado compartilhado (🟢 sem dica / 🟡 uma / 🟠 as duas) |
| Desistir | Revela o nome e encerra o nível; conta como derrota, com confirmação em dois toques |
| Entrada de texto | Livre, sem autocomplete (entregaria a lista de respostas); tolera acento, caixa e um erro de digitação |
| Clube repetido | Válido — o escudo reaparece na posição certa quando o jogador voltou |
| Nome do clube | À mostra embaixo de cada escudo, a partida inteira. Ficava escondido até o toque; o cliente pediu direto |
| Carreira | **Só jogo profissional**: sem base, sem time B, sem clube-ponte, sem empréstimo em que o jogador não entrou em campo |
| Nível | **Régua por amostragem** (`npm run regua`): o cliente marcou 66 jogadores e os pesos saem das marcações dele; os três níveis têm o mesmo tamanho. A régua de visualizações da Wikipédia foi recusada |
| Época | Nada de carreira dos anos 1940 para trás: quem nasceu antes de 1930 não entra |
| Jogador do dia | **Pela agenda** (`src/dados/agenda.json`), congelada um mês à frente e estendida toda segunda pelo GitHub; quem saiu não volta em 90 dias |

---

## Rede: resolvido, com uma ressalva permanente

O ambiente está em **Full** e o acesso funciona. Os dois `curl` da sessão
anterior:

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://www.ogol.com.br          # 403
curl -s -o /dev/null -w "%{http_code}\n" https://tmssl.akamaized.net/images/wappen/head/614.png  # 200
```

**O 403 do Ogol não é mais o ambiente — é o Cloudflare do próprio Ogol.** A
resposta traz `cf-mitigated: challenge`, e a interstitial "Um momento…" não
resolve nem em Chromium real com o proxy configurado (testado, 60s parado). O
zerozero, do mesmo grupo, faz igual. O Transfermarkt devolve 405.

Trocar de ambiente não muda isso. Não tente de novo por esse caminho.

**O Transfermarkt vem da API aberta, não do site** (desde 05/11). O site fica
atrás do AWS WAF, uma verificação contra robôs, e em novembro recusava quase
tudo: a atualização baixou 25 históricos em meia hora. Além disso, a política
de segurança das sessões do Claude recusa pedido que tente passar pela
verificação. A API (`tmapi.transfermarkt.technology`) não tem verificação e
serve o mesmo dado — histórico de transferências, perfil, partidas, seleção,
nomes de clube e competição, em português —, e o código pede com um agente
honesto (`acerte-o-jogador/1.0`, com o endereço do repositório). O histórico
foi conferido contra o do site em 25 jogadores: as 204 transferências batem.

**A única coisa que fica no site é a página de títulos.** Por isso ela só é
pedida com `TITULOS_DO_SITE=1`; sem isso, `npm run dicas` refaz todas as dicas
com o título que cada uma já tinha, guardado em `scripts/titulos-das-dicas.json`,
e escreve a dos novos sem título (README, "De onde vem o dado do
Transfermarkt").

- **O id do jogador vem do Wikidata (P2446), não da busca deles.** Mais
  confiável: o Elkeson está lá como "Ai Kesen", o nome com que se naturalizou
  chinês.

Busca do Google como fonte não serve: a página de resultados vem como casca de
JavaScript (200 com 92 KB e nenhum resultado no HTML), e o resumo de IA é texto
gerado sem citação estável — reintroduz exatamente o problema que a conferência
existe para eliminar.

O que responde 200 da mesma máquina: `tmssl.akamaized.net` (escudos do
Transfermarkt), `tmapi.transfermarkt.technology`, Wikipédia, Wikidata (SPARQL e
API), a API de visualizações da Wikimedia, Commons (miniaturas; o original às
vezes vem 429) e `ogabrielfr.github.io`.

---

## Pronto e testado

- Jogo completo: tela inicial, partida, derrota (com o nome revelado), vitória, compartilhamento estilo Wordle, streak e estatísticas em `localStorage`.
- **Agenda do jogador do dia** (`npm run agenda`): dia marcado não muda mais, então mexer na biblioteca só afeta os dias que ainda não estão nela. Fora da agenda vale o sorteio determinístico por data. A partida guarda o id do jogador e continua com ele mesmo que o dia seja trocado.
- **900 jogadores, 300 em cada nível** (05/11; eram 408), com carreira montada a partir do histórico do Transfermarkt. `EXIGIR_VERIFICACAO` está ligado e todos têm `verificado: true`. Jogador pedido pelo nome entra por `npm run trazer`. A biblioteca é dado (`src/dados/jogadores.json`), lida e gravada por `scripts/biblioteca.mjs`. Como os 492 novos foram escolhidos está no README.
- **A atualização de fevereiro e setembro em um comando** (`npm run atualizar`): carreira, escudo, dica, nível e agenda, com relatório em `relatorios/`. A primeira rodou em 05/11, em menos de dois minutos, e mudou 7 carreiras (`relatorios/atualizacao-2026-11-05.md`).
- **Rodada de revisão provisória**: "Refazer jogo com novos jogadores" na tela inicial sorteia outros três, fora do desafio do dia e das estatísticas. **Planilha de revisão** por amostragem: `npm run planilha`.
- **Um resolvedor de clube só** (`scripts/resolver-clube.mjs`) para gerar, reparar e repor. Casa por id do Transfermarkt; por nome, só com nome contido, país e época conferidos.
- **Mapa do Transfermarkt conferido por duas testemunhas** (`npm run mapa-tm`): o Wikidata diz de quem é cada id, e o par que ele desmente sai; o nome que o próprio Transfermarkt dá ao id é conferido para todo id em uso, e o que não bate vai para uma lista de leitura. Foi essa lista que achou o CRB do Marcos Rocha ligado ao Brasil de Pelotas e o Instituto do Dybala ao Central Córdoba.
- **Catálogo de 5650 clubes de 87 países**, sendo 1204 brasileiros. Dos 1082 que o jogo usa, três ficam com o brasão desenhado: o Miami FC de 2006, de propósito (as duas fontes mostram o escudo do Fort Lauderdale Strikers, que o clube virou depois), e o Toronto Italia do Mazzola e o Olimpia de Minas do Abreu, que o Transfermarkt não tem escudo. O Elche voltou a aparecer e o Palmeiras está com o escudo de depois de 2012, com a estrela vermelha.
- **Duas dicas por jogador.** A primeira diz posição, país de **nascimento** e ano, e, quando o jogador defendeu a seleção de outro país, qual ("Lateral brasileiro nascido em 1990, que defendeu a seleção russa"). A segunda abre com o **fato específico** que o cliente pediu — gol em final, título com ano e clube, clube de que foi ídolo em jogos ("Campeão da Libertadores de 2013 pelo Atlético-MG e de 2020 e 2021 pelo Palmeiras. Fez mais de 300 jogos pelo Palmeiras.") —, depois o que aponta um escudo (o clube em que mais jogou, a partir de 50 jogos; gols na carreira; seleção com os gols) e **termina com a letra do nome** ("O nome começa com R.", desde 27/11 — opção escolhida pelo cliente para a segunda dica direcionar mais; README, "A segunda dica que direciona"). Desde 30/11, quem é conhecido pelo sobrenome termina com **a letra do sobrenome** ("O sobrenome começa com M."): o Transfermarkt separa nome e sobrenome e marca quem joga com nome artístico (Roberto Carlos, Renato Gaúcho), que continua com a letra do nome. Quem a regra erra está em `CONHECIDO_COMO` (`scripts/letra-do-nome.mjs`): Antônio Carlos Zago com A e Arrascaeta com A (pedidos do cliente em 04/12), e James, Lautaro, Alexis, Memphis e outros conhecidos pelo primeiro nome. A posição da primeira dica leva as secundárias do perfil: "Ponta e lateral" para o Apodi e outros oito que só apareciam como "Ponta". Tudo do Transfermarkt: página de títulos, registro de partidas e API.
- **Estatísticas com tela própria**, no rodapé da tela inicial: partidas, aproveitamento, sequência atual e maior, e em que chute acertou, por nível.
- **Prévia do link no WhatsApp**: tags `og:` no `index.html` e `public/previa.png`, gerada por `npm run previa`.
- **Homônimo com complemento na revelação**: quem divide o nome com outro jogador ganha uma linha embaixo dele ("Lateral, Barcelona").
- **Volta de empréstimo com jogo entra na carreira**: o registro de partidas guarda o dia de cada jogo, e a volta ao clube dono aparece quando há jogo entre a volta e a saída seguinte (o Marcos Rocha voltou ao Atlético-MG e jogou 275 vezes). Mudou 47 carreiras.
- **A página recarrega na virada do dia**, para aba esquecida no celular não mostrar biblioteca velha. A `/uol/` também, quando aberta fora de um iframe (desde 04/12: uma aba de 30/11 mostrou o Apodi com a dica antiga); dentro do iframe do UOL ela troca de dia por dentro, e a biblioteca nova depende do host.
- **Nome curto embaixo do escudo** (`scripts/nomes-curtos.mjs`): o nome que o torcedor fala, na tela e na dica — "Inter de Limeira", não "Associação Atlética Internacional (Limeira)". O catálogo guarda o nome inteiro, que é o que casa com as fontes.
- `npm run validar-dados` confere integridade e recusa dica que entregue nome de jogador ou clube visível.
- **Pedaço do nome da tela acerta** (04/12): "Arthur" no dia do Arthur Melo, "James" no do James Rodríguez. Só o nome inteiro de outro jogador pede desempate ("Ronaldo" no dia do Cristiano); no dia de quem não tem o pedaço, o chute é erro e gasta chute, para o desempate não virar sonda grátis. Regras em `julgarPalpite` (`src/logica/texto.ts`).
- **Apelidos que valem como acerto** (30/11): "Dibu Martínez", "Kun Agüero", "CR7", "Mané Garrincha" e cerca de 70 outros, numa lista curada (`scripts/apelidos-conhecidos.mjs`), mais o nome que o Transfermarkt dá ao jogador ("Pep Guardiola"). `npm run dicas` junta os dois aos palpites aceitos; o `validar-dados` confere.
- `npm run teste-nomes` (71 casos) testa o comparador de nomes de clube; `npm run teste-palpites` (25 casos, 12 apelidos e 15 vereditos de pedaço e desempate) testa a aceitação de palpite.
- `npm run teste-visual` roda a partida ponta a ponta no Chromium e salva capturas.

---

## Pontos em aberto, por prioridade

### 0. O que vem agora: o design system do cliente

**O design system chegou (30/11): é o padrão de jogos UOL**, e o cliente pediu
uma segunda versão para comparar com a atual em tempo real. Ela está no ar em
`/uol/` (README, "A versão no padrão de jogos UOL"). Decisões dele: manter o
tema verde (exceção a aprovar com o UOL), foco no título ao trocar de tela
como manda o padrão, e compartilhar só pelas redes do padrão. Se ele gostar,
a versão UOL vira a principal; se não, ela sai sem tocar na outra. O jogo é um
só (`src/logica/useJogo.ts`); só a apresentação difere entre `src/componentes/`
e `src/uol/`.

**E o jogo vai para o site do cliente** (avisado em 24/11). Lá não há GitHub
Actions, e a manutenção da base tem que ser trocar arquivo. Hoje a base está
dentro do JavaScript (`src/dados/*.json` e `clubes.ts` entram no pacote do
Vite) e o GitHub estende a agenda toda segunda. A proposta mandada a ele:
o jogo lê uma pasta `dados/` ao abrir — `base.json` com jogadores, clubes e
agenda, e `escudos/` só com os escudos em uso —, a agenda sai com um ano à
frente, e um comando (`npm run pacote`) confere tudo e gera a pasta para subir.
Está à espera da resposta dele, e de como é o site.

### 0.1. A revisão da base pelo cliente

Com a planilha e as rodadas de marcação. A biblioteca voltou a **900** em
24/11 com a busca de fáceis (item 2): entraram 39, saíram 7 que a régua achava
que o cliente tiraria. A reserva agora são os seguintes dessa busca, em
`relatorios/reserva-2026-11-24.md` — quase todos intermediários para a régua.
O que ele marcar como "tirar" sai e entra o próximo dela. Quando a revisão acabar, o botão
"Refazer jogo com novos jogadores" sai (`TelaInicial.tsx`, e `revisao` em
`App.tsx` e em `armazenamento.ts`).

**As dicas de quem entrou desde a ampliação não usam título** (492 em 05/11,
55 em 15/11 e 39 em 24/11): a página de títulos só existe no
site do Transfermarkt, que está desligado (ver "Rede"). Elas saíram com final,
jogos e gols por clube, Copas, seleção, naturalidade. Os 336 títulos que já
estavam nas dicas ficam em `scripts/titulos-das-dicas.json` e voltam a cada
`npm run dicas`. Para pôr título nas outras, rode `TITULOS_DO_SITE=1 npm run
dicas` de uma máquina onde o site responda.

**A segunda dica muda pouco a cada `npm run dicas`, de propósito.** O fato
forte que ela já tinha fica (`preferidos`, em `nota` de `scripts/dicas.mjs`); o
que muda é o número ("mais de 250 jogos" vira "mais de 300") e o fato fraco,
que cede a vez ao que aponta um escudo. Jogador novo, sem dica anterior, sai
pela ordem pura dos quatro grupos (README).

### 1. Os grandes nomes: feito, com duas pendências

Entraram 19 dos 21 (`npm run trazer`). O **Totti** não entra: só jogou no Roma,
e um escudo não é charada. O **Buffon** já estava. Saíram **Gavi e Phil Foden**,
que só jogaram num clube; o dia 21/10, que era do Gavi, passou ao Asensio.

Os níveis dos 19 foram decididos à mão enquanto não havia régua; hoje quem
decide é a régua por amostragem (item 2).

Três carreiras vieram com o fim novo que o Transfermarkt já registra: Salah no
Trabzonspor (agosto de 2026), Lewandowski no Chicago Fire (julho de 2026) e
Thiago Silva de volta ao Fluminense depois de meio ano no Porto.

### 2. A régua do nível: seis rodadas aplicadas

O cliente recusou as visualizações da Wikipédia e escolheu a régua por
amostragem: ele marca uma amostra, e os pesos de cada dado saem das marcações
(`scripts/regua.mjs`, explicado no README). As rodadas foram na mesma página
de marcação, com as marcações num banco (coleção `votos`, id do jogador →
`{nivel, rodada}`; da terceira em diante grava o número da rodada):

- **1ª (setembro)**: 66 marcações, aplicada em 24/09. Mandou tirar 9 e evitar
  carreira dos anos 1940 para trás, o que tirou mais 4; entraram 14 no lugar.
- **2ª (setembro)**: 51 — os 35 de `EM_DUVIDA`, os 14 que entraram (4 em
  `PROVISORIO`) e 2 reservas. Ficou no banco, sem aplicar, até a terceira.
- **3ª (novembro)**: 269, quase todas dos que entraram na ampliação para 900 e
  dos nascidos antes de 1965. Aplicada em 15/11 junto com a segunda: 322 dos
  900 ficaram no nível que ele marcou, a régua refez os outros em terços de
  300 (209 mudaram) e a agenda foi refeita a partir de 17/11.

Na terceira ele discordou de dois terços do que o jogo mostrava e mandou tirar
55 (Zagallo, Gérson, Zoff, Rummenigge, Vlahović, Brozović…). Entraram 55 da
reserva, na ordem da régua; o Zé Roberto da reserva ficou fora por ser
homônimo do que já está no jogo. O **Edinho**, um dos 55, era o fácil de 15/11
e ficou na biblioteca até a manhã de 16/11, quando o dia dele acabou em todo
fuso (ver "A agenda" no README).

- **4ª (novembro)**: 264 — os 209 que a régua mudou de nível ao aplicar a
  terceira e os 55 que entraram. Aplicada em 16/11: ele concordou com a régua
  em 92 dos 209 e mandou tirar 32 (Mkhitaryan, Diogo Jota, Kepa,
  Çalhanoğlu…), que não foram repostos. 554 dos 868 ficaram no nível que ele
  marcou, a régua refez os outros 314 em terços (289, 290 e 289) e a agenda
  foi refeita a partir de 18/11.
- **5ª, às cegas (27/11)**: 205 charadas — mural, dicas uma de cada vez e só
  então o nome; o banco guarda também `cega` e `dicas` (quantas ele abriu
  antes de revelar). Foram 137 intermediários, os 38 fáceis que só fechavam o
  terço e os 30 difíceis que a régua mais via como intermediários. Do
  intermediário, 33 foram para o difícil e 7 para o fácil; do fácil, 12
  subiram; do difícil, 5 foram para o intermediário. Mandou tirar 5 (Bruno
  Alves, Fabinho Soldado, Gabriel, José Antonio Reyes, Yassine Bounou), e
  entraram os seguintes da reserva de 24/11 — Léo Jardim, Fabrício Bruno,
  Malcom, André Carrillo e Rayan Cherki; o Bolasie ficou fora porque três
  clubes do começo da carreira não estão no catálogo. Aplicada no mesmo dia:
  698 dos 900 no nível que ele marcou, 89 mudaram de nível, e a agenda foi
  refeita a partir de 29/11 (o Cleber, difícil de 28/11, virou intermediário,
  mas o dia já estava no ar nos fusos adiantados e ficou como estava).
- **6ª, às cegas (30/11)**: 70 charadas — os 37 que só estavam num nível pela
  cota (27 no intermediário que a régua punha no difícil, 10 no fácil que ela
  punha no intermediário) e os 33 mais obscuros do difícil, para ele escolher
  quem trocar por gente da reserva. Dos 27, 15 foram para o difícil e 3 saíram;
  dos 10, 7 subiram; dos 33, 15 saíram. Os 18 que saíram deram lugar a 18 da
  reserva de 24/11 (de Marcos Leonardo a Brenner); Tiquinho Soares, Walter e
  Michael travaram em clube fora do catálogo, e o Rafael goleiro ficou fora por
  ser homônimo do Rafael lateral. O Marcelo Moreno entrou com esse nome
  (`nomes-fixos.mjs`; o Transfermarkt diz Marcelo Martins). Aplicada no mesmo
  dia: 729 dos 900 no nível que ele marcou, agenda refeita a partir de 2/12.

A régua tem dez dados: os jogos pelos clubes do Brasil entraram na terceira
rodada, a **procura na Wikipédia em português** em 24/11 e o **número de
escudos do mural** com a rodada às cegas — o único que mede a charada, e não a
fama. Em validação cruzada de dez partes, sem cota, ela acerta o nível de 60%
das 729 marcações (7 erram por dois níveis) e de 59,5% das 252 charadas às
cegas.
A medida antiga, com a cota de um terço, deu 63% de 554 na quarta e deixou de
servir: com as marcações da quinta sobram 28 vagas de intermediário para 202
sem marcação, e ela passou a medir a cota (README, "O nível"). Ela ainda erra
nos antigos que o cliente tira, que para ela são fáceis (jogaram pela seleção
e nasceram no Brasil), e na fronteira entre níveis vizinhos. A marcação vence
a régua. Testado e
descartado na terceira: tirar os "tirar" do ajuste (45%) ou contá-los como
difícil (46%). `EM_DUVIDA` e `PROVISORIO` estão vazias.

**O gargalo era o fácil.** O cliente marca fácil quase só craque: 127 das 554
marcações. Depois da quarta rodada, 87 dos 289 do fácil só fechavam o terço,
e a biblioteca tinha por natureza uns 200 fáceis. Ele escolheu buscar fáceis e
tirar os mais fracos do excedente. A **busca de 24/11** pontuou 687 candidatos
(passaram por clube brasileiro, brasileiros de 1985 em diante e os conhecidos
no mundo, com 700+ visualizações por mês em português) e só 43 a régua punha
no fácil — os seguintes já são intermediários. Entraram 39 (Endrick, Yuri
Alberto, Bruno Guimarães, Antony, Jhon Arias, Matheus Cunha, Kvaratskhelia,
Germán Cano…), dez clubes novos em `SEM_ESCUDO` para as carreiras deles, e
saíram os 7 que a régua mais achava que ele tiraria, nenhum marcado por ele.
Depois da busca: 300 por nível; o fácil tinha 127 dele e 173 da régua, dos
quais 39 completavam o terço. **Depois da rodada às cegas o gargalo foi para o
intermediário**: o fácil tem 160 dele e 140 da régua, só 10 para fechar o
terço; o intermediário tem 272 dele e 27 que a régua punha no difícil
(estrangeiros como van Bommel, Mario Gómez, Ramsey, Makélélé, Materazzi).
**A sexta rodada resolveu**: hoje só 3 do fácil completam o terço (Marcos
Leonardo, Savarino, Gabriel Menino) e nenhum do intermediário ou do difícil
está fora do nível natural. Por natureza, sem cota: 223 fáceis, 372
intermediários, 297 difíceis e 8 que ela tiraria. Ficaram de fora de propósito, e a reserva diz
por quê: Marcos e Breno Bidon (um clube só), Allan e Wesley (homônimos), Bruno
goleiro e Fernando Diniz (procura que não é pela carreira de jogador).

Testado e descartado como régua sozinha: **número de idiomas da Wikipédia com
artigo do jogador**. Mede fama no mundo e mandaria Pedro, Bruno Henrique,
Gerson e Everton Ribeiro para o difícil; na régua de hoje ele é um dos oito
dados, com o peso que as marcações deram.

### 3. Texto que vem das fontes e lê mal

- **Posição vem do Transfermarkt** e às vezes soa estranha em português de jogo: o Neymar aparece como "Meia". As secundárias corrigem o caso do lateral que aparecia como "Ponta" (30/11), mas só quando o Transfermarkt as registra: o Michel Bastos, lateral da seleção em 2010, continua "Ponta".

### 4. Tamanho do repositório

`public/escudos/` está em **82 MB** com os 5650 clubes. Dentro dos limites do
GitHub Pages com folga, e o pacote enviado ao navegador **não** cresce com
isso: `clubes.ts` leva só os 1082 clubes em uso. O JavaScript do jogo, com os
900 jogadores, tem 763 kB (180 kB comprimido).

O custo é de repositório, não de carregamento — clone mais lento e 77 MB
publicados a cada push. Se incomodar, o corte natural é gravar em
`public/escudos/` só os clubes em uso e deixar o resto como metadado em
`scripts/catalogo-completo.json`, que já tem a URL de origem de cada um.
Deixei vendorizado porque o combinado era catálogo maior que o uso e porque o
acesso a essas fontes se mostrou frágil.

### 5. Decisões de produto

- **Volume da biblioteca.** O combinado era 300 e depois ~900 se o cliente gostasse. Em 28/09 ele pediu mais 30 por nível; em 05/11, 300 por nível, e são 900 no ar.

Levados ao cliente em 25/09, que deu as pendências por respondidas sem pedir mudança. Seguem como estão:

- **As respostas estão no pacote enviado ao navegador** (mesma escolha do Wordle original). Se virar problema, a saída é mover o sorteio para um endpoint.
- **Licença dos escudos.** O catálogo mistura três origens: licença livre declarada no Commons, upload local da Wikipédia marcado "Conteúdo restrito" (uso justo) e Transfermarkt, sem licença. Escudo é marca do clube em qualquer caso, e o projeto já os usava para identificação, mas a distinção está explícita no campo `licenca` de `scripts/clubes-externos.json`, caso o cliente queira restringir.

---

## Armadilhas conhecidas

- **A `main` recebe commit do github-actions toda segunda** ("Estende a agenda"). Puxe antes de publicar, senão o push é recusado. Em 28/09 o push dessa execução levou erro interno do GitHub e a semana ficou sem publicar (o site seguiu no ar com a versão anterior); o passo agora tenta de novo até quatro vezes.
- **O jogador do dia não sai da biblioteca no dia dele.** Quem já jogou veria "Era ele:" com outro nome. Tire-o dos dias futuros da agenda já; da biblioteca, só quando o dia acabar no último fuso (UTC-12, 9h de Brasília do dia seguinte) — antes disso o `validar-dados` recusa, e o deploy não sai. Na terceira rodada foi o Edinho, fácil de 15/11.
- **Homônimo de quem já está no jogo não entra pela reserva.** O nome inteiro sempre vale como palpite, então quem digitasse "Zé Roberto" no dia do Zé Roberto de Mirassol e Schalke acertaria pensando no do Bayern. O `npm run trazer` não barra; confira o nome na tela de quem entra contra a biblioteca. Quando os dois são conhecidos, o nome de tela separa: o Gabriel do Arsenal entrou como Gabriel Magalhães (`scripts/nomes-fixos.mjs`), sem "Gabriel" entre os palpites dele.
- **Tire jogador pelo id que o cálculo devolveu, nunca pelo nome.** Em 24/11 a lista dos que sair trazia o Dedê do Dortmund (`leonardo-de-deus-santos`), e o id escrito à mão, `dede`, era o do Dedé do Cruzeiro, que o cliente marcou fácil. Foi pego porque a conta de marcações no jogo caiu de 127 para 126; confira essa conta depois de tirar alguém.
- **A procura em português erra quando o artigo muda de título.** A mediana de doze meses pega os meses antes da mudança quase vazios (o Dante dava 7 por mês). Abaixo de 200 a régua olha os últimos seis meses; artigo sem ligação no Wikidata vai em `ARTIGO_SEM_LIGACAO`. Procura alta pode ser de outra coisa: a do Vozinha é da palavra, a do Bruno goleiro é do crime e a do Fernando Diniz é do treinador.
- **Nome que casa com o clube errado passa calado.** O resolvedor liga pelo id do Transfermarkt e, sem par, pelo nome: o "Generation Foot" do Mané casou com o Generation Adidas, dos Estados Unidos. Ao trazer jogador novo, confira as passagens resolvidas pelo nome, e prefira acrescentar o par em `PARES_TM` (e em `clubes-transfermarkt.json`) a confiar no nome.
- **Mexer na lista de um nível sem rodar `npm run agenda` antes** congela o mês seguinte já com a lista nova. Só é problema se a agenda tiver vencido — o deploy recusa agenda que não cubra 7 dias à frente, e a execução semanal a mantém em 30.
- **`npm run catalogo` mantém o escudo que já existe** e só baixa o que falta, em cerca de um minuto. `-- --baixar-de-novo` baixa todos, e aí demora (milhares de imagens, com o Wikimedia limitando pedidos).
- **Clube novo no catálogo pode deixar ambíguo um nome que resolvia.** Em 05/11 o Lyon - La Duchère fez "Lyon" casar com dois clubes, e 23 carreiras que passam pelo Olympique Lyonnais travariam; o Lyon passou a resolver pelo id. Depois de acrescentar clube, rode `npm run reparar -- --simular` e leia o que mudou ou travou.
- **O id de clube novo não pode colidir na chave de deduplicação do catálogo**, que ignora sigla (`fc`, `ec`, `sc`…): `botafogo-fc` (o de Brasília) tomou o lugar do `botafogo`, e o catálogo avisou "jogador aponta para clube que o catálogo não tem: botafogo". O id virou `botafogo-df`.
- **Não apague `.cache/transfermarkt` inteiro.** A primeira versão de `npm run atualizar` fazia isso; hoje ela apaga só o que vem da API (histórico, perfil, partidas, seleção), porque o título que veio do site não teria como voltar.
- **`npm run coletar` demora ~25 min** e refaz `scripts/clubes-externos.json` do zero. Só precisa rodar quando quiser ampliar países ou atualizar a fonte.
- **`src/dados/clubes.ts` é gerado e só tem os clubes em uso.** O catálogo completo, para consultar ao escrever carreira nova, está em `scripts/catalogo-completo.json`. Ao acrescentar jogador, rode `npm run catalogo` de novo para os clubes novos entrarem no pacote.
- **O registro de partidas do Transfermarkt engana em época antiga.** `jogosPorClube` lê cada partida oficial com a participação do jogador, e é o que tira da carreira o clube onde ele não jogou. Mas temporada sem escalação no site vem inteira como "fora da lista": o Zanetti aparece com zero jogos no Banfield de 1993, onde jogou 66. Só conta como prova quando há escalação de verdade. O endereço (`tmapi.transfermarkt.technology`) não passa pelo WAF.
- **Base e time B pelo dado do clube, não pelo nome.** Pela API, a academia vem com nome próprio ("Zébra Élites" do Charleroi, "SL16 FC" do Standard), que o filtro por nome não reconhece. O clube da API diz de quem é subordinado (`mainClubId`, com tipo diferente de 1), e `passagensDoTransfermarkt` tira esses da carreira.
- **A página de títulos do Transfermarkt erra o ano de título de jogo único.** O Mundial de Clubes de dezembro de 2007 do Milan está como 2007 no Emerson e 2008 no Kaká; o Messi aparece com os Mundiais de 2010, 2012 e 2016. Para Mundial, Intercontinental e Supercopa da Uefa, o ano vem da data da final (`titulosConferidos` em `scripts/dicas.mjs`), e o título sem final jogada fica fora da dica. Título de temporada ela dá também a quem saiu no meio dela (o Seedorf aparecia campeão da Champions de 2000 pelo Real Madrid, que deixou em dezembro de 1999): quando o registro de partidas mostra o jogador por outro clube no ano do título e nenhuma vez pelo campeão, a conquista fica fora. No registro de partidas, final é `FF` (jogo único), `FFH` e `FFR` (ida e volta), e a edição sai de `season.display` quando é um ano só — a temporada europeia ("15/16") não diz em que ano foi a final.
- **O nome do Transfermarkt abrevia até no endereço** ("/man-utd/"), e o código do Wikidata guardado no catálogo foi dado por nome e errou em dezenas de clubes. Para ligar clube a id, confie no dono do id (P7223), não no nome — é o que `npm run mapa-tm` faz. Quando o Wikidata não conhece o dono, o par errado passa: leia a lista de "pares em uso com nome diferente no Transfermarkt" que o comando imprime.
- **Carreira que não resolve fica congelada, e isso já escondeu erro por semanas.** `npm run reparar` não reescreve uma carreira quando algum clube dela não tem id — a regra existe para não gravar lista com buraco, mas congela junto os clubes que o mapa já sabia corrigir. Foi assim que o Chicharito seguiu com o escudo do Western United depois de o West Ham já estar certo no mapa. O comando agora **lista o que congelou e o nome que travou**; leia essa lista toda vez.
- **Clube homônimo é a armadilha do Brasil.** Há dez Guaranis e cinco Botafogos no catálogo, de cidades diferentes. O id sai desambiguado pela cidade quando o nome colide. Confira o id antes de usar.
- **Imagem de topo de artigo da Wikipédia nem sempre é o escudo** — em clube pequeno costuma ser foto da sede. `pareceEscudo()` em `scripts/wikidata.mjs` barra isso pelo formato e pelo nome do arquivo.
- **`pilicense=free` da API do MediaWiki não filtra o que promete**: continua devolvendo arquivo local marcado "Conteúdo restrito". A classificação confiável é pelo host da URL.
- **Os nomes chegam bagunçados das fontes.** `scripts/nomes-clube.mjs` concentra a comparação, com teste em `npm run teste-nomes`. Se for mexer, rode o teste: ele guarda casos que já quebraram ("Bayern" × "Bayer 04 Leverkusen", "Botafogo" × "Botafogo-SP").
- **`padding` percentual em CSS se resolve contra a largura do elemento pai**, não do próprio elemento. Isso já quebrou os escudos uma vez.
- **Clube sem escudo em fonte nenhuma não é bug**: `Escudo.tsx` desenha um brasão com as cores e as iniciais.
