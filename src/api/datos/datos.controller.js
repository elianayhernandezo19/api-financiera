import { DatosService } from './datos.service.js'

/**
 * Controlador HTTP para el módulo de datos crudos.
 *
 * SRP: valida query params, delega al service, devuelve JSON.
 * DIP: recibe el registry como dependencia — necesario para topVolumenOrdenado.
 */
export class DatosController {

  constructor(registry) {
    this._service = new DatosService(registry)
  }

  /**
   * GET /datos?limit=100&offset=0
   * Devuelve registros crudos de stock_data (paginados).
   */
  async listar(req, res, next) {
    try {
      const { limit, offset } = req.query
      const { rows, total }   = await this._service.listar(limit, offset)

      res.json({
        success: true,
        data:    rows,
        meta: {
          total,
          count:     rows.length,
          timestamp: new Date().toISOString(),
        },
      })
    } catch (err) {
      next(err)
    }
  }

  /**
   * GET /datos/top-volumen
   * Los 15 días con mayor volumen de negociación.
   */
  async topVolumen(req, res, next) {
    try {
      const data = await this._service.topVolumen()

      res.json({
        success: true,
        data,
        meta: {
          n:         data.length,
          timestamp: new Date().toISOString(),
        },
      })
    } catch (err) {
      next(err)
    }
  }

  /**
   * GET /datos/top-volumen/ordenado
   * Los 15 días con mayor volumen, ordenados de forma ascendente por fecha
   * usando el algoritmo más rápido según el benchmark (PigeonholeSort).
   */
  async topVolumenOrdenado(req, res, next) {
    try {
      const result = await this._service.topVolumenOrdenado()

      res.json({
        success: true,
        data: result.sorted,
        meta: {
          n:               result.size,
          algorithm:       result.algorithm,
          executionTimeMs: result.executionTimeMs,
          complexity:      result.complexity,
          sortedBy:        'date ASC',
          timestamp:       new Date().toISOString(),
        },
      })
    } catch (err) {
      next(err)
    }
  }
}
