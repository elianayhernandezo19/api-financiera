import { pool } from '../../config/db.config.js'

/**
 * Repositorio de datos financieros para el módulo de ejecución de algoritmos.
 *
 * SRP: solo ejecuta consultas SQL contra `stock_data`.
 * Las consultas NO usan ORDER BY — los datos llegan desordenados
 * para que el algoritmo sea quien ordene en memoria.
 */
export class SortRepository {

  /**
   * Obtiene registros de stock_data filtrados por símbolo, SIN ordenar.
   * Convierte los tipos NUMERIC de PostgreSQL a Number de JS.
   *
   * @param {string} symbol — símbolo del activo (ej: 'ECOPETROL')
   * @returns {Promise<Array<Object>>}
   */
  async findBySymbol(symbol) {
    const { rows } = await pool.query(
      `SELECT symbol, date, open, high, low, close, volume
       FROM stock_data
       WHERE symbol = $1`,
      [symbol.toUpperCase()]
    )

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

  /**
   * Obtiene todos los registros de stock_data SIN ordenar.
   * @returns {Promise<Array<Object>>}
   */
  async findAll() {
    const { rows } = await pool.query(
      'SELECT symbol, date, open, high, low, close, volume FROM stock_data'
    )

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
