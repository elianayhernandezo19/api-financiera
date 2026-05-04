/**
 * StreakUpDetector — Patron 1: Racha Alcista
 *
 * DEFINICION FORMAL:
 *   Una racha alcista de longitud k es una sub-secuencia
 *   [c_i, c_{i+1}, ..., c_{i+k-1}] tal que para todo j en [i, i+k-2]:
 *
 *       c_{j+1} > c_j
 *
 *   Es decir, k dias consecutivos en los que el precio de cierre aumenta
 *   estrictamente respecto al dia anterior.
 *
 * ALGORITMO (sliding window con tamano dinamico):
 *   Recorre la serie una sola vez manteniendo un contador de la racha actual.
 *   Cuando se rompe (c_{j+1} <= c_j), se evalua si la racha terminada cumple
 *   el minimo y se reinicia.
 *
 * COMPLEJIDAD:
 *   Tiempo:  Theta(n)    cada elemento se visita una sola vez
 *   Espacio: O(1)        contadores constantes (la salida no cuenta)
 */
export class StreakUpDetector {
  get id()          { return 'streak-up' }
  get name()        { return 'Racha Alcista' }
  get description() {
    return 'Detecta secuencias de K o mas dias consecutivos en los que ' +
           'el precio de cierre aumenta estrictamente respecto al dia anterior.'
  }
  get formalDefinition() {
    return 'Racha de longitud k: subsecuencia [c_i,...,c_{i+k-1}] tal que ' +
           'forall j in [i, i+k-2]: c_{j+1} > c_j.'
  }
  get complexity()  { return { time: 'Theta(n)', space: 'O(1)' } }
  get parameters()  {
    return [{ name: 'minLength', type: 'integer', default: 3, min: 2,
              description: 'Longitud minima de la racha para reportarla.' }]
  }

  /**
   * @param {number[]} closes  precios de cierre ordenados ASC por fecha
   * @param {string[]} dates   fechas correspondientes (mismo length que closes)
   * @param {object}   opts
   * @param {number}  [opts.minLength=3]  longitud minima de racha a reportar
   * @returns {Array<{startIndex,endIndex,length,startDate,endDate,startPrice,endPrice,gainPct}>}
   */
  detect(closes, dates, { minLength = 3 } = {}) {
    if (!Array.isArray(closes) || closes.length < 2) return []
    const n = closes.length
    const results = []

    let runStart = 0
    let runLen = 1

    for (let i = 1; i < n; i++) {
      if (closes[i] > closes[i - 1]) {
        runLen++
      } else {
        if (runLen >= minLength) {
          results.push(this._build(runStart, i - 1, runLen, closes, dates))
        }
        runStart = i
        runLen = 1
      }
    }
    // Cerrar racha que llega hasta el final
    if (runLen >= minLength) {
      results.push(this._build(runStart, n - 1, runLen, closes, dates))
    }

    return results
  }

  _build(startIdx, endIdx, length, closes, dates) {
    const startPrice = closes[startIdx]
    const endPrice   = closes[endIdx]
    return {
      startIndex: startIdx,
      endIndex:   endIdx,
      length,
      startDate:  dates[startIdx],
      endDate:    dates[endIdx],
      startPrice,
      endPrice,
      gainPct:    +(((endPrice - startPrice) / startPrice) * 100).toFixed(4),
    }
  }
}
