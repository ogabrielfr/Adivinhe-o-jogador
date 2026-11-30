/**
 * A letra do nome do jogador, para o fim da segunda dica.
 *
 * O cliente pediu que a segunda dica direcionasse mais (novembro de 2026), e a
 * opção escolhida termina a dica com "O nome começa com R.". É o único dado
 * que vale para os 900 e que leva direto à resposta; sozinho, corta para cerca
 * de um décimo dos nomes (A abre 97, R 85, M 84).
 *
 * A letra sai do nome que o jogo mostra na revelação, sem acento: "Édson"
 * começa com E. Letra que a decomposição Unicode não desmonta (o Ł do
 * Fabiański, o Ø dinamarquês) vira a latina mais próxima.
 *
 * Quem é conhecido pelo sobrenome ganha a letra do sobrenome (30/11). Com a
 * letra do primeiro nome, a dica do Emiliano Martínez dizia "O nome começa com
 * E", e a torcida o chama de Martínez ou de Dibu — o cliente estranhou. O
 * Transfermarkt separa nome e sobrenome e marca quem joga com nome artístico:
 * - nome artístico (Roberto Carlos, Renato Gaúcho, Vinícius Júnior): o nome
 *   inteiro é o nome pelo qual ele é conhecido, e a letra continua a do nome;
 * - nome e sobrenome (Emiliano Martínez, Wayne Rooney, Roberto Firmino): "O
 *   sobrenome começa com M.", desde que o sobrenome seja o fim do nome que o
 *   jogo mostra. A partícula faz parte dele, como na fala: "van Dijk" começa
 *   com V, "di María" com D.
 * Nome de uma palavra só, nome trocado em `nomes-fixos.mjs` (o sobrenome do
 * registro não bate com o da tela) e nome coreano, que põe a família na
 * frente, ficam com a letra do nome.
 *
 * Fica fora de dicas.mjs porque o `validar-dados` também usa: a frase da dica
 * tem que bater com o nome, e um nome trocado em `nomes-fixos.mjs` sem refazer
 * as dicas deixaria a letra errada.
 */
const ESPECIAIS = { Ł: 'L', ł: 'L', Ø: 'O', ø: 'O', Æ: 'A', æ: 'A', Œ: 'O', œ: 'O', Đ: 'D', đ: 'D', ß: 'S', Þ: 'T', þ: 'T', ı: 'I' }

/** "Édson Arantes" -> "E"; "Łukasz Fabiański" -> "L"; sem letra -> null */
export function inicialDoNome(nome) {
  for (const ch of String(nome ?? '').trim()) {
    const base = (ESPECIAIS[ch] ?? ch).normalize('NFD').replace(/[̀-ͯ]/g, '')
    if (/^[A-Za-z]$/.test(base)) return base.toUpperCase()
  }
  return null
}

const chave = (texto) => String(texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/\s+/g, ' ').trim()

/**
 * O sobrenome como aparece na tela, ou null quando a letra deve ser a do nome.
 * `perfil` é o do Transfermarkt: `sobrenome` e `nomeArtistico`.
 * "Emiliano Martínez" + Martínez -> "Martínez"; "Virgil van Dijk" + van Dijk
 * -> "van Dijk"; "Roberto Carlos" (nome artístico) -> null.
 */
export function sobrenomeNaTela(nome, perfil) {
  if (!perfil?.sobrenome || perfil.nomeArtistico) return null
  const palavras = String(nome ?? '').trim().split(/\s+/)
  for (let i = 1; i < palavras.length; i++) {
    const fim = palavras.slice(i).join(' ')
    if (chave(fim) === chave(perfil.sobrenome)) return fim
  }
  return null
}

/** A frase que fecha a segunda dica: "O nome começa com R." ou "O sobrenome começa com M." */
export function fraseDaLetra(nome, sobrenome = null) {
  const letraDoSobrenome = sobrenome ? inicialDoNome(sobrenome) : null
  if (letraDoSobrenome) return `O sobrenome começa com ${letraDoSobrenome}.`
  const letra = inicialDoNome(nome)
  return letra ? `O nome começa com ${letra}.` : null
}

/**
 * Confere, só com a biblioteca, que a frase da letra bate com o nome da tela:
 * a do nome é a primeira letra; a do sobrenome, a de uma palavra depois da
 * primeira. Devolve o defeito, ou null.
 */
export function defeitoDaLetra(nome, dica) {
  const fim = String(dica ?? '').match(/O (nome|sobrenome) começa com ([A-Z])\.$/)
  if (!fim) return `não termina com a letra do nome (rode npm run dicas)`
  const [, qual, letra] = fim
  if (qual === 'nome') {
    return letra === inicialDoNome(nome) ? null : `diz que o nome começa com ${letra} (rode npm run dicas)`
  }
  const depoisDaPrimeira = String(nome ?? '').trim().split(/\s+/).slice(1).map(inicialDoNome)
  return depoisDaPrimeira.includes(letra) ? null : `diz que o sobrenome começa com ${letra} (rode npm run dicas)`
}

/** A segunda dica sem a frase da letra: é o que precisa ser único entre os jogadores. */
export const semALetra = (dica) => String(dica ?? '').replace(/\s*O (?:nome|sobrenome) começa com [A-Z]\.$/, '')
