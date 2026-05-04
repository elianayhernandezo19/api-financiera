import { SimilitudService } from './similitud.service.js'

/**
 * Controlador HTTP del módulo similitud (Req 2).
 * SRP: validar query params → delegar al service → responder JSON normalizado.
 */
export class SimilitudController {

  constructor() {
    this._service = new SimilitudService()
  }

  /** GET /similitud/activos */
  async listarActivos(req, res, next) {
    try {
      const symbols = await this._service.listarActivos()
      res.json({
        success: true,
        data:    symbols,
        meta:    { count: symbols.length, timestamp: new Date().toISOString() },
      })
    } catch (err) { next(err) }
  }

  /** GET /similitud/algoritmos */
  async listarAlgoritmos(req, res, next) {
    try {
      const algoritmos = this._service.listarAlgoritmos()
      res.json({ success: true, data: algoritmos })
    } catch (err) { next(err) }
  }

  /**
   * GET /similitud/comparar?a=ECOPETROL&b=ISA&metric=close|returns
   * Ejecuta los 4 algoritmos sobre las series alineadas.
   */
  async comparar(req, res, next) {
    try {
      const { a, b, metric } = req.query
      const result = await this._service.comparar({
        a, b,
        metric: metric === 'returns' ? 'returns' : 'close',
      })

      res.json({
        success: true,
        data:    result,
        meta: {
          n:         result.n,
          metric:    result.metric,
          algoritmos: result.resultados.length,
          timestamp: new Date().toISOString(),
        },
      })
    } catch (err) { next(err) }
  }
}
