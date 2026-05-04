/**
 * EuclideanDistance — Distancia euclidiana entre dos series de tiempo.
 *
 *  ┌──────────────────────────────────────────────────────────────────┐
 *  │ FÓRMULA:                                                         │
 *  │                                                                  │
 *  │     d(A,B) = √( Σᵢ (aᵢ − bᵢ)² )         para i = 1..n           │
 *  │                                                                  │
 *  │ INTERPRETACIÓN:                                                  │
 *  │   • d = 0   → series idénticas                                   │
 *  │   • d ↑    → mayor diferencia                                    │
 *  │   • Sensible a la escala — conviene normalizar antes.            │
 *  │                                                                  │
 *  │ COMPLEJIDAD:                                                     │
 *  │   Tiempo: Θ(n)   |   Espacio: O(1)                               │
 *  └──────────────────────────────────────────────────────────────────┘
 */
export class EuclideanSimilarity {
  get name()       { return 'Distancia Euclidiana' }
  get id()         { return 'euclidean' }
  get complexity() { return { time: 'Θ(n)', space: 'O(1)' } }
  get formula()   { return 'd(A,B) = √( Σᵢ (aᵢ − bᵢ)² )' }
  get description() {
    return 'Mide la distancia geométrica punto a punto entre dos vectores. ' +
           'Un valor 0 indica series idénticas; valores grandes indican mayor divergencia.'
  }

  /**
   * @param {number[]} a — serie A (debe tener misma longitud que B)
   * @param {number[]} b — serie B
   * @returns {number}   — distancia euclidiana
   */
  compute(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b)) throw new Error('Las series deben ser arrays.')
    if (a.length !== b.length) throw new Error(`Longitudes distintas: ${a.length} vs ${b.length}`)
    if (a.length === 0) return 0

    let suma = 0
    for (let i = 0; i < a.length; i++) {
      const diff = a[i] - b[i]
      suma += diff * diff
    }
    return Math.sqrt(suma)
  }
}
