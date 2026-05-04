import { PatronesService } from './patrones.service.js'

/**
 * Controlador HTTP del modulo Patrones (Req 3).
 * SRP: validar query params, delegar al service, devolver JSON.
 */
export class PatronesController {

  constructor() {
    this._service = new PatronesService()
  }

  async listarActivos(req, res, next) {
    try {
      const symbols = await this._service.listarActivos()
      res.json({
        success: true,
        data: symbols,
        meta: { count: symbols.length, timestamp: new Date().toISOString() },
      })
    } catch (err) { next(err) }
  }

  async listarPatrones(req, res, next) {
    try {
      const patrones = this._service.listarPatrones()
      res.json({ success: true, data: patrones })
    } catch (err) { next(err) }
  }

  /**
   * GET /patrones/buscar?symbol=X&pattern=streak-up&minLength=3
   *                     ?symbol=X&pattern=v-reversal&downDays=3&upDays=3&minMagnitude=0.02
   */
  async buscar(req, res, next) {
    try {
      const { symbol, pattern, ...rest } = req.query

      // Convertir parametros numericos del query (vienen como strings)
      const params = {}
      for (const [k, v] of Object.entries(rest)) {
        const n = Number(v)
        params[k] = Number.isNaN(n) ? v : n
      }

      const result = await this._service.detectar({ symbol, pattern, params })

      res.json({
        success: true,
        data: result,
        meta: {
          symbol,
          pattern,
          occurrencesCount: result.occurrencesCount,
          executionTimeMs:  result.executionTimeMs,
          timestamp:        new Date().toISOString(),
        },
      })
    } catch (err) { next(err) }
  }
}
