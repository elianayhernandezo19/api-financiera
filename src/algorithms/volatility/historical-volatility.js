/**
 * HistoricalVolatility — Volatilidad historica anualizada.
 *
 * DEFINICION:
 *   Dada una serie de precios de cierre [p_0, p_1, ..., p_n], la volatilidad
 *   historica se calcula como la desviacion estandar muestral de los retornos
 *   logaritmicos (o aritmeticos) diarios, y se anualiza multiplicando por
 *   raiz(252) (numero de dias bursatiles por ano).
 *
 * FORMULAS:
 *   Retornos aritmeticos:
 *       r_t = (p_t - p_{t-1}) / p_{t-1}
 *
 *   Media muestral:
 *       r_promedio = (1/n) * sum_{t=1..n} r_t
 *
 *   Desviacion estandar muestral (Bessel, denominador n-1):
 *       sigma_diaria = raiz( (1/(n-1)) * sum (r_t - r_promedio)^2 )
 *
 *   Volatilidad anualizada:
 *       sigma_anual = sigma_diaria * raiz(252)
 *
 * COMPLEJIDAD:
 *   Tiempo:  Theta(n)   dos pasadas (media + varianza)
 *   Espacio: O(1)       contadores escalares
 *
 * NOTAS:
 *   - Se usa denominador (n-1) para estimacion no sesgada.
 *   - 252 es la convencion estandar (USA/Europa). Para BVC son ~250.
 */
const TRADING_DAYS = 252

export class HistoricalVolatility {
  get id()          { return 'hist-vol' }
  get name()        { return 'Volatilidad Historica Anualizada' }
  get description() {
    return 'Desviacion estandar muestral de los retornos diarios anualizada ' +
           'multiplicando por raiz(252) dias bursatiles.'
  }
  get formula()     { return 'sigma_anual = stddev(r_diarios) * raiz(252)' }
  get complexity()  { return { time: 'Theta(n)', space: 'O(1)' } }

  /**
   * @param {number[]} closes  precios de cierre ordenados ASC por fecha
   * @returns {{
   *    n: number,           cantidad de retornos
   *    meanReturn: number,  media diaria
   *    stdDev: number,      desviacion estandar diaria
   *    annualized: number,  volatilidad anualizada
   *    annualizedPct: number  misma anualizada en porcentaje
   * }}
   */
  compute(closes) {
    if (!Array.isArray(closes) || closes.length < 2) {
      return { n: 0, meanReturn: 0, stdDev: 0, annualized: 0, annualizedPct: 0 }
    }

    // 1) Retornos diarios
    const returns = new Array(closes.length - 1)
    for (let i = 1; i < closes.length; i++) {
      returns[i - 1] = (closes[i] - closes[i - 1]) / closes[i - 1]
    }
    const n = returns.length

    // 2) Media
    let sum = 0
    for (let i = 0; i < n; i++) sum += returns[i]
    const mean = sum / n

    // 3) Varianza muestral (n-1)
    let sumSq = 0
    for (let i = 0; i < n; i++) {
      const d = returns[i] - mean
      sumSq += d * d
    }
    const variance = n > 1 ? sumSq / (n - 1) : 0

    // 4) Desviacion estandar diaria + anualizacion
    const stdDev = Math.sqrt(variance)
    const annualized = stdDev * Math.sqrt(TRADING_DAYS)

    return {
      n,
      meanReturn:    +mean.toFixed(8),
      stdDev:        +stdDev.toFixed(8),
      annualized:    +annualized.toFixed(8),
      annualizedPct: +(annualized * 100).toFixed(4),
    }
  }
}
