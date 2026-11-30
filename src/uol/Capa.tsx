import type { RefObject } from 'react'
import { NIVEIS, ROTULO_NIVEL, DESCRICAO_NIVEL } from '../dados/tipos'
import type { Nivel } from '../dados/tipos'
import type { Estatistica, Partida } from '../logica/armazenamento'
import { sequenciaAtual, TENTATIVAS } from '../logica/armazenamento'
import { ParedeDeEscudos } from '../componentes/ParedeDeEscudos'
import { MarcadorNivel } from '../componentes/MarcadorNivel'
import { ContagemRegressiva } from '../componentes/ContagemRegressiva'

interface Props {
  refTitulo: RefObject<HTMLHeadingElement | null>
  dia: number
  data: Date
  partidas: Partial<Record<Nivel, Partida>>
  estatisticas: Record<Nivel, Estatistica>
  emRevisao: boolean
  aoEscolher: (nivel: Nivel) => void
  aoVerEstatisticas: () => void
  aoRefazer: () => void
  aoVoltarAoDia: () => void
}

function Situacao({ partida }: { partida?: Partida }) {
  if (!partida) return <span className="text-[14px] leading-6 font-bold text-cal">Jogar</span>
  if (partida.status === 'jogando') return <span className="text-[14px] leading-6 text-cal-500">Em andamento</span>
  if (partida.status === 'perdeu') return <span className="text-[14px] leading-6 text-erro">Não saiu hoje</span>
  const n = partida.palpites.length
  return (
    <span className="text-[14px] leading-6 text-acerto">
      {n === 1 ? 'De primeira' : `Em ${n} chutes`}
      {partida.dicasUsadas > 0 && (
        <span className="text-dica"> · com {partida.dicasUsadas === 1 ? 'uma dica' : 'as duas dicas'}</span>
      )}
    </span>
  )
}

/**
 * A capa do padrão UOL: nome, descrição curta, data e a ação de jogar — aqui,
 * os três níveis, que são a escolha do jogo. A parede de escudos fica como a
 * identidade do tema.
 */
export function Capa({
  refTitulo, dia, data, partidas, estatisticas, emRevisao, aoEscolher, aoVerEstatisticas, aoRefazer, aoVoltarAoDia,
}: Props) {
  const concluidos = NIVEIS.filter((n) => partidas[n] && partidas[n]!.status !== 'jogando').length
  const totalSequencia = Math.max(...NIVEIS.map((n) => sequenciaAtual(estatisticas[n], dia)))

  return (
    <div className="relative min-h-[525px] px-[15px] pb-[40px]">
      <ParedeDeEscudos />

      <header className="relative flex flex-col gap-[16px] pt-40">
        <h1 ref={refTitulo} tabIndex={-1} className="text-[40px] leading-[56px] font-bold">
          Acerte o jogador pela carreira
        </h1>
        <p className="text-[16px] leading-6 text-cal-500">
          Os escudos mostram por onde ele passou. Você tem {TENTATIVAS} chutes e duas dicas para descobrir
          quem é.
        </p>
        <p className="text-[14px] leading-6 text-cal-700">
          Desafio {dia} · {data.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}
        </p>
      </header>

      {emRevisao && (
        <p className="mt-[24px] border-l-2 border-dica pl-4 text-[14px] leading-6 text-cal">
          Rodada de revisão: jogadores sorteados, fora do desafio do dia. Não conta nas estatísticas.{' '}
          <button
            type="button"
            onClick={aoVoltarAoDia}
            className="cursor-pointer font-bold text-cal underline underline-offset-2"
          >
            Voltar aos jogadores do dia
          </button>
        </p>
      )}

      <nav className="mt-[24px] flex flex-col gap-[15px]" aria-label="Escolha o nível">
        {NIVEIS.map((nivel) => (
          <button
            key={nivel}
            type="button"
            onClick={() => aoEscolher(nivel)}
            className="botao botao-secundario w-full justify-between gap-4 px-[16px] py-[12px] text-left"
          >
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-3">
                <span className="text-[20px] leading-[30px] font-bold">{ROTULO_NIVEL[nivel]}</span>
                <MarcadorNivel nivel={nivel} />
              </span>
              <span className="block text-[14px] leading-6 font-normal text-cal-500">{DESCRICAO_NIVEL[nivel]}</span>
            </span>
            <span className="flex shrink-0 items-center gap-2 font-normal">
              <Situacao partida={partidas[nivel]} />
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path d="M6.5 3.5 12 9l-5.5 5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
          </button>
        ))}
      </nav>

      <footer className="mt-[24px] flex flex-col gap-[8px] text-[14px] leading-6 text-cal-700">
        <p className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <span>
            {concluidos === NIVEIS.length ? (
              <>Você fechou os três de hoje. <ContagemRegressiva prefixo="Novos jogadores em" /></>
            ) : (
              <ContagemRegressiva prefixo="Os jogadores mudam em" />
            )}
          </span>
          <span className="flex items-center gap-4">
            {totalSequencia > 0 && (
              <span className="text-cal-500">
                Sequência de {totalSequencia} {totalSequencia === 1 ? 'dia' : 'dias'}
              </span>
            )}
            <button
              type="button"
              onClick={aoVerEstatisticas}
              className="min-h-[44px] cursor-pointer font-bold text-cal underline underline-offset-2"
            >
              Estatísticas
            </button>
          </span>
        </p>
      </footer>

      {/* provisório, para revisar o conteúdo da biblioteca; sai antes de publicar no UOL */}
      <div className="mt-[24px] flex flex-col gap-[8px]">
        <button type="button" onClick={aoRefazer} className="botao botao-secundario w-full">
          Refazer jogo com novos jogadores
        </button>
        <p className="text-center text-[12px] leading-[18px] text-cal-700">
          Sorteia outros jogadores nos três níveis. O jogo do dia fica guardado.
        </p>
      </div>
    </div>
  )
}
