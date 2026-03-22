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
}
