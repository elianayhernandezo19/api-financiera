import { pool } from '../../config/db.config.js'

/**
 * Repositorio del módulo de similitud.
 *
 * SRP: sólo lecturas SQL contra `stock_data` necesarias para comparar series.
 *
 * Decisión de diseño: alineamos las series en SQL haciendo INNER JOIN por fecha
 * — así garantizamos que ambas series tengan exactamente las mismas fechas
 * (manejo de calendarios bursátiles distintos sin duplicar lógica en JS).
 */
export class SimilitudRepository {

  /**
   * Lista de tickers comparables — solo activos con suficiente historial.
   *
   * Filtra los que tengan al menos `minDays` días de cotizacion para
   * evitar que el dropdown muestre activos con 1 o 2 puntos.
   *
   * @param {number} [minDays=100] umbral minimo de dias de historico
   * @returns {Promise<string[]>}
   */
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
   * Devuelve la serie de cierre de UN activo, ordenada por fecha asc.
   * @param {string} symbol
   * @param {number} [limit=1825]  ≈ 5 años bursátiles
   */
  async getSeries(symbol, limit = 1825) {
    const { rows } = await pool.query(`
      SELECT date, close
      FROM stock_data
      WHERE symbol = $1
      ORDER BY date ASC
      LIMIT $2
    `, [symbol, limit])

    return rows.map(r => ({
      date:  r.date,
      close: parseFloat(r.close),
    }))
  }

  /**
   * Devuelve dos series ALINEADAS por fecha (intersección de calendarios).
   * Esto garantiza que ambas tengan el mismo número de puntos.
   *
   * @param {string} symbolA
   * @param {string} symbolB
   * @returns {Promise<{ dates:string[], a:number[], b:number[] }>}
   */
  async getAlignedSeries(symbolA, symbolB) {
    const { rows } = await pool.query(`
      SELECT a.date AS date,
             a.close AS close_a,
             b.close AS close_b
      FROM stock_data a
      INNER JOIN stock_data b
        ON a.date = b.date
      WHERE a.symbol = $1 AND b.symbol = $2
      ORDER BY a.date ASC
    `, [symbolA, symbolB])

    const dates = []
    const a = []
    const b = []
    for (const r of rows) {
      dates.push(r.date)
      a.push(parseFloat(r.close_a))
      b.push(parseFloat(r.close_b))
    }
    return { dates, a, b }
  }
}
