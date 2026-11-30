import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import type { Jogador, Nivel } from '../dados/tipos'
import { ROTULO_NIVEL } from '../dados/tipos'
import type { Partida as EstadoDaPartida } from '../logica/armazenamento'
import { DICAS, TENTATIVAS } from '../logica/armazenamento'
import type { ResultadoChute } from '../logica/useJogo'
import { Carreira } from '../componentes/Carreira'
import { MarcadorNivel } from '../componentes/MarcadorNivel'
import { Compartilhar } from './Compartilhar'

interface Props {
  refTitulo: RefObject<HTMLHeadingElement | null>
  nivel: Nivel
  dia: number
  jogador: Jogador
  partida: EstadoDaPartida
  /** as partidas do dia, para o compartilhamento; null na rodada de revisão, que não compartilha */
  partidasDoDia: Partial<Record<Nivel, EstadoDaPartida>> | null
  emRevisao: boolean
  proximoNivel: Nivel | null
  aoChutar: (texto: string) => ResultadoChute
  aoPedirDica: () => void
  aoDesistir: () => void
  aoVoltar: () => void
  aoIrPara: (nivel: Nivel) => void
}

/** O nome do clube embaixo do escudo, na escala de rótulo compacto do padrão: 12/18. */
const NOME_DO_CLUBE = '-mx-1.5 mt-[6px] block text-center text-[12px] leading-[18px] text-cal-500 break-words'
/** O escudo como as células do padrão: cantos de 4px e borda, sem sombra. */
const QUADRO_DO_ESCUDO = 'rounded-[4px] bg-[#EDEBE4] border border-[#cccccc]'

