import { VisualizacionService } from './visualizacion.service.js'

/**
 * Controlador HTTP del modulo Visualizacion (Req 4).
 */
export class VisualizacionController {

  constructor() {
    this._service = new VisualizacionService()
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

  /**
   * GET /visualizacion/correlacion?symbols=A,B,C&metric=close|returns
   */
  async matriz(req, res, next) {
    try {
      const symbols = (req.query.symbols || '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)
      const metric  = req.query.metric === 'returns' ? 'returns' : 'close'

      const result = await this._service.matrizCorrelacion({ symbols, metric })

      res.json({
        success: true,
        data: result,
        meta: {
          symbols:        result.labels,
          n:              result.n,
          metric:         result.metric,
          executionTimeMs: result.executionTimeMs,
          timestamp:      new Date().toISOString(),
        },
      })
    } catch (err) { next(err) }
  }

  /**
   * GET /visualizacion/velas?symbol=X&sma=20,50&limit=250
   */
  async velas(req, res, next) {
    try {
      const symbol = req.query.symbol
      const smaArg = (req.query.sma || '20,50').split(',')
                       .map(s => parseInt(s.trim(), 10))
                       .filter(Number.isFinite)
      const limit  = Math.max(parseInt(req.query.limit, 10) || 250, 10)

      const result = await this._service.velasConSMA({
        symbol,
        smaWindows: smaArg,
        limit,
      })

      res.json({
        success: true,
        data: result,
        meta: {
          symbol,
          n:               result.n,
          smaWindows:      result.smas.map(s => s.window),
          executionTimeMs: result.executionTimeMs,
          timestamp:       new Date().toISOString(),
        },
      })
    } catch (err) { next(err) }
  }
}
