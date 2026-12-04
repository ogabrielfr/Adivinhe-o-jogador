/**
 * O contrato do iframe UOL, com guarda em tudo: fora do host (a prévia do
 * GitHub) nenhuma destas funções existe, e o jogo segue igual.
 *
 * O host cria o iframe, injeta `#app`, `window.GAME_DATA` e as funções da
 * ponte. O jogo nunca mexe na página do UOL nem navega a janela de cima.
 */

interface Ponte {
  syncHeight?: (alvo: unknown, primeira?: boolean) => void
  isReset?: boolean
  GAME_DATA?: { urlPublica?: string; baseEscudos?: string }
}

const ponte = () => window as Window & Ponte

/**
 * A primeira sincronização de altura, no primeiro mount visível: é ela que
 * tira o iframe do estado de carregamento no host.
 */
export function liberarAltura(): void {
  try {
    const w = ponte()
    if (typeof w.syncHeight === 'function') w.syncHeight(null, true)
  } catch {
    // sem ponte: prévia fora do host
  }
}

/** Sincroniza de novo depois de uma mudança de tamanho (dica aberta, nome revelado, escudo carregado). */
export function sincronizarAltura(): void {
  try {
    const w = ponte()
    if (typeof w.syncHeight === 'function') w.syncHeight(null)
  } catch {
    // sem ponte: prévia fora do host
  }
}

/**
 * Modo reset do host (`window.isReset`) ou `?reset` no endereço do iframe: o
 * estado guardado é apagado e nada é gravado enquanto o modo durar — apagar só
 * no começo não bastaria, a próxima jogada gravaria de novo.
 */
export function emModoReset(): boolean {
  try {
    return Boolean(ponte().isReset) || new URLSearchParams(window.location.search).has('reset')
  } catch {
    return false
  }
}

/**
 * O jogo está dentro de um iframe — o do host UOL. Sem acesso à janela de cima
 * (outra origem), também é iframe.
 */
export function dentroDeIframe(): boolean {
  try {
    return window.self !== window.top
  } catch {
    return true
  }
}

/**
 * O endereço público do jogo, para o compartilhamento. Dentro do iframe o
 * `location` é o endereço interno, que não serve para ninguém: o host informa o
 * público em `GAME_DATA.urlPublica`. Na prévia do GitHub, é a própria página.
 */
export function urlPublica(): string {
  try {
    const informada = ponte().GAME_DATA?.urlPublica
    if (informada) return informada
  } catch {
    // sem dados do host
  }
  return `${window.location.origin}${window.location.pathname}`
}