export function Partida({
  refTitulo, nivel, dia, jogador, partida, partidasDoDia, emRevisao, proximoNivel,
  aoChutar, aoPedirDica, aoDesistir, aoVoltar, aoIrPara,
}: Props) {
  const [texto, setTexto] = useState('')
  const [aviso, setAviso] = useState<string | null>(null)
  const [tremendo, setTremendo] = useState(false)
  /** desistir é irreversível, então o primeiro toque só arma a confirmação */
  const [confirmandoDesistencia, setConfirmandoDesistencia] = useState(false)
  const nome = useRef<HTMLHeadingElement>(null)

  const acabou = partida.status !== 'jogando'
  const restantes = TENTATIVAS - partida.palpites.length

  /**
   * Quando a partida acaba nesta tela, o foco vai para o nome revelado — é o
   * resultado, e o campo de chute some. Quem abre um nível já terminado chega
   * pelo título da tela, como em toda troca de tela.
   */
  const jogava = useRef(!acabou)
  useEffect(() => {
    if (acabou && jogava.current) nome.current?.focus()
    jogava.current = !acabou
  }, [acabou])

  function enviar(e: React.FormEvent) {
    e.preventDefault()
    const resultado = aoChutar(texto)
    if (resultado === 'vazio') return
    if (resultado === 'ambiguo') {
      setAviso('Mais de um jogador atende por esse nome. Escreva o nome completo.')
      return
    }
    if (resultado === 'repetido') {
      setAviso('Você já tentou esse nome.')
      return
    }
    setTexto('')
    setAviso(null)
    if (resultado === 'errou') {
      setTremendo(true)
      setTimeout(() => setTremendo(false), 420)
    }
  }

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

        <h1 ref={refTitulo} tabIndex={-1} className="flex items-center gap-2.5 text-[16px] leading-6 font-bold">
          {ROTULO_NIVEL[nivel]}
          <MarcadorNivel nivel={nivel} />
        </h1>

        <span className="flex items-center gap-[5px]" role="img" aria-label={`${restantes} de ${TENTATIVAS} chutes restantes`}>
          {Array.from({ length: TENTATIVAS }, (_, i) => (
            <span
              key={i}
              className={`block h-2.5 w-2.5 rounded-full ${
                i < restantes ? 'bg-cal' : partida.status === 'ganhou' ? 'bg-acerto' : 'bg-relva-600'
              }`}
            />
          ))}
        </span>
      </header>

      <main className="flex flex-col gap-[24px] pt-[24px]">
        <Carreira clubes={jogador.clubes} acabou={acabou} animar={acabou} classeDoNome={NOME_DO_CLUBE} quadroDoEscudo={QUADRO_DO_ESCUDO} />

        {partida.dicasUsadas > 0 && (
          <div className="flex flex-col gap-[12px]">
            {jogador.dicas.slice(0, partida.dicasUsadas).map((dica, i) => (
              <p key={i} className="border-l-2 border-dica pl-4 text-[16px] leading-6 text-cal">
                <span className="sr-only">Dica {i + 1}: </span>
                {dica}
              </p>
            ))}
          </div>
        )}

        {acabou ? (
          <section className="assentar flex flex-col items-center gap-[8px] text-center" style={{ animationDelay: `${jogador.clubes.length * 70 + 120}ms` }}>
            <p className="text-[16px] leading-6 text-cal-500">
              {partida.status === 'ganhou'
                ? partida.palpites.length === 1
                  ? 'De primeira'
                  : `Você acertou no ${partida.palpites.length}º chute`
                : partida.desistiu
                  ? 'Você desistiu'
                  : 'Acabaram os chutes'}
              {partida.dicasUsadas > 0 && (
                <>
                  ,{' '}
                  <span className="text-dica">
                    {partida.dicasUsadas === 1 ? 'com uma dica' : 'com as duas dicas'}
                  </span>
                </>
              )}
              {partida.status === 'ganhou' ? '.' : '. Era ele:'}
            </p>
            <h2 ref={nome} tabIndex={-1} className="text-[40px] leading-[56px] font-bold">
              {jogador.nome}
            </h2>
            {jogador.complemento && <p className="text-[14px] leading-6 text-cal-500">{jogador.complemento}</p>}

            <div className="mt-[16px] flex w-full flex-col items-center gap-[24px]">
              {partidasDoDia && <Compartilhar dia={dia} partidas={partidasDoDia} />}
              {proximoNivel ? (
                <button type="button" onClick={() => aoIrPara(proximoNivel)} className="botao botao-secundario">
                  Jogar o {ROTULO_NIVEL[proximoNivel].toLowerCase()}{emRevisao ? '' : ' de hoje'}
                </button>
              ) : (
                <button type="button" onClick={aoVoltar} className="botao botao-secundario">
                  Voltar aos níveis
                </button>
              )}
            </div>
          </section>
        ) : (
          <form onSubmit={enviar} className={`flex flex-col gap-[8px] ${tremendo ? 'tremer' : ''}`}>
            <label htmlFor="palpite" className="text-[16px] leading-6 font-bold">
              Seu chute
            </label>
            <input
              id="palpite"
              value={texto}
              onChange={(e) => {
                setTexto(e.target.value)
                setAviso(null)
              }}
              placeholder="Nome do jogador"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="words"
              spellCheck={false}
              enterKeyHint="go"
              aria-describedby="aviso-do-chute"
              className="w-full rounded-[8px] border border-cal-500 bg-relva-800 px-[16px] py-[11px] text-[16px] leading-6 text-cal placeholder:text-cal-700 focus:border-cal"
            />
            <div className="mt-[4px] flex gap-[15px]">
              <button type="submit" disabled={!texto.trim()} className="botao botao-primario flex-1">
                Chutar
              </button>
              <button
                type="button"
                onClick={aoPedirDica}
                disabled={partida.dicasUsadas >= DICAS}
                className="botao botao-secundario"
              >
                {partida.dicasUsadas === 0 ? 'Dica' : partida.dicasUsadas === 1 ? 'Outra dica' : 'Sem mais dicas'}
              </button>
            </div>
            {partida.dicasUsadas < DICAS && (
              <p className="text-center text-[14px] leading-6 text-cal-700">
                {partida.dicasUsadas === 0
                  ? 'São duas dicas, e nenhuma gasta chute.'
                  : 'A segunda dica entrega mais. Também não gasta chute.'}
              </p>
            )}

            {/* desistir revela o nome e encerra o nível: o primeiro toque só arma a confirmação */}
            <div className="mt-[8px] text-center">
              {confirmandoDesistencia ? (
                <p className="flex flex-wrap items-center justify-center gap-x-[15px] gap-y-[8px] text-[14px] leading-6 text-cal-700">
                  <span>Revelar o nome e encerrar?</span>
                  <button type="button" onClick={aoDesistir} className="botao botao-secundario border-erro text-erro">
                    Desistir
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmandoDesistencia(false)}
                    className="min-h-[44px] cursor-pointer px-1 text-cal-500 underline underline-offset-2 hover:text-cal"
                  >
                    Continuar jogando
                  </button>
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmandoDesistencia(true)}
                  className="min-h-[44px] cursor-pointer px-2 text-[14px] leading-6 text-cal-700 underline underline-offset-2 hover:text-erro"
                >
                  Desistir e ver o nome
                </button>
              )}
            </div>
          </form>
        )}

        <div id="aviso-do-chute" aria-live="polite" className="min-h-6">
          {aviso && <p className="text-center text-[14px] leading-6 text-dica">{aviso}</p>}
          {!aviso && !acabou && partida.palpites.length > 0 && (
            <ul className="flex flex-wrap justify-center gap-[8px]" aria-label="Chutes que não acertaram">
              {partida.palpites.map((p, i) => (
                <li
                  key={i}
                  className="rounded-full border border-relva-600 px-3 text-[12px] leading-[22px] text-cal-700 line-through"
                >
                  {p}
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  )
}
