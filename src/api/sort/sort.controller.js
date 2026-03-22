import { SortService } from './sort.service.js'

/**
 * Controlador HTTP para el módulo de ejecución de algoritmos (Laboratorio).
 *
 * SRP: valida parámetros de la request, delega al SortService, devuelve JSON.
 * DIP: recibe el registry como dependencia inyectada.
 */
export class SortController {

  constructor(registry) {
    this._service = new SortService(registry)
  }

  /**
   * POST /sort/execute
   * Ejecuta un algoritmo sobre los datos financieros.
   * Body: { algorithm: "quicksort", symbol: "ECOPETROL" }
   *
   * Devuelve el arreglo completo de datos ordenados + tiempo de ejecución.
   */
  async ejecutar(req, res, next) {
    try {
      const { algorithm, symbol } = req.body

      if (!algorithm || typeof algorithm !== 'string') {
        const err = new Error('El campo "algorithm" es requerido y debe ser un string')
        err.statusCode = 400
        throw err
      }

      const slug = algorithm.toLowerCase().replace(/-/g, '')

      const result = await this._service.ejecutar(slug, symbol)

      res.json({
        success: true,
        data: {
          algorithm:       result.algorithm,
          executionTimeMs: result.executionTimeMs,
          totalRecords:    result.totalRecords,
          complexity:      result.complexity,
          data:            result.data,
        },
        meta: {
          n:         result.totalRecords,
          timestamp: new Date().toISOString(),
        },
      })
    } catch (err) {
      next(err)
    }
  }
}
