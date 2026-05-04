import { PearsonSimilarity } from '../similarity/pearson.js'

/**
 * CorrelationMatrix - Matriz de correlacion de Pearson entre N activos.
 *
 * Reutiliza el algoritmo Pearson del Req 2 (no se importa una libreria).
 *
 * IDEA:
 *   Dado un conjunto de N series alineadas por fecha (todas tienen los
 *   mismos n puntos), construye una matriz N x N donde la celda (i, j)
 *   contiene el coeficiente de Pearson entre la serie i y la serie j.
 *
 * PROPIEDADES:
 *   - Diagonal: r(i, i) = 1 (cada serie tiene correlacion perfecta consigo misma).
 *   - Simetria: r(i, j) = r(j, i) -- por eso solo calculamos la mitad triangular.
 *
 * COMPLEJIDAD:
 *   Numero de pares unicos: N * (N - 1) / 2
 *   Cada Pearson cuesta Theta(n)
 *   TOTAL: Theta(N^2 * n)
 *   ESPACIO: O(N^2) para la matriz de salida
 */
export class CorrelationMatrix {
  constructor() {
    this._pearson = new PearsonSimilarity()
  }

  get name()        { return 'Matriz de Correlacion' }
  get description() {
    return 'Matriz simetrica N x N con coeficientes de Pearson entre todos los ' +
           'pares de activos. Diagonal = 1 (autocorrelacion).'
  }
  get complexity()  { return { time: 'Theta(N^2 * n)', space: 'O(N^2)' } }

  /**
   * @param {string[]}    labels   nombres de los activos en el orden de las filas/columnas
   * @param {number[][]}  series   N series alineadas (todas con la misma longitud)
   * @returns {{ labels: string[], matrix: number[][], n: number, pairsComputed: number }}
   */
  compute(labels, series) {
    const N = labels.length
    if (N < 2) throw new Error('Se requieren al menos 2 activos.')
    if (N !== series.length) throw new Error('labels.length debe coincidir con series.length')

    const n = series[0].length
    for (let i = 1; i < N; i++) {
      if (series[i].length !== n) {
        throw new Error('Todas las series deben tener la misma longitud.')
      }
    }

    // Inicializar matriz NxN con 1.0 en la diagonal
    const matrix = new Array(N)
    for (let i = 0; i < N; i++) {
      matrix[i] = new Array(N).fill(0)
      matrix[i][i] = 1
    }

    // Calcular solo la mitad triangular superior y reflejar por simetria
    let pairs = 0
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        const r = this._pearson.compute(series[i], series[j])
        matrix[i][j] = r
        matrix[j][i] = r   // simetria
        pairs++
      }
    }

    return { labels, matrix, n, pairsComputed: pairs }
  }
}
