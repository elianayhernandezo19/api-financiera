/**
 * PearsonCorrelation — Coeficiente de correlación lineal de Pearson.
 *
 *  ┌──────────────────────────────────────────────────────────────────┐
 *  │ FÓRMULA:                                                         │
 *  │                                                                  │
 *  │           Σᵢ (aᵢ − ā)(bᵢ − b̄)                                   │
 *  │ r = ─────────────────────────────────                            │
 *  │     √( Σᵢ (aᵢ − ā)² · Σᵢ (bᵢ − b̄)² )                            │
 *  │                                                                  │
 *  │ INTERPRETACIÓN:                                                  │
 *  │   r ∈ [−1, +1]                                                   │
 *  │   • +1 → relación lineal positiva perfecta                       │
 *  │   •  0 → ninguna relación lineal                                 │
 *  │   • −1 → relación lineal negativa perfecta                       │
 *  │                                                                  │
 *  │ COMPLEJIDAD:                                                     │
 *  │   Tiempo: Θ(n)   |   Espacio: O(1)                               │
 *  │   (dos pasadas: media → numerador y denominadores)               │
 *  └──────────────────────────────────────────────────────────────────┘
 */
export class PearsonSimilarity {
  get name()       { return 'Correlación de Pearson' }
  get id()         { return 'pearson' }
  get complexity() { return { time: 'Θ(n)', space: 'O(1)' } }
  get formula()    { return 'r = Σ(aᵢ−ā)(bᵢ−b̄) / √(Σ(aᵢ−ā)²·Σ(bᵢ−b̄)²)' }
  get description() {
    return 'Mide la relación LINEAL entre dos series. r=1 indica que se mueven idéntico, ' +
           'r=−1 que se mueven opuesto, r≈0 que no existe relación lineal.'
  }

  /**
   * @param {number[]} a
   * @param {number[]} b
   * @returns {number} r ∈ [−1, +1]
   */
  compute(a, b) {
    if (a.length !== b.length) throw new Error(`Longitudes distintas: ${a.length} vs ${b.length}`)
    const n = a.length
    if (n === 0) return 0

    // 1) Medias
    let sumA = 0, sumB = 0
    for (let i = 0; i < n; i++) { sumA += a[i]; sumB += b[i] }
    const mediaA = sumA / n
    const mediaB = sumB / n

    // 2) Numerador y denominadores
    let cov = 0, varA = 0, varB = 0
    for (let i = 0; i < n; i++) {
      const da = a[i] - mediaA
      const db = b[i] - mediaB
      cov  += da * db
      varA += da * da
      varB += db * db
    }
    const denom = Math.sqrt(varA * varB)
    return denom === 0 ? 0 : cov / denom
  }
}
