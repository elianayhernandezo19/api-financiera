/**
 * VReversalDetector — Patron 2 (formalizado): Reversion en V
 *
 * MOTIVACION:
 *   En analisis tecnico, una reversion en V representa un "rebote" agudo:
 *   el precio cae N dias seguidos hasta un minimo local y luego se recupera
 *   M dias seguidos. Es un patron de cambio de tendencia muy estudiado.
 *
 * DEFINICION FORMAL:
 *   Sea c_t el precio de cierre en el dia t. Una reversion en V con
 *   parametros (N, M, epsilon) centrada en el dia t* se define como:
 *
 *     1) Caida estricta:    c_{t*-N} > c_{t*-N+1} > ... > c_{t*-1} > c_{t*}
 *     2) Subida estricta:   c_{t*}   < c_{t*+1}  < ... < c_{t*+M-1} < c_{t*+M}
 *     3) Magnitud minima:
 *          (c_{t*-N} - c_{t*}) / c_{t*}  >=  epsilon     (caida significativa)
 *          (c_{t*+M} - c_{t*}) / c_{t*}  >=  epsilon     (recuperacion significativa)
 *
 *   El dia t* es el "fondo" de la V: minimo local de orden (N, M).
 *
 * ALGORITMO (sliding window de tamano fijo W = N + M + 1):
 *   Para cada candidato t en [N, n-M-1]:
 *     - verificar caida estricta hacia atras
 *     - verificar subida estricta hacia adelante
 *     - verificar magnitud
 *
 * COMPLEJIDAD:
 *   Tiempo:  Theta(n * (N+M))    cada candidato evalua W comparaciones
 *                                = Theta(n * W) -- W constante
 *   Espacio: O(1)                ventana fija, sin estructuras auxiliares
 *
 * NOTA: con N y M constantes (e.g. 3 y 3), la complejidad se reduce a Theta(n).
 */
export class VReversalDetector {
  get id()          { return 'v-reversal' }
  get name()        { return 'Reversion en V' }
  get description() {
    return 'Detecta minimos locales pronunciados: caida estricta de N dias ' +
           'seguida de subida estricta de M dias, con magnitud minima.'
  }
  get formalDefinition() {
    return 'V con (N,M,epsilon) en t*: forall k in [1,N]: c_{t*-k} > c_{t*-k+1} ' +
           'AND forall k in [1,M]: c_{t*+k-1} < c_{t*+k} AND ' +
           '(c_{t*-N}-c_{t*})/c_{t*} >= epsilon AND (c_{t*+M}-c_{t*})/c_{t*} >= epsilon.'
  }
  get complexity()  { return { time: 'Theta(n * W)', space: 'O(1)', notes: 'W = N + M (constante)' } }
  get parameters()  {
    return [
      { name: 'downDays',     type: 'integer', default: 3, min: 1,
        description: 'N: dias de caida estricta antes del minimo.' },
      { name: 'upDays',       type: 'integer', default: 3, min: 1,
        description: 'M: dias de subida estricta despues del minimo.' },
      { name: 'minMagnitude', type: 'number',  default: 0.02, min: 0,
        description: 'epsilon: caida y recuperacion minimas como fraccion (0.02 = 2%).' },
    ]
  }

  detect(closes, dates, { downDays = 3, upDays = 3, minMagnitude = 0.02 } = {}) {
    if (!Array.isArray(closes) || closes.length < downDays + upDays + 1) return []
    const N = downDays
    const M = upDays
    const eps = minMagnitude
    const n = closes.length
    const results = []

    for (let t = N; t <= n - M - 1; t++) {
      // 1) Caida estricta hacia atras: c_{t-N} > c_{t-N+1} > ... > c_t
      let isDown = true
      for (let k = 1; k <= N; k++) {
        if (closes[t - k] <= closes[t - k + 1]) { isDown = false; break }
      }
      if (!isDown) continue

      // 2) Subida estricta hacia adelante: c_t < c_{t+1} < ... < c_{t+M}
      let isUp = true
      for (let k = 1; k <= M; k++) {
        if (closes[t + k] <= closes[t + k - 1]) { isUp = false; break }
      }
      if (!isUp) continue

      // 3) Magnitud minima
      const dropPct     = (closes[t - N] - closes[t]) / closes[t]
      const recoveryPct = (closes[t + M] - closes[t]) / closes[t]
      if (dropPct < eps || recoveryPct < eps) continue

      results.push({
        bottomIndex:  t,
        bottomDate:   dates[t],
        bottomPrice:  closes[t],
        startIndex:   t - N,
        startDate:    dates[t - N],
        endIndex:     t + M,
        endDate:      dates[t + M],
        downDays:     N,
        upDays:       M,
        dropPct:      +(dropPct * 100).toFixed(4),
        recoveryPct:  +(recoveryPct * 100).toFixed(4),
      })
    }

    return results
  }
}
