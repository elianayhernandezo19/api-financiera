/**
 * DynamicTimeWarping — Distancia DTW entre dos series de tiempo.
 *
 *  ┌──────────────────────────────────────────────────────────────────┐
 *  │ IDEA:                                                            │
 *  │   Encuentra el alineamiento óptimo entre dos series que pueden   │
 *  │   diferir en VELOCIDAD o FASE — útil cuando un activo "reacciona"│
 *  │   con un retraso respecto al otro.                               │
 *  │                                                                  │
 *  │ FÓRMULA (programación dinámica):                                 │
 *  │                                                                  │
 *  │   D(i,j) = |aᵢ − bⱼ| + min{ D(i−1,j),                            │
 *  │                              D(i,j−1),                            │
 *  │                              D(i−1,j−1) }                        │
 *  │                                                                  │
 *  │   D(0,0) = 0,  bordes = +∞                                       │
 *  │   resultado = D(n,m)                                             │
 *  │                                                                  │
 *  │ COMPLEJIDAD:                                                     │
 *  │   Tiempo:  Θ(n·m)                                                │
 *  │   Espacio: O(min(n,m))   (usamos sólo dos filas)                 │
 *  └──────────────────────────────────────────────────────────────────┘
 */
export class DTWSimilarity {
  get name()       { return 'Dynamic Time Warping' }
  get id()         { return 'dtw' }
  get complexity() { return { time: 'Θ(n·m)', space: 'O(min(n,m))' } }
  get formula()    { return 'D(i,j) = |aᵢ−bⱼ| + min(D(i−1,j), D(i,j−1), D(i−1,j−1))' }
  get description() {
    return 'Compara dos secuencias permitiendo desfases temporales. ' +
           'Un valor bajo indica formas de onda parecidas aunque ocurran a distinto ritmo.'
  }

  /**
   * Versión "rolling array": sólo guarda 2 filas a la vez.
   * @param {number[]} a
   * @param {number[]} b
   * @returns {number} distancia DTW (≥ 0)
   */
  compute(a, b) {
    const n = a.length
    const m = b.length
    if (n === 0 || m === 0) return 0

    // Garantizamos que B sea la serie más corta para minimizar memoria
    const [s1, s2] = n >= m ? [a, b] : [b, a]
    const N = s1.length
    const M = s2.length

    let prev = new Array(M + 1).fill(Infinity)
    let curr = new Array(M + 1).fill(Infinity)
    prev[0] = 0  // anclamos D(0,0) = 0

    for (let i = 1; i <= N; i++) {
      curr[0] = Infinity
      for (let j = 1; j <= M; j++) {
        const cost = Math.abs(s1[i - 1] - s2[j - 1])
        const minPrev = Math.min(prev[j], curr[j - 1], prev[j - 1])
        curr[j] = cost + minPrev
      }
      // swap
      const tmp = prev; prev = curr; curr = tmp
      curr.fill(Infinity)
    }
    return prev[M]
  }
}
