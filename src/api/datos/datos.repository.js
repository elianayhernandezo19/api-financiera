import { pool } from '../../config/db.config.js'

/**
 * Repositorio de datos crudos y top-volumen.
 *
 * SRP: solo ejecuta consultas SQL de lectura contra `stock_data`.
 */
export class DatosRepository {

  /**
   * Obtiene registros paginados de stock_data.
   * @param {number} limit  — máximo de registros (defecto 100, tope 1000)
   * @param {number} offset — desplazamiento (defecto 0)
   * @returns {Promise<Array<Object>>}
   */
  async findAll(limit = 100, offset = 0) {
    const { rows } = await pool.query(
      `SELECT symbol, date, open, high, low, close, volume
       FROM stock_data
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    )

    return this._parseRows(rows)
  }

  /**
   * Los 15 días con mayor volumen de negociación (cualquier activo).
   * @returns {Promise<Array<{ symbol, date, volume }>>}
   */
  async findTopVolumen() {
    const { rows } = await pool.query(
      `SELECT symbol, date, volume
       FROM stock_data
       ORDER BY volume DESC
       LIMIT 15`
    )

    return rows.map(r => ({
      symbol: r.symbol,
      date:   r.date,
      volume: parseFloat(r.volume),
    }))
  }

  /**
   * Cuenta total de registros en stock_data.
   * @returns {Promise<number>}
   */
  async count() {
    const { rows } = await pool.query('SELECT COUNT(*) AS total FROM stock_data')
    return parseInt(rows[0].total, 10)
  }

  /**
   * Convierte los tipos NUMERIC de PostgreSQL a Number de JS.
   */
  _parseRows(rows) {
    return rows.map(r => ({
      symbol: r.symbol,
      date:   r.date,
      open:   parseFloat(r.open),
      high:   parseFloat(r.high),
      low:    parseFloat(r.low),
      close:  parseFloat(r.close),
      volume: parseFloat(r.volume),
    }))
  }
}
