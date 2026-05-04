import { performance } from 'node:perf_hooks'
import { SimilitudRepository }   from './similitud.repository.js'
import { similarityRegistry, listSimilarityAlgorithms } from '../../algorithms/similarity/index.js'

/**
 * Servicio de similitud de series de tiempo (Requerimiento 2).
 *
 *  • Alinea las dos series por fecha (intersección bursátil).
 *  • Permite trabajar sobre PRECIOS o RENTABILIDADES diarias.
 *  • Ejecuta los 4 algoritmos y mide tiempo individual con perf_hooks.
 */
export class SimilitudService {

  constructor() {
    this._repo = new SimilitudRepository()
  }

  /** Lista de tickers disponibles para comparar. */
  listarActivos() { return this._repo.listSymbols() }

  /** Metadatos de los 4 algoritmos (fórmula, complejidad…) */
  listarAlgoritmos() { return listSimilarityAlgorithms() }

  /**
   * Calcula r_t = (P_t − P_{t−1}) / P_{t−1}
   * — vector de rendimientos diarios; pierde un punto al inicio.
   */
  _retornos(serie) {
    const out = new Array(Math.max(0, serie.length - 1))
    for (let i = 1; i < serie.length; i++) {
      out[i - 1] = (serie[i] - serie[i - 1]) / serie[i - 1]
    }
    return out
  }

  /**
   * Compara dos activos con todos los algoritmos.
   *
   * @param {object} opt
   * @param {string} opt.a — símbolo A
   * @param {string} opt.b — símbolo B
   * @param {'close'|'returns'} [opt.metric='close']
   *        - 'close'   → usa la serie de precios de cierre
   *        - 'returns' → usa el vector de rendimientos diarios
   */
  async comparar({ a, b, metric = 'close' }) {
    if (!a || !b) throw Object.assign(new Error('Parámetros "a" y "b" requeridos.'), { statusCode: 400 })
    if (a === b)  throw Object.assign(new Error('Los activos deben ser distintos.'), { statusCode: 400 })

    const aligned = await this._repo.getAlignedSeries(a, b)
    if (aligned.dates.length < 2) {
      throw Object.assign(
        new Error(
          `${a} y ${b} no tienen fechas en comun en el dataset. ` +
          `Esto pasa cuando uno (o ambos) tiene poco historial o sus periodos no se superponen. ` +
          `Prueba con combinaciones de larga historia, p.ej. VOO vs SPY o ECOPETROL vs ISA.`
        ),
        { statusCode: 404 }
      )
    }

    let serieA = aligned.a
    let serieB = aligned.b
    let dates  = aligned.dates

    if (metric === 'returns') {
      serieA = this._retornos(serieA)
      serieB = this._retornos(serieB)
      dates  = dates.slice(1)   // los retornos pierden la primera fecha
    }

    // Ejecutar los 4 algoritmos midiendo el tiempo individual
    const resultados = []
    for (const alg of similarityRegistry.values()) {
      const t0 = performance.now()
      let value, error = null
      try {
        value = alg.compute(serieA, serieB)
      } catch (e) {
        error = e.message
        value = null
      }
      const t1 = performance.now()

      resultados.push({
        id:               alg.id,
        name:             alg.name,
        value,
        executionTimeMs:  +(t1 - t0).toFixed(4),
        complexity:       alg.complexity,
        formula:          alg.formula,
        description:      alg.description,
        error,
      })
    }

    return {
      activos: { a, b },
      metric,
      n:       serieA.length,
      series: {
        dates,
        a: serieA,
        b: serieB,
      },
      resultados,
    }
  }
}
