import { Sorter } from '../Sorter.js'

/**
 * PigeonholeSort adaptado para datos financieros.
 *
 * Limitación académica conocida: PigeonholeSort es eficiente solo cuando el
 * rango de claves es pequeño (O(n + rango)). Con datos OHLCV de múltiples
 * activos (closes en COP y USD), usar fecha+close como clave genera rangos
 * del orden de 10^11 — inmanejable en memoria.
 *
 * Solución: se usa únicamente el día desde epoch como clave (rango ≈ 1825
 * para 5 años de datos). Los registros del mismo día quedan en el mismo
 * casillero y se mantiene su orden relativo (estable). El criterio de
 * desempate por close dentro del mismo día no se aplica en esta
 * implementación de pigeonhole.
 */
export class PigeonholeSort extends Sorter {
  get complexity() {
    return { best: 'O(n + rango)', average: 'O(n + rango)', worst: 'O(n + rango)', space: 'O(n + rango)' }
  }

  /**
   * Clave numérica: días desde epoch (entero).
   * Rango para 5 años ≈ 1825 casilleros — manejable en memoria.
   */
  _key(record) {
    const d = new Date(record.date)
    return Math.floor(d.getTime() / 86400000)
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
