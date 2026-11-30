import type { RefObject } from 'react'
import { NIVEIS, ROTULO_NIVEL } from '../dados/tipos'
import type { Nivel } from '../dados/tipos'
import type { Estatistica } from '../logica/armazenamento'
import { sequenciaAtual, TENTATIVAS } from '../logica/armazenamento'
import { MarcadorNivel } from '../componentes/MarcadorNivel'

interface Props {
  refTitulo: RefObject<HTMLHeadingElement | null>
  dia: number
  estatisticas: Record<Nivel, Estatistica>
  aoVoltar: () => void
}

/** O histórico de cada nível, na escala do padrão UOL: contador 24/32, rótulo 12/18. */
export function Estatisticas({ refTitulo, dia, estatisticas, aoVoltar }: Props) {
  const jogouAlgum = NIVEIS.some((n) => estatisticas[n].jogadas > 0)

  return (
    <div className="px-[15px] pb-[40px]">
      <header className="flex items-center justify-between gap-4 border-b border-relva-700 py-[8px]">
        <button
          type="button"
          onClick={aoVoltar}
          className="-ml-2 flex min-h-[44px] cursor-pointer items-center gap-1.5 px-2 text-[14px] leading-6 text-cal-500 hover:text-cal"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M11.5 3.5 6 9l5.5 5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          Níveis
        </button>
        <h1 ref={refTitulo} tabIndex={-1} className="text-[16px] leading-6 font-bold">
          Estatísticas
        </h1>
        {/* equilibra o cabeçalho, para o título ficar no centro */}
        <span className="w-[72px]" aria-hidden="true" />
      </header>

      {!jogouAlgum && (
        <p className="mt-[24px] text-center text-[16px] leading-6 text-cal-500">
          Termine uma partida e o seu histórico aparece aqui.
        </p>
      )}

      <div className="mt-[8px]">
        {NIVEIS.map((nivel) => (
          <ResumoDoNivel key={nivel} nivel={nivel} e={estatisticas[nivel]} dia={dia} />
        ))}
      </div>

      <p className="mt-[24px] text-center text-[14px] leading-6 text-cal-700">
        O histórico fica guardado neste aparelho e neste navegador.
      </p>
    </div>
  )
}

function ResumoDoNivel({ nivel, e, dia }: { nivel: Nivel; e: Estatistica; dia: number }) {
  const aproveitamento = e.jogadas ? Math.round((e.vitorias / e.jogadas) * 100) : 0
  const maior = Math.max(...e.porTentativa, 1)

  return (
    <section className="border-b border-relva-700 py-[24px]" aria-label={`Estatísticas do nível ${ROTULO_NIVEL[nivel]}`}>
      <h2 className="flex items-center gap-3 text-[20px] leading-[30px] font-bold">
        {ROTULO_NIVEL[nivel]}
        <MarcadorNivel nivel={nivel} />
      </h2>

      {e.jogadas === 0 ? (
        <p className="mt-[8px] text-[14px] leading-6 text-cal-700">Nenhuma partida terminada ainda.</p>
      ) : (
        <>
          <dl className="mt-[16px] grid grid-cols-4 gap-2 text-center">
            <Numero valor={e.jogadas} rotulo={e.jogadas === 1 ? 'partida' : 'partidas'} />
            <Numero valor={`${aproveitamento}%`} rotulo="de acertos" />
            <Numero valor={sequenciaAtual(e, dia)} rotulo="sequência atual" />
            <Numero valor={e.melhorSequencia} rotulo="maior sequência" />
          </dl>

          <p className="mt-[16px] text-[14px] leading-6 font-bold text-cal-500">Acertou no</p>
          <ol className="mt-[8px] flex flex-col gap-[5px]">
            {Array.from({ length: TENTATIVAS }, (_, i) => {
              const n = e.porTentativa[i] ?? 0
              return (
                <li key={i} className="flex items-center gap-3 text-[14px] leading-6">
                  <span className="w-16 shrink-0 text-cal-500">{i + 1}º chute</span>
                  <span className="flex-1">
                    <span
                      className={`block min-w-6 rounded-[4px] px-1.5 text-right text-[12px] leading-6 font-bold ${
                        n ? 'bg-acerto text-relva-900' : 'bg-relva-700 text-cal-700'
                      }`}
                      style={{ width: `${Math.max((n / maior) * 100, 8)}%` }}
                    >
                      {n}
                    </span>
                  </span>
                </li>
              )
            })}
          </ol>
          {e.jogadas > e.vitorias && (
            <p className="mt-[8px] text-[14px] leading-6 text-cal-700">
              Não saiu em {e.jogadas - e.vitorias} {e.jogadas - e.vitorias === 1 ? 'partida' : 'partidas'}.
            </p>
          )}
        </>
      )}
    </section>
  )
}

function Numero({ valor, rotulo }: { valor: number | string; rotulo: string }) {
  return (
    <div className="flex flex-col-reverse gap-[4px]">
      <dt className="text-[12px] leading-[18px] text-cal-700">{rotulo}</dt>
      <dd className="text-[24px] leading-8 font-bold">{valor}</dd>
    </div>
  )
}
