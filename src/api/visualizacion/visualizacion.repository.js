import { pool } from '../../config/db.config.js'

/**
 * Repositorio del modulo Visualizacion (Req 4).
 *
 * Provee 3 capacidades:
 *   1) listSymbols(minDays)              - tickers con suficiente historia
 *   2) getOHLCSeries(symbol, limit)      - serie OHLCV para velas
 *   3) getAlignedClosesMulti(symbols)    - matriz de cierres alineados por fecha
 */
export class VisualizacionRepository {

  async listSymbols(minDays = 100) {
    const { rows } = await pool.query(`
      SELECT symbol
      FROM stock_data
      GROUP BY symbol
      HAVING COUNT(*) >= $1
      ORDER BY symbol
    `, [minDays])
    return rows.map(r => r.symbol)
  }

  /**
   * Serie OHLCV completa de un activo, ordenada por fecha ASC.
   * Limitada a los ultimos `limit` puntos (default 250 - aprox 1 ano bursatil).
   */
  async getOHLCSeries(symbol, limit = 250) {
    // Tomar las ultimas `limit` filas en orden DESC y luego invertir
    const { rows } = await pool.query(`
      SELECT date, open, high, low, close, volume
      FROM stock_data
      WHERE symbol = $1
      ORDER BY date DESC
      LIMIT $2
    `, [symbol, limit])

    rows.reverse()  // ahora ASC

    return {
      dates:  rows.map(r => r.date),
      opens:  rows.map(r => parseFloat(r.open)),
      highs:  rows.map(r => parseFloat(r.high)),
      lows:   rows.map(r => parseFloat(r.low)),
      closes: rows.map(r => parseFloat(r.close)),
      volumes: rows.map(r => parseFloat(r.volume)),
    }
  }

  /**
   * Para N activos, devuelve sus cierres alineados por fecha
   * (interseccion de calendarios). Garantiza misma longitud para todos.
   *
   * @param {string[]} symbols
   * @returns {Promise<{ dates: string[], series: number[][] }>}
   */
  async getAlignedClosesMulti(symbols) {
    if (symbols.length < 2) throw new Error('Se requieren al menos 2 simbolos.')

    // Obtener cada serie independiente
    const seriesMap = new Map()
    for (const sym of symbols) {
      const { rows } = await pool.query(`
        SELECT date, close
        FROM stock_data
        WHERE symbol = $1
        ORDER BY date ASC
      `, [sym])

      const m = new Map()
      for (const r of rows) m.set(r.date.toISOString().slice(0, 10), parseFloat(r.close))
      seriesMap.set(sym, m)
    }

    // Calcular interseccion de fechas
    const firstSym = symbols[0]
    const dates = []
    for (const date of seriesMap.get(firstSym).keys()) {
      let inAll = true
      for (let i = 1; i < symbols.length; i++) {
        if (!seriesMap.get(symbols[i]).has(date)) { inAll = false; break }
      }
      if (inAll) dates.push(date)
    }

    dates.sort()  // garantizar orden ASC

    // Construir series alineadas
    const series = symbols.map(sym => {
      const m = seriesMap.get(sym)
      return dates.map(d => m.get(d))
    })

    return { dates, series }
  }
}
