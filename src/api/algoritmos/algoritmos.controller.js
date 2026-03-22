import { AlgoritmosService } from './algoritmos.service.js'

/**
 * Controlador HTTP para el módulo de algoritmos.
 *
 * SRP: valida parámetros de la request, delega al service, devuelve JSON.
 * DIP: recibe el registry como dependencia — no instancia algoritmos directamente.
 */
export class AlgoritmosController {

  constructor(registry) {
    this._service = new AlgoritmosService(registry)
  }

  /**
   * GET /algoritmos
   * Lista los 12 algoritmos con su slug y complejidad Big-O.
   */
  async listar(req, res, next) {
    try {
      const data = this._service.listarAlgoritmos()

      res.json({
        success: true,
        data,
        meta: { total: data.length },
      })
    } catch (err) {
      next(err)
    }
  }

  /**
   * POST /algoritmos/ejecutar
   * Ejecuta un algoritmo específico sobre los datos financieros.
   * Body: { algorithm: "quicksort", symbol?: "ECOPETROL" }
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

      const result = await this._service.ejecutarAlgoritmo(slug, symbol)

      res.json({
        success: true,
        data: {
          algorithm:       result.algorithm,
          size:            result.size,
          executionTimeMs: result.executionTimeMs,
          complexity:      result.complexity,
          data:            result.data,
        },
        meta: {
          n:         result.size,
          timestamp: new Date().toISOString(),
        },
      })
    } catch (err) {
      next(err)
    }
  }

  /**
   * GET /algoritmos/benchmark
   * Ejecuta los 12 algoritmos y devuelve array listo para diagrama de barras.
   */
  async benchmark(req, res, next) {
    try {
      const { results, meta } = await this._service.benchmark()

      res.json({
        success: true,
        data:    results,
        meta,
      })
    } catch (err) {
      next(err)
    }
  }

  /**
   * GET /algoritmos/carrera?symbol=ECOPETROL
   * Ejecuta los 12 algoritmos EN PARALELO usando Worker Threads
   * (un hilo del SO por algoritmo) contra el mismo snapshot de datos.
   * Devuelve únicamente los tiempos — sin los arrays ordenados.
   * Query: ?symbol=ECOPETROL (opcional)
   */
  async carrera(req, res, next) {
    try {
      const { symbol } = req.query

      const result = await this._service.ejecutarCarrera(symbol)

      res.json({
        success: true,
        data:    result,
        meta: {
          n:         result.dataSize,
          mode:      result.mode,
          threads:   result.threads,
          cpuCores:  result.cpuCores,
          timestamp: new Date().toISOString(),
        },
      })
    } catch (err) {
      next(err)
    }
  }

  /**
   * GET /algoritmos/:slug
   * Ejecuta un algoritmo por slug de URL (alternativa al POST).
   */
  async ejecutarPorSlug(req, res, next) {
    try {
      const { slug } = req.params

      const result = await this._service.ejecutarAlgoritmo(slug)

      res.json({
        success: true,
        data: {
          algorithm:       result.algorithm,
          size:            result.size,
          executionTimeMs: result.executionTimeMs,
          complexity:      result.complexity,
          data:            result.data,
        },
        meta: {
          n:         result.size,
          timestamp: new Date().toISOString(),
        },
      })
    } catch (err) {
      next(err)
    }
  }
}
