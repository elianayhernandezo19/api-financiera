/**
 * SimpleMovingAverage (SMA) - Media movil simple.
 *
 * DEFINICION:
 *   Para un periodo W y una serie de precios [p_0, ..., p_{n-1}]:
 *
 *     SMA_W[t] = (p_{t-W+1} + p_{t-W+2} + ... + p_t) / W,    para t >= W - 1
 *     SMA_W[t] = null,                                       para t <  W - 1
 *
 *   La SMA es el promedio aritmetico de los W precios mas recientes en
 *   cada instante t.
 *
 * INTERPRETACION FINANCIERA:
 *   Suaviza el ruido diario y evidencia la tendencia subyacente.
 *   - SMA(20)  -> tendencia de corto plazo (~ 1 mes bursatil)
 *   - SMA(50)  -> tendencia de mediano plazo (~ 2.5 meses)
 *   - SMA(200) -> tendencia de largo plazo (~ 10 meses)
 *   El cruce de medias (corto sobre largo o viceversa) genera senales
 *   tecnicas clasicas (golden cross, death cross).
 *
 * ALGORITMO O(n) (acumulador con ventana deslizante):
 *   Mantener una suma corriente. En cada paso, sumar el nuevo precio y
 *   restar el que sale de la ventana (cuando la ventana ya esta llena).
 *   Esto evita recomputar la suma desde cero en cada t -- pasariamos
 *   de O(n*W) ingenuo a O(n).
 *
 * COMPLEJIDAD:
 *   Tiempo:  Theta(n)
 *   Espacio: O(n) para el array de salida
 */
export class SimpleMovingAverage {
  get name()        { return 'Media Movil Simple' }
  get description() {
    return 'Promedio aritmetico de los W precios mas recientes en cada instante. ' +
           'Suaviza el ruido y evidencia tendencias.'
  }
  get formula()     { return 'SMA_W[t] = (1/W) * sum_{k=0..W-1} p_{t-k}' }
  get complexity()  { return { time: 'Theta(n)', space: 'O(n)' } }

  /**
   * @param {number[]} prices  serie de precios ordenada ASC por fecha
   * @param {number}   window  tamano de la ventana (W)
   * @returns {(number|null)[]}  serie SMA con `null` en los primeros W-1 puntos
   */
  compute(prices, window) {
    const W = Math.max(1, Math.floor(window))
    const n = prices.length
    const out = new Array(n).fill(null)
    if (n < W) return out

    // Suma inicial de los primeros W elementos
    let sum = 0
    for (let i = 0; i < W; i++) sum += prices[i]
    out[W - 1] = sum / W

    // Ventana deslizante: sumar el nuevo, restar el que sale
    for (let i = W; i < n; i++) {
      sum += prices[i] - prices[i - W]
      out[i] = sum / W
    }

    return out
  }

  /**
   * Calcula varias SMAs en paralelo (mismo recorrido, varias ventanas).
   * @param {number[]} prices
   * @param {number[]} windows  array de tamanos, ej. [20, 50, 200]
   * @returns {{ window: number, values: (number|null)[] }[]}
   */
  computeMultiple(prices, windows) {
    return windows.map(w => ({
      window: w,
      values: this.compute(prices, w),
    }))
  }
}
