import { useEffect, useRef, useState } from 'react'
import { NIVEIS } from '../dados/tipos'
import type { Nivel } from '../dados/tipos'
import { apagar } from '../logica/armazenamento'
import { useJogo } from '../logica/useJogo'
import { dentroDeIframe, emModoReset, liberarAltura, sincronizarAltura } from './embed'
import { Capa } from './Capa'
import { Partida } from './Partida'
import { Estatisticas } from './Estatisticas'

/** O estado no aparelho, com o prefixo dos jogos UOL; separado do da versão do GitHub. */
export const CHAVE_UOL = 'UOLGames-acerte-o-jogador'

type Tela = { qual: 'capa' } | { qual: 'partida'; nivel: Nivel } | { qual: 'estatisticas' }

/**
 * A versão no padrão de jogos UOL. O jogo é o mesmo da versão do GitHub
 * (`useJogo`); mudam a apresentação e o comportamento de iframe:
 *
 * - o quadro de até 600px, a fonte UOLtext e os botões do design system;
 * - ao trocar de tela, o foco vai para o título dela — não para o campo de
 *   chute, que abriria o teclado do celular e rolaria a página do UOL;
 * - a altura é avisada ao host no primeiro mount e a cada mudança de tamanho;
 * - dentro do iframe, a virada do dia acontece por dentro, sem recarregar;
 *   fora dele (a prévia do GitHub), a página recarrega como na outra versão —
 *   uma aba aberta em 30/11 mostrou o Apodi de 04/12 com a dica de antes da
 *   correção, porque trocava de dia com a biblioteca velha na memória;
 * - o reset do host apaga o estado e suspende a gravação.
 */
export function AppUol() {
  // antes de qualquer leitura do aparelho: no reset, o estado guardado sai
  const [reset] = useState(() => {
    const ativo = emModoReset()
    if (ativo) apagar(CHAVE_UOL)
    return ativo
  })
  const jogo = useJogo({ chaveLocal: CHAVE_UOL, gravar: !reset, virada: dentroDeIframe() ? 'trocar' : 'recarregar' })
  const [tela, setTela] = useState<Tela>({ qual: 'capa' })

  const raiz = useRef<HTMLDivElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const primeiraTela = useRef(true)

  // altura: a primeira sincronização libera o iframe; depois, um só observador na raiz
  useEffect(() => {
    liberarAltura()
    const alvo = raiz.current
    if (!alvo || typeof ResizeObserver === 'undefined') return
    let quadro = 0
    const observador = new ResizeObserver(() => {
      cancelAnimationFrame(quadro)
      quadro = requestAnimationFrame(sincronizarAltura)
    })
    observador.observe(alvo)
    return () => {
      cancelAnimationFrame(quadro)
      observador.disconnect()
    }
  }, [])

  // foco no título da tela nova; na primeira tela não, para não puxar a página do host
  useEffect(() => {
    if (primeiraTela.current) {
      primeiraTela.current = false
      return
    }
    titulo.current?.focus()
  }, [tela])

  let conteudo
  if (tela.qual === 'partida') {
    const nivel = tela.nivel
    const restantes = NIVEIS.filter((n) => n !== nivel && jogo.partidaDe(n).status === 'jogando')
    conteudo = (
      <Partida
        key={nivel}
        refTitulo={titulo}
        nivel={nivel}
        dia={jogo.dia}
        jogador={jogo.jogadores[nivel]}
        partida={jogo.partidaDe(nivel)}
        partidasDoDia={jogo.revisao ? null : jogo.estado.partidas}
        emRevisao={Boolean(jogo.revisao)}
        proximoNivel={restantes[0] ?? null}
        aoChutar={(texto) => jogo.aoChutar(nivel, texto)}
        aoPedirDica={() => jogo.aoPedirDica(nivel)}
        aoDesistir={() => jogo.aoDesistir(nivel)}
        aoVoltar={() => setTela({ qual: 'capa' })}
        aoIrPara={(n) => setTela({ qual: 'partida', nivel: n })}
      />
    )
  } else if (tela.qual === 'estatisticas') {
    conteudo = (
      <Estatisticas
        refTitulo={titulo}
        dia={jogo.dia}
        estatisticas={jogo.estado.estatisticas}
        aoVoltar={() => setTela({ qual: 'capa' })}
      />
    )
  } else {
    conteudo = (
      <Capa
        refTitulo={titulo}
        dia={jogo.dia}
        data={jogo.agora}
        partidas={jogo.partidas}
        estatisticas={jogo.estado.estatisticas}
        emRevisao={Boolean(jogo.revisao)}
        aoEscolher={(nivel) => setTela({ qual: 'partida', nivel })}
        aoVerEstatisticas={() => setTela({ qual: 'estatisticas' })}
        aoRefazer={jogo.aoRefazer}
        aoVoltarAoDia={jogo.aoVoltarAoDia}
      />
    )
  }

  return (
    <div ref={raiz} className="quadro">
      {conteudo}
    </div>
  )
}
