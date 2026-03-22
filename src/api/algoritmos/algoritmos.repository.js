import { pool } from '../../config/db.config.js'

/**
 * Repositorio de datos financieros para el módulo de algoritmos.
 *
 * SRP: solo ejecuta consultas SQL contra `stock_data`.
 * IMPORTANTE: las consultas NO usan ORDER BY — los datos llegan
 * desordenados a memoria para que el algoritmo sea quien ordene.
 */
export class AlgoritmosRepository {

  /**
   * Obtiene todos los registros de stock_data SIN ordenar.
   * Convierte los tipos NUMERIC de PostgreSQL a Number de JS.
   * @param {string} [symbol] — filtrar por símbolo (opcional)
   * @returns {Promise<Array<Object>>}
   */
  async findAll(symbol) {
    let query = `
      SELECT symbol, date, open, high, low, close, volume
      FROM stock_data
    `
    const params = []

    if (symbol) {
      query += ' WHERE symbol = $1'
      params.push(symbol.toUpperCase())
    }

    const { rows } = await pool.query(query, params)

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
