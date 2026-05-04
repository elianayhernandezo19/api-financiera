import { pool } from '../../config/db.config.js'

/**
 * Repositorio del modulo Riesgo (Req 3 parte 2).
 *
 * Expone una funcion clave: traer en una sola consulta TODOS los activos
 * del portafolio con su serie de cierre, agrupada por symbol.
 * Esto evita un query por activo (N+1) y permite calcular el ranking
 * completo en una sola pasada.
 */
export class RiesgoRepository {

  /**
   * Devuelve un Map<symbol, { dates: string[], closes: number[], source: string }>
   * para todos los activos que cumplan el minimo de historial.
   *
   * @param {number} [minDays=100]
   */
  async getAllSeries(minDays = 100) {
    // 1) Activos elegibles (>= minDays)
    const elig = await pool.query(`
      SELECT symbol, MIN(source) AS source
      FROM stock_data
      GROUP BY symbol
      HAVING COUNT(*) >= $1
    `, [minDays])

    const eligible = new Set(elig.rows.map(r => r.symbol))
    if (eligible.size === 0) return new Map()

    // 2) Una sola query con todas las series ordenadas
    const { rows } = await pool.query(`
      SELECT symbol, date, close, source
      FROM stock_data
      WHERE symbol = ANY($1::varchar[])
      ORDER BY symbol, date ASC
    `, [Array.from(eligible)])

    // 3) Agrupar en memoria
    const map = new Map()
    let curSymbol = null
    let cur = null

    for (const r of rows) {
      if (r.symbol !== curSymbol) {
        if (cur) map.set(curSymbol, cur)
        curSymbol = r.symbol
        cur = { dates: [], closes: [], source: r.source }
      }
      cur.dates.push(r.date)
      cur.closes.push(parseFloat(r.close))
    }
    if (cur) map.set(curSymbol, cur)

    return map
  }

  /** Una sola serie. Util para el endpoint detalle. */
  async getOne(symbol) {
    const { rows } = await pool.query(`
      SELECT date, close, source
      FROM stock_data
      WHERE symbol = $1
      ORDER BY date ASC
    `, [symbol])

    if (rows.length === 0) return null

    return {
      symbol,
      source: rows[0].source,
      dates:  rows.map(r => r.date),
      closes: rows.map(r => parseFloat(r.close)),
    }
  }
}
