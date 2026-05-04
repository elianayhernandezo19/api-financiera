import { pool } from '../../config/db.config.js'

/**
 * Repositorio del modulo de patrones (Req 3 - parte 1).
 *
 * SRP: lecturas SQL contra stock_data para obtener series por activo.
 */
export class PatronesRepository {

  /**
   * Lista de tickers con suficiente historial para detectar patrones.
   * @param {number} [minDays=100]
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
   * Serie de cierre de un activo, ordenada ASC por fecha.
   * @param {string} symbol
   * @returns {Promise<{ dates: string[], closes: number[] }>}
   */
  async getCloseSeries(symbol) {
    const { rows } = await pool.query(`
      SELECT date, close
      FROM stock_data
      WHERE symbol = $1
      ORDER BY date ASC
    `, [symbol])

    const dates  = new Array(rows.length)
    const closes = new Array(rows.length)
    for (let i = 0; i < rows.length; i++) {
      dates[i]  = rows[i].date
      closes[i] = parseFloat(rows[i].close)
    }
    return { dates, closes }
  }
}
