import { performance } from 'node:perf_hooks'
import { VisualizacionRepository }                 from './visualizacion.repository.js'
import { correlationMatrix, simpleMovingAverage } from '../../algorithms/financial/index.js'

/**
 * Service del modulo Visualizacion (Req 4).
 *
 *   - matrizCorrelacion(symbols, metric)
 *       calcula la matriz Pearson NxN sobre series alineadas.
 *
 *   - velasConSMA(symbol, smaWindows, limit)
 *       devuelve OHLC + lista de SMAs sobre los precios de cierre.
 */
export class VisualizacionService {

  constructor() {
    this._repo = new VisualizacionRepository()
  }

  listarActivos() { return this._repo.listSymbols() }

  /**
   * Calcula r_t = (p_t - p_{t-1}) / p_{t-1} para cada serie.
   * Las series resultantes pierden el primer punto.
   */
  _retornos(series) {
    return series.map(s => {
      const out = new Array(s.length - 1)
      for (let i = 1; i < s.length; i++) out[i - 1] = (s[i] - s[i - 1]) / s[i - 1]
      return out
    })
  }

  async matrizCorrelacion({ symbols, metric = 'close' }) {
    if (!Array.isArray(symbols) || symbols.length < 2) {
      throw Object.assign(new Error('Se requieren al menos 2 simbolos.'), { statusCode: 400 })
    }
    // Filtrar duplicados conservando orden
    const uniq = [...new Set(symbols)]
    if (uniq.length < 2) {
      throw Object.assign(new Error('Los simbolos deben ser distintos.'), { statusCode: 400 })
    }

    const t0 = performance.now()
    const aligned = await this._repo.getAlignedClosesMulti(uniq)
    if (aligned.dates.length < 2) {
      throw Object.assign(
        new Error('No hay fechas en comun suficientes entre los activos seleccionados.'),
        { statusCode: 404 }
      )
    }

    let series = aligned.series
    let dates  = aligned.dates
    if (metric === 'returns') {
      series = this._retornos(series)
      dates  = dates.slice(1)
    }

    const result = correlationMatrix.compute(uniq, series)
    const t1 = performance.now()

    return {
      ...result,
      metric,
      dateRange: { from: dates[0], to: dates[dates.length - 1] },
      executionTimeMs: +(t1 - t0).toFixed(4),
    }
  }

  /**
   * Velas + SMAs.
   * @param {object} opt
   * @param {string} opt.symbol
   * @param {number[]} [opt.smaWindows=[20, 50]]
   * @param {number} [opt.limit=250]
   */
  async velasConSMA({ symbol, smaWindows = [20, 50], limit = 250 }) {
    if (!symbol) throw Object.assign(new Error('symbol requerido.'), { statusCode: 400 })

    const t0 = performance.now()
    const ohlc = await this._repo.getOHLCSeries(symbol, limit)
    if (ohlc.dates.length < 2) {
      throw Object.assign(
        new Error(`No hay datos suficientes para ${symbol}.`),
        { statusCode: 404 }
      )
    }

    // Limpiar windows: enteros positivos, deduplicados
    const wins = [...new Set(smaWindows.map(w => parseInt(w, 10))
                                       .filter(w => Number.isFinite(w) && w >= 2))]

    const smas = simpleMovingAverage.computeMultiple(ohlc.closes, wins)
    const t1 = performance.now()

    return {
      symbol,
      n: ohlc.dates.length,
      dateRange: { from: ohlc.dates[0], to: ohlc.dates[ohlc.dates.length - 1] },
      candles: {
        dates:  ohlc.dates,
        opens:  ohlc.opens,
        highs:  ohlc.highs,
        lows:   ohlc.lows,
        closes: ohlc.closes,
        volumes: ohlc.volumes,
      },
      smas,                  // [{ window, values }]
      executionTimeMs: +(t1 - t0).toFixed(4),
    }
  }
}
