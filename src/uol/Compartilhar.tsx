import { useState } from 'react'
import type { Nivel } from '../dados/tipos'
import type { Partida } from '../logica/armazenamento'
import { textoDeCompartilhamento } from '../logica/compartilhar'
import { urlPublica } from './embed'

/**
 * O compartilhamento do padrão de jogos UOL: um botão por rede aprovada, que
 * abre a janela da rede no clique — não o menu de compartilhar do celular.
 * O link é o endereço público do jogo com as UTMs dos jogos UOL, nunca o
 * endereço interno do iframe. O texto é o mesmo da versão do GitHub: a grade
 * de cores do dia, sem nome de jogador.
 *
 * As marcas das redes não são desenhadas aqui: os botões levam o nome. Os
 * ícones aprovados vêm do kit do UOL quando o jogo for para lá.
 */
type Rede = 'whatsapp' | 'facebook' | 'x'

const REDES: { rede: Rede; rotulo: string }[] = [
  { rede: 'whatsapp', rotulo: 'WhatsApp' },
  { rede: 'facebook', rotulo: 'Facebook' },
  { rede: 'x', rotulo: 'X' },
]

function linkComUtm(rede: Rede): string {
  const url = new URL(urlPublica())
  url.searchParams.set('utm_medium', 'compartilhar_conteudo')
  url.searchParams.set('utm_campaign', 'organica')
  url.searchParams.set('utm_content', 'geral')
  url.searchParams.set('utm_source', `${rede}-network`)
  return url.toString()
}

function destino(rede: Rede, texto: string): string {
  const link = linkComUtm(rede)
  if (rede === 'whatsapp') {
    const u = new URL('https://api.whatsapp.com/send')
    u.searchParams.set('text', `${texto}\n\n${link}`)
    return u.toString()
  }
  if (rede === 'facebook') {
    const u = new URL('https://www.facebook.com/sharer/sharer.php')
    u.searchParams.set('u', link)
    return u.toString()
  }
  const u = new URL('https://twitter.com/intent/tweet')
  u.searchParams.set('text', texto)
  u.searchParams.set('url', link)
  return u.toString()
}

export function Compartilhar({ dia, partidas }: { dia: number; partidas: Partial<Record<Nivel, Partida>> }) {
  const [bloqueado, setBloqueado] = useState(false)
  // a grade do dia, sem o endereço: cada rede recebe o seu, com a UTM dela
  const texto = textoDeCompartilhamento(dia, partidas, '').trim()

  function abrir(rede: Rede) {
    const janela = window.open(destino(rede, texto), '_blank', 'width=600,height=600')
    if (!janela) {
      setBloqueado(true)
      return
    }
    // a rede não precisa de acesso a esta página
    janela.opener = null
    setBloqueado(false)
  }

  return (
    <div className="flex flex-col items-center gap-[8px]">
      <p className="text-[16px] leading-6 font-bold">Compartilhe o resultado</p>
      <div className="flex flex-wrap justify-center gap-[15px]">
        {REDES.map(({ rede, rotulo }) => (
          <button
            key={rede}
            type="button"
            onClick={() => abrir(rede)}
            className="botao botao-primario"
            aria-label={`Compartilhar no ${rotulo}`}
          >
            {rotulo}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="min-h-6 text-center text-[14px] leading-6 text-erro">
        {bloqueado && 'O navegador bloqueou a janela. Libere as janelas deste site e tente de novo.'}
      </p>
    </div>
  )
}
