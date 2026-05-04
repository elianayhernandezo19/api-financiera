import { performance } from 'node:perf_hooks'
import { PatronesRepository }       from './patrones.repository.js'
import { patternRegistry, listPatterns } from '../../algorithms/patterns/index.js'

/**
 * Service del modulo Patrones (Req 3 parte 1).
 *
 * Carga la serie de cierre de un activo y aplica el detector solicitado,
 * midiendo tiempo de ejecucion del algoritmo.
 */
export class PatronesService {

  constructor() {
    this._repo = new PatronesRepository()
  }

  listarActivos()    { return this._repo.listSymbols() }
  listarPatrones()   { return listPatterns() }

  /**
   * Aplica un detector de patrones a un activo.
   *
   * @param {object} opt
   * @param {string} opt.symbol     ticker del activo
   * @param {string} opt.pattern    id del patron en el registry
   * @param {object} [opt.params]   parametros opcionales del detector
   */
  async detectar({ symbol, pattern, params = {} }) {
    if (!symbol)  throw Object.assign(new Error('Parametro symbol requerido.'),  { statusCode: 400 })
    if (!pattern) throw Object.assign(new Error('Parametro pattern requerido.'), { statusCode: 400 })

    const detector = patternRegistry.get(pattern)
    if (!detector) {
      throw Object.assign(new Error(`Patron desconocido: ${pattern}`), { statusCode: 404 })
    }

    const series = await this._repo.getCloseSeries(symbol)
    if (series.closes.length < 2) {
      throw Object.assign(
        new Error(`No hay datos suficientes para ${symbol}.`),
        { statusCode: 404 }
      )
    }

    const t0 = performance.now()
    const occurrences = detector.detect(series.closes, series.dates, params)
    const t1 = performance.now()

    return {
      symbol,
      pattern: {
        id:               detector.id,
        name:             detector.name,
        description:      detector.description,
        formalDefinition: detector.formalDefinition,
        complexity:       detector.complexity,
        parameters:       detector.parameters,
      },
      paramsUsed:       params,
      seriesSize:       series.closes.length,
      occurrencesCount: occurrences.length,
      occurrences,
      executionTimeMs:  +(t1 - t0).toFixed(4),
      // serie completa (para que el frontend pueda graficar y resaltar)
      series: {
        dates:  series.dates,
        closes: series.closes,
      },
    }
  }
}
