import { performance } from 'node:perf_hooks'
import { RiesgoRepository } from './riesgo.repository.js'
import { historicalVolatility, riskClassifier, RiskClassifier } from '../../algorithms/volatility/index.js'

/**
 * Service del modulo Riesgo (Req 3 parte 2).
 *
 * Calcula la volatilidad anualizada de cada activo y los clasifica en
 * conservador / moderado / agresivo. Entrega un ranking ordenado.
 */
export class RiesgoService {

  constructor() {
    this._repo = new RiesgoRepository()
  }

  /**
   * Genera el ranking completo de activos por volatilidad.
   * @param {object} [opt]
   * @param {number} [opt.minDays=100]  minimo de historial requerido
   * @param {string} [opt.order='desc'] 'desc' (mas riesgoso primero) o 'asc'
   * @returns {Promise<{ thresholds, ranking, totals, executionTimeMs }>}
   */
  async clasificacion({ minDays = 100, order = 'desc' } = {}) {
    const t0 = performance.now()

    const seriesMap = await this._repo.getAllSeries(minDays)
    const ranking = []

    for (const [symbol, info] of seriesMap) {
      const vol = historicalVolatility.compute(info.closes)
      const cat = riskClassifier.classify(vol.annualized)

      ranking.push({
        symbol,
        source:        info.source,
        n:             vol.n,
        firstDate:     info.dates[0],
        lastDate:      info.dates[info.dates.length - 1],
        meanReturn:    vol.meanReturn,
        stdDev:        vol.stdDev,
        annualized:    vol.annualized,
        annualizedPct: vol.annualizedPct,
        category:      cat.category,
        categoryLabel: cat.label,
      })
    }

    // Ordenar por volatilidad anualizada
    ranking.sort((a, b) =>
      order === 'asc' ? a.annualized - b.annualized : b.annualized - a.annualized
    )

    // Conteos por categoria
    const totals = { conservador: 0, moderado: 0, agresivo: 0 }
    for (const r of ranking) totals[r.category]++

    const t1 = performance.now()
    return {
      thresholds:      RiskClassifier.THRESHOLDS,
      totalAssets:     ranking.length,
      totals,
      ranking,
      executionTimeMs: +(t1 - t0).toFixed(4),
    }
  }

  /** Detalle de un solo activo (para drill-down). */
  async detalleActivo(symbol) {
    if (!symbol) throw Object.assign(new Error('symbol requerido.'), { statusCode: 400 })
    const info = await this._repo.getOne(symbol)
    if (!info) throw Object.assign(new Error(`Activo ${symbol} no existe.`), { statusCode: 404 })

    const vol = historicalVolatility.compute(info.closes)
    const cat = riskClassifier.classify(vol.annualized)

    return {
      symbol,
      source:    info.source,
      firstDate: info.dates[0],
      lastDate:  info.dates[info.dates.length - 1],
      n:         vol.n,
      ...vol,
      category:      cat.category,
      categoryLabel: cat.label,
      categoryDesc:  cat.description,
    }
  }
}
