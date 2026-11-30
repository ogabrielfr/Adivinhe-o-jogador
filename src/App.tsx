import { useState } from 'react'
import { NIVEIS } from './dados/tipos'
import type { Nivel } from './dados/tipos'
import { textoDeCompartilhamento } from './logica/compartilhar'
import { useJogo } from './logica/useJogo'
import { TelaInicial } from './componentes/TelaInicial'
import { TelaPartida } from './componentes/TelaPartida'
import { TelaEstatisticas } from './componentes/TelaEstatisticas'

/**
 * A versão do GitHub Pages. O jogo em si — estado, jogadores do dia, chutes,
 * dicas — fica em `useJogo`, que a versão no padrão UOL (`src/uol/`) também
 * usa; aqui é só a apresentação.
 */
export function App() {
  const {
    agora, dia, estado, revisao, partidas, jogadores, partidaDe,
    aoChutar, aoDesistir, aoPedirDica, aoRefazer, aoVoltarAoDia,
  } = useJogo()
  const [nivelAtivo, setNivelAtivo] = useState<Nivel | null>(null)
  const [verEstatisticas, setVerEstatisticas] = useState(false)

  if (nivelAtivo) {
    const restantes = NIVEIS.filter((n) => n !== nivelAtivo && partidaDe(n).status === 'jogando')
    return (
      <TelaPartida
        nivel={nivelAtivo}
        jogador={jogadores[nivelAtivo]}
        partida={partidaDe(nivelAtivo)}
        emRevisao={Boolean(revisao)}
        textoCompartilhar={revisao ? null : textoDeCompartilhamento(dia, estado.partidas)}
        proximoNivel={restantes[0] ?? null}
        aoChutar={(texto) => aoChutar(nivelAtivo, texto)}
        aoPedirDica={() => aoPedirDica(nivelAtivo)}
        aoDesistir={() => aoDesistir(nivelAtivo)}
        aoVoltar={() => setNivelAtivo(null)}
        aoIrPara={setNivelAtivo}
      />
    )
  }

  if (verEstatisticas) {
    return <TelaEstatisticas dia={dia} estatisticas={estado.estatisticas} aoVoltar={() => setVerEstatisticas(false)} />
  }

  return (
    <TelaInicial
      dia={dia}
      data={agora}
      partidas={partidas}
      estatisticas={estado.estatisticas}
      emRevisao={Boolean(revisao)}
      aoEscolher={setNivelAtivo}
      aoVerEstatisticas={() => setVerEstatisticas(true)}
      aoRefazer={aoRefazer}
      aoVoltarAoDia={aoVoltarAoDia}
    />
  )
}
