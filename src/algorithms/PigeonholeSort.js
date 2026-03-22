import { Sorter } from './Sorter.js'

/**
 * PigeonholeSort adaptado para datos financieros.
 *
 * Convierte cada registro a una clave numérica compuesta (fecha + close)
 * para poder usar "casilleros" (pigeonholes). El rango se determina
 * según la clave mínima y máxima del dataset.
 */
export class PigeonholeSort extends Sorter {
  get complexity() {
    return { best: 'O(n + rango)', average: 'O(n + rango)', worst: 'O(n + rango)', space: 'O(n + rango)' }
  }

  /**
   * Genera una clave numérica a partir de la fecha y el close.
   * Fecha como días desde epoch + fracción del close para desempate.
   */
  _key(record) {
    const d = new Date(record.date)
    const days = Math.floor(d.getTime() / 86400000)
    return days * 1e8 + (record.close ?? 0)
  }

  _sort(arr) {
    const n = arr.length
    if (n <= 1) return

    let min = this._key(arr[0])
    let max = this._key(arr[0])

    for (let i = 1; i < n; i++) {
      const k = this._key(arr[i])
      if (k < min) min = k
      if (k > max) max = k
    }

    const range = Math.floor(max - min) + 1
    const holes = new Array(range)

    for (let i = 0; i < range; i++) {
      holes[i] = []
    }

    for (let i = 0; i < n; i++) {
      const idx = Math.floor(this._key(arr[i]) - min)
      holes[idx].push(arr[i])
    }

    let pos = 0
    for (let i = 0; i < range; i++) {
      for (let j = 0; j < holes[i].length; j++) {
        arr[pos] = holes[i][j]
        pos++
      }
    }
  }
}
