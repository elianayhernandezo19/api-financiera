import { RiesgoService } from './riesgo.service.js'

/**
 * Controlador HTTP del modulo Riesgo (Req 3 parte 2).
 */
export class RiesgoController {

  constructor() {
    this._service = new RiesgoService()
  }

  /**
   * GET /riesgo/clasificacion?minDays=100&order=desc
   */
  async clasificacion(req, res, next) {
    try {
      const minDays = Math.max(parseInt(req.query.minDays, 10) || 100, 2)
      const order   = req.query.order === 'asc' ? 'asc' : 'desc'

      const result = await this._service.clasificacion({ minDays, order })

      res.json({
        success: true,
        data: result,
        meta: {
          minDays,
          order,
          totalAssets:      result.totalAssets,
          executionTimeMs:  result.executionTimeMs,
          timestamp:        new Date().toISOString(),
        },
      })
    } catch (err) { next(err) }
  }

  /**
   * GET /riesgo/activo/:symbol
   */
  async detalleActivo(req, res, next) {
    try {
      const result = await this._service.detalleActivo(req.params.symbol)
      res.json({ success: true, data: result })
    } catch (err) { next(err) }
  }
}
