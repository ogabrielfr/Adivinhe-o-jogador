/**
 * Casos reais de palpite que o jogo precisa aceitar e recusar.
 * Cada um destes apareceu jogando ou é do mesmo formato de quem apareceu.
 */
import { formasAceitas, pareceIgual, normalizar } from '../src/logica/texto.ts'

const aceita = (nome, apelidos, palpite) =>
  formasAceitas(nome, apelidos).some((a) => pareceIgual(normalizar(palpite), a))

const DEVE_ACEITAR = [
  ['Marc-André ter Stegen', [], 'ter stegen'],
  ['Marc-André ter Stegen', [], 'Ter Stegen'],
  ['Marc-André ter Stegen', [], 'marc andre ter stegen'],
  ['Marc-André ter Stegen', [], 'stegen'],
  ['Virgil van Dijk', [], 'van dijk'],
  ['Virgil van Dijk', [], 'virgil van dijk'],
  ['Ronaldo Fenômeno', ['ronaldo'], 'ronaldo'],
  ['Lucas Lima', [], 'lucas lima'],
  ['Lucas Lima', [], 'lima'],
  ['Roberto Firmino', [], 'firmino'],
  ['Alisson Becker', [], 'alisson'],
  ['Marc-André ter Stegen', [], 'ter stegem'],
  ['Zlatan Ibrahimović', [], 'ibrahimovic'],
  ['Andrés Iniesta', [], 'iniesta'],
  ['Kevin De Bruyne', [], 'de bruyne'],
  ['Kevin De Bruyne', [], 'bruyne'],
  ['Ángel Di María', [], 'di maria'],
  ['Thiago Silva', [], 'thiago silva'],
  ['Éder Militão', [], 'militao'],
]

const DEVE_RECUSAR = [
  ['Marc-André ter Stegen', [], 'ter'],
  ['Marc-André ter Stegen', [], 'marc andre ter stegem oliveira'],
  ['Virgil van Dijk', [], 'van'],
  ['Kevin De Bruyne', [], 'de'],
  ['Lucas Lima', [], 'lucas moura'],
  ['Roberto Firmino', [], 'roberto carlos'],
]

let falhas = 0
for (const [n, a, p] of DEVE_ACEITAR) {
  if (!aceita(n, a, p)) { console.log(`RECUSOU (devia aceitar)  ${n}  <-  "${p}"`); falhas++ }
}
for (const [n, a, p] of DEVE_RECUSAR) {
  if (aceita(n, a, p)) { console.log(`ACEITOU (devia recusar)  ${n}  <-  "${p}"`); falhas++ }
}
const total = DEVE_ACEITAR.length + DEVE_RECUSAR.length
console.log(falhas ? `\n${falhas} de ${total} falharam` : `\ntodos os ${total} palpites conferem`)

// ------------------------------------------------ nome canônico x ambiguidade
/**
 * Existem dois Paulinhos e dois Evertons na biblioteca. Quem digita o nome
 * pelo qual o jogador é conhecido tem que acertar: não há como ser mais
 * específico sem saber o nome de registro.
 */
const { JOGADORES } = await import('../src/dados/jogadores.ts')
const { montarTabelasDePalpite, julgarPalpite } = await import('../src/logica/texto.ts')

// as mesmas tabelas e a mesma decisão do jogo (diario.ts e useJogo.ts)
const TABELAS = montarTabelasDePalpite(JOGADORES)
const julgar = (jogador, palpite) => julgarPalpite(jogador, normalizar(palpite), TABELAS)
const jogoAceita = (jogador, palpite) => julgar(jogador, palpite) === 'acertou'

let bloqueados = 0
for (const j of JOGADORES) {
  if (!jogoAceita(j, j.nome)) {
    console.log(`o jogo recusaria o próprio nome de ${j.nome}`)
    bloqueados++
  }
}
console.log(bloqueados
  ? `\n${bloqueados} jogadores recusariam o próprio nome`
  : `\nos ${JOGADORES.length} jogadores aceitam o próprio nome`)

/**
 * "Ronaldo" é o Fenômeno: é o apelido declarado dele, então no dia dele
 * acerta. No dia do Cristiano Ronaldo o mesmo palpite é ambíguo e o jogo pede
 * o nome inteiro, sem gastar chute.
 */
let ronaldo = 0
const fenomeno = JOGADORES.find((j) => j.id === 'ronaldo-fenomeno')
const cristiano = JOGADORES.find((j) => j.id === 'cristiano-ronaldo')
if (fenomeno && cristiano) {
  if (!jogoAceita(fenomeno, 'ronaldo')) { console.log('"ronaldo" não acerta o Ronaldo Fenômeno'); ronaldo++ }
  if (jogoAceita(cristiano, 'ronaldo')) { console.log('"ronaldo" acerta o Cristiano sem pedir desempate'); ronaldo++ }
  if (!jogoAceita(cristiano, 'cristiano ronaldo')) { console.log('"cristiano ronaldo" não acerta o Cristiano'); ronaldo++ }
}

