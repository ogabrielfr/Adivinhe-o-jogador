import { useCallback, useEffect, useMemo, useState } from 'react'
import { NIVEIS } from '../dados/tipos'
import type { Jogador, Nivel } from '../dados/tipos'
import { chaveDoDia, jogadorDaRevisao, jogadorDoDia, jogadorPorId, numeroDoDia, PALPITES_AMBIGUOS } from './diario'
import { formasDerivadas, formasExatas, normalizar, pareceIgual } from './texto'
import { carregar, CHAVE, DICAS, partidaNova, registrarResultado, salvar, TENTATIVAS } from './armazenamento'
import type { Estado, Partida } from './armazenamento'

export type ResultadoChute = 'acertou' | 'errou' | 'ambiguo' | 'repetido' | 'vazio'

/** As partidas que estão valendo: as da rodada de revisão, quando há uma, ou as do dia. */
const partidasAtivas = (e: Estado) => (e.revisao ? e.revisao.partidas : e.partidas)

/** O estado com a partida de um nível trocada, no lugar certo. */
function comPartida(e: Estado, nivel: Nivel, partida: Partida): Estado {
  const partidas = { ...partidasAtivas(e), [nivel]: partida }
  return e.revisao ? { ...e, revisao: { ...e.revisao, partidas } } : { ...e, partidas }
}

interface Opcoes {
  /** onde o estado fica no aparelho; a versão UOL usa a sua */
  chaveLocal?: string
  /** false no reset do host UOL: o jogo roda, mas nada é gravado */
  gravar?: boolean
  /**
   * O que fazer na virada do dia com a aba aberta. A versão do GitHub recarrega
   * a página, para pegar a biblioteca nova; dentro do iframe UOL recarregar
   * perderia o que o host injetou, e o jogo troca de dia por dentro.
   */
  virada?: 'recarregar' | 'trocar'
}

/**
 * O jogo do dia, sem a tela: estado, jogadores de cada nível e as ações. As
 * duas versões — a do GitHub e a do padrão UOL — usam este mesmo hook, e só
 * a apresentação muda entre elas.
 */
