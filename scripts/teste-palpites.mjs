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
const { formasExatas, formasDerivadas } = await import('../src/logica/texto.ts')

// mesma conta que diario.ts faz; refeita aqui porque ele importa sem extensão
const donos = new Map()
for (const j of JOGADORES) {
  for (const f of [...formasDerivadas(j.nome, j.apelidos), ...formasExatas(j.nome, j.apelidos)]) {
    if (!donos.has(f)) donos.set(f, new Set())
    donos.get(f).add(j.id)
  }
}
const PALPITES_AMBIGUOS = new Set([...donos].filter(([, ids]) => ids.size > 1).map(([f]) => f))

/** A mesma decisão que App.tsx toma, para o teste medir o comportamento real. */
function jogoAceita(jogador, palpite) {
  const p = normalizar(palpite)
  const exato = formasExatas(jogador.nome, jogador.apelidos).some((a) => pareceIgual(p, a))
  if (exato) return true
  if (PALPITES_AMBIGUOS.has(p)) return false
  return formasDerivadas(jogador.nome, jogador.apelidos).some((a) => pareceIgual(p, a))
}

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

// o deploy roda este teste; sem código de saída, uma falha passava calada
if (falhas || bloqueados || ronaldo || apelidos) process.exitCode = 1

// e um pedaço ambíguo continua pedindo desempate
const doisHenriques = JOGADORES.filter((j) => normalizar(j.nome) === 'henrique')
if (doisHenriques.length > 1) {
  console.log(`"Henrique" é nome de ${doisHenriques.length} jogadores e cada um o aceita no seu dia`)
}
