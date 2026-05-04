/**
 * CosineSimilarity — Similitud por coseno entre dos vectores.
 *
 *  ┌──────────────────────────────────────────────────────────────────┐
 *  │ FÓRMULA:                                                         │
 *  │                                                                  │
 *  │              A · B            Σᵢ aᵢ·bᵢ                           │
 *  │ cos(θ) = ────────────  =  ─────────────────────                  │
 *  │           ‖A‖·‖B‖         √(Σᵢaᵢ²)·√(Σᵢbᵢ²)                       │
 *  │                                                                  │
 *  │ INTERPRETACIÓN (sobre rendimientos diarios):                     │
 *  │   cos(θ) ∈ [−1, +1]                                              │
 *  │   • +1 → mismo "sentido" (suben/bajan los mismos días)           │
 *  │   •  0 → ortogonales (sin relación direccional)                  │
 *  │   • −1 → sentidos opuestos                                       │
 *  │                                                                  │
 *  │ Diferencia con Pearson: NO se le resta la media.                 │
 *  │ → mide ALINEAMIENTO de dirección, no covariación lineal.         │
 *  │                                                                  │
 *  │ COMPLEJIDAD:                                                     │
 *  │   Tiempo: Θ(n)   |   Espacio: O(1)                               │
 *  └──────────────────────────────────────────────────────────────────┘
 */
export class CosineSimilarityAlg {
  get name()       { return 'Similitud por Coseno' }
  get id()         { return 'cosine' }
  get complexity() { return { time: 'Θ(n)', space: 'O(1)' } }
  get formula()    { return 'cos(θ) = (A·B) / (‖A‖·‖B‖)' }
  get description() {
    return 'Mide el ángulo entre dos vectores; ideal sobre vectores de RENDIMIENTOS ' +
           'diarios para detectar si dos activos suben/bajan en los mismos días.'
  }

  /**
   * @param {number[]} a
   * @param {number[]} b
   * @returns {number} cos(θ) ∈ [−1, +1]
   */
  compute(a, b) {
    if (a.length !== b.length) throw new Error(`Longitudes distintas: ${a.length} vs ${b.length}`)
    const n = a.length
    if (n === 0) return 0

    let dot = 0, normA = 0, normB = 0
    for (let i = 0; i < n; i++) {
      dot   += a[i] * b[i]
      normA += a[i] * a[i]
      normB += b[i] * b[i]
    }
    const denom = Math.sqrt(normA) * Math.sqrt(normB)
    return denom === 0 ? 0 : dot / denom
  }
}