export function useJogo({ chaveLocal = CHAVE, gravar = true, virada = 'recarregar' }: Opcoes = {}) {
  const [agora, setAgora] = useState(() => new Date())
  const chave = chaveDoDia(agora)
  const dia = numeroDoDia(agora)

  const [estado, setEstado] = useState(() => carregar(chave, chaveLocal))

  /**
   * A aba pode ficar aberta durante a virada do dia — e por dias, no celular.
   * Na virada a página recarrega, em vez de só trocar o estado: o código aberto
   * é o da versão do dia em que a aba foi aberta, e uma aba esquecida mostrava
   * o jogador, as dicas e os escudos de uma biblioteca velha. Foi assim que o
   * Marcos Rocha seguiu com o Brasil de Pelotas depois de corrigido. A volta à
   * aba confere na hora; o intervalo cobre a aba que ficou à mostra.
   *
   * Na versão UOL a troca é por dentro: as partidas de ontem saem, as
   * estatísticas ficam, e os jogadores passam a ser os do dia novo.
   */
  useEffect(() => {
    const conferir = () => {
      const novo = new Date()
      const novaChave = chaveDoDia(novo)
      if (novaChave === chave) return
      if (virada === 'recarregar') {
        window.location.reload()
        return
      }
      setAgora(novo)
      setEstado((anterior) => ({ ...anterior, dia: novaChave, partidas: {}, revisao: null }))
    }
    const id = setInterval(conferir, 20_000)
    document.addEventListener('visibilitychange', conferir)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', conferir)
    }
  }, [chave, virada])

  useEffect(() => {
    if (gravar) salvar(estado, chaveLocal)
  }, [estado, gravar, chaveLocal])

  const revisao = estado.revisao ?? null
  const partidas = partidasAtivas(estado)

  /**
   * A partida começada continua com o jogador com que começou. A agenda já
   * impede que o jogador do dia mude com uma atualização da biblioteca; isto
   * cobre o resto — a agenda editada à mão no meio do dia, um jogador que saiu
   * da biblioteca — sem que quem já jogou veja "Era ele:" com outro nome.
   */
  const jogadores = useMemo(
    () => Object.fromEntries(NIVEIS.map((n) => [
      n, jogadorPorId(partidas[n]?.jogador) ??
        (revisao ? jogadorDaRevisao(n, dia, revisao.semente) : jogadorDoDia(n, dia)),
    ])) as Record<Nivel, Jogador>,
    [dia, partidas, revisao],
  )

  const partidaDe = useCallback((nivel: Nivel) => partidas[nivel] ?? partidaNova(), [partidas])

  const aoChutar = useCallback(
    (nivel: Nivel, texto: string): ResultadoChute => {
      const limpo = texto.trim().replace(/\s+/g, ' ')
      if (!limpo) return 'vazio'

      const palpite = normalizar(limpo)
      if (!palpite) return 'vazio'
      const jogador = jogadores[nivel]

      /**
       * O nome canônico e os apelidos declarados ganham direto: se o palpite é
       * o nome do jogador, acertou, mesmo que outro jogador da biblioteca se
       * chame igual. O desempate só faz sentido para pedaço de nome.
       */
      const exato = formasExatas(jogador.nome, jogador.apelidos)
        .some((alvo) => pareceIgual(palpite, alvo))
      if (!exato && PALPITES_AMBIGUOS.has(palpite)) return 'ambiguo'

      const acertou = exato ||
        formasDerivadas(jogador.nome, jogador.apelidos).some((alvo) => pareceIgual(palpite, alvo))

      /**
       * O resultado sai do estado que está na tela, antes de pedir a
       * atualização. Antes ele era descoberto DENTRO da função passada ao
       * setEstado, o que só funcionava porque o React costuma rodá-la na
       * hora; com duas ações na fila, a função roda depois e um acerto
       * voltava como erro. A função de atualização continua conferindo tudo
       * de novo, e é ela que vale para o estado.
       */
      const naTela = partidas[nivel] ?? partidaNova()
      if (naTela.status !== 'jogando') return 'vazio'
      if (naTela.palpites.some((p) => normalizar(p) === palpite)) return 'repetido'

      setEstado((anterior) => {
        const atual = partidasAtivas(anterior)[nivel] ?? partidaNova()
        if (atual.status !== 'jogando') return anterior
        // o mesmo palpite repetido não consome chute
        if (atual.palpites.some((p) => normalizar(p) === palpite)) return anterior

        const palpites = [...atual.palpites, limpo]
        const status = acertou ? 'ganhou' : palpites.length >= TENTATIVAS ? 'perdeu' : 'jogando'

        const novo = comPartida(anterior, nivel, { ...atual, jogador: jogador.id, palpites, status })
        // a rodada de revisão não entra nas estatísticas
        if (status === 'jogando' || anterior.revisao) return novo

        return {
          ...novo,
          estatisticas: {
            ...anterior.estatisticas,
            [nivel]: registrarResultado(anterior.estatisticas[nivel], acertou, palpites.length, dia),
          },
        }
      })

      return acertou ? 'acertou' : 'errou'
    },
    [jogadores, dia, partidas],
  )

  /**
   * Desistir encerra a partida do nível e revela o nome sem gastar os três
   * chutes. Conta como derrota — quem desistiu não acertou —, e por isso passa
   * pelo mesmo `registrarResultado` de quem errou até o fim.
   */
  const aoDesistir = useCallback(
    (nivel: Nivel) => {
      setEstado((anterior) => {
        const atual = partidasAtivas(anterior)[nivel] ?? partidaNova()
        if (atual.status !== 'jogando') return anterior

        const novo = comPartida(anterior, nivel, {
          ...atual, jogador: jogadores[nivel].id, status: 'perdeu' as const, desistiu: true,
        })
        if (anterior.revisao) return novo
        return {
          ...novo,
          estatisticas: {
            ...anterior.estatisticas,
            [nivel]: registrarResultado(anterior.estatisticas[nivel], false, atual.palpites.length, dia),
          },
        }
      })
    },
    [dia, jogadores],
  )

  const aoPedirDica = useCallback((nivel: Nivel) => {
    setEstado((anterior) => {
      const atual = partidasAtivas(anterior)[nivel] ?? partidaNova()
      if (atual.dicasUsadas >= DICAS || atual.status !== 'jogando') return anterior
      return comPartida(anterior, nivel, { ...atual, jogador: jogadores[nivel].id, dicasUsadas: atual.dicasUsadas + 1 })
    })
  }, [jogadores])

  /**
   * Provisório, para revisar o conteúdo: sorteia outros jogadores nos três
   * níveis, numa rodada à parte. O jogo do dia fica guardado como estava.
   */
  const aoRefazer = useCallback(() => {
    setEstado((anterior) => ({ ...anterior, revisao: { semente: Math.floor(Math.random() * 2 ** 31), partidas: {} } }))
  }, [])

  const aoVoltarAoDia = useCallback(() => {
    setEstado((anterior) => ({ ...anterior, revisao: null }))
  }, [])

  return {
    agora, dia, estado, revisao, partidas, jogadores, partidaDe,
    aoChutar, aoDesistir, aoPedirDica, aoRefazer, aoVoltarAoDia,
  }
}