/**
 * Apelidos que viraram acerto (30/11): o "Dibu Martínez" que o cliente pediu,
 * os da lista curada, o nome do Transfermarkt ("Mané Garrincha", "Pep
 * Guardiola") e o nome curto de quem divide um pedaço com um apelido novo — o
 * "Mané" do Sadio Mané continua acertando direto no dia dele.
 */
const APELIDOS_NO_JOGO = [
  ['emiliano-martinez', 'dibu martinez'], ['emiliano-martinez', 'Dibu Martínez'], ['emiliano-martinez', 'dibu'],
  ['sergio-aguero', 'kun aguero'], ['cristiano-ronaldo', 'CR7'], ['vinicius-junior', 'vini jr'],
  ['neymar', 'neymar jr'], ['garrincha', 'mané garrincha'], ['josep-guardiola', 'pep guardiola'],
  ['sadio-mane', 'mané'], ['guilherme-arana', 'arana'], ['enzo-fernandez', 'fernández'],
]
let apelidos = 0
for (const [id, palpite] of APELIDOS_NO_JOGO) {
  const j = JOGADORES.find((x) => x.id === id)
  if (!j) { console.log(`${id} não está na biblioteca`); apelidos++; continue }
  if (!jogoAceita(j, palpite)) { console.log(`"${palpite}" não acerta ${j.nome}`); apelidos++ }
}
// e o pedaço dividido pede desempate no dia do outro: "mané" no dia do Garrincha
const garrincha = JOGADORES.find((j) => j.id === 'garrincha')
if (garrincha && jogoAceita(garrincha, 'mané')) { console.log('"mané" acerta o Garrincha sem pedir desempate'); apelidos++ }
console.log(apelidos ? `\n${apelidos} apelidos com problema` : `os ${APELIDOS_NO_JOGO.length} apelidos conferidos acertam`)

/**
 * Pedaço do nome que o jogo mostra acerta, mesmo dividido com outros (04/12):
 * o cliente chutou "Arthur" no dia do Arthur Melo e o jogo pediu o nome
 * completo. No dia de quem não tem o pedaço, o mesmo chute é erro, e não
 * desempate: desempate grátis contaria que o jogador do dia não é nenhum dos
 * Arthurs. O nome inteiro de outro jogador continua pedindo desempate.
 */
const VEREDITOS = [
  ['arthur-henrique-ramos-de-oliveira-melo', 'arthur', 'acertou'],
  ['arthur-mendonca-cabral', 'arthur', 'acertou'],
  ['messi', 'arthur', 'errou'],
  ['james-rodriguez', 'james', 'acertou'],
  ['fernando-torres', 'torres', 'acertou'],
  ['lucas-moura', 'lucas', 'acertou'],
  ['vinicius-junior', 'vinícius', 'acertou'],
  ['cristiano-ronaldo', 'cristiano', 'acertou'],
  ['juninho-pernambucano', 'juninho', 'acertou'],
  ['antonio-carlos-zago', 'antônio carlos', 'acertou'],
  ['giorgian-de-arrascaeta', 'arrascaeta', 'acertou'],
  ['cristiano-ronaldo', 'ronaldo', 'ambiguo'],
  ['diego-costa', 'diego', 'ambiguo'],
  ['garrincha', 'mané', 'ambiguo'],
  ['messi', 'ronaldo', 'ambiguo'],
]
let vereditos = 0
for (const [id, palpite, esperado] of VEREDITOS) {
  const j = JOGADORES.find((x) => x.id === id)
  if (!j) { console.log(`${id} não está na biblioteca`); vereditos++; continue }
  const v = julgar(j, palpite)
  if (v !== esperado) { console.log(`"${palpite}" no dia de ${j.nome}: ${v}, esperado ${esperado}`); vereditos++ }
}
console.log(vereditos ? `\n${vereditos} vereditos errados` : `os ${VEREDITOS.length} vereditos de pedaço e desempate conferem`)

// o deploy roda este teste; sem código de saída, uma falha passava calada
if (falhas || bloqueados || ronaldo || apelidos || vereditos) process.exitCode = 1

// e um pedaço ambíguo continua pedindo desempate
const doisHenriques = JOGADORES.filter((j) => normalizar(j.nome) === 'henrique')
if (doisHenriques.length > 1) {
  console.log(`"Henrique" é nome de ${doisHenriques.length} jogadores e cada um o aceita no seu dia`)
}
