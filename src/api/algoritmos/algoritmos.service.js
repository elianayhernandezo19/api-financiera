import { AlgoritmosRepository } from './algoritmos.repository.js'

/**
 * Servicio de lógica de negocio para algoritmos de ordenamiento.
 *
 * SRP: orquesta la ejecución de algoritmos sobre los datos financieros.
 * DIP: recibe el registry (Map slug → Sorter) como dependencia inyectada.
 *
 * Flujo:
 *   1. Obtiene datos CRUDOS de la BD (sin ORDER BY) vía el repositorio.
 *   2. Selecciona el algoritmo correcto del registry (patrón Factory/Map).
 *   3. Delega a Sorter.execute() que mide el tiempo con performance.now().
 *   4. Retorna el resultado listo para el frontend.
 */
export class AlgoritmosService {

  constructor(registry) {
    this._registry = registry
    this._repo     = new AlgoritmosRepository()
  }

  /**
   * Lista los 12 algoritmos disponibles con su slug y complejidad.
   * @returns {Array<{ slug: string, nombre: string, complexity: Object }>}
   */
  listarAlgoritmos() {
    return [...this._registry.entries()].map(([slug, sorter]) => ({
      slug,
      nombre:     sorter.name,
      complexity: sorter.complexity,
    }))
  }

  /**
   * Ejecuta UN algoritmo de ordenamiento sobre los datos financieros.
   *
   * @param {string} slug   — identificador del algoritmo (ej: 'quicksort')
   * @param {string} [symbol] — símbolo del activo para filtrar (opcional)
   * @returns {Promise<{ algorithm, size, executionTimeMs, complexity, data }>}
   */
  async ejecutarAlgoritmo(slug, symbol) {
    const sorter = this._registry.get(slug)

    if (!sorter) {
      const err = new Error(`Algoritmo '${slug}' no encontrado`)
      err.statusCode = 404
      throw err
    }

    // Datos CRUDOS de la BD — sin ORDER BY
    const rawData = await this._repo.findAll(symbol)

    if (rawData.length === 0) {
      const err = new Error(
        symbol
          ? `No se encontraron registros para el símbolo '${symbol}'`
          : 'No se encontraron registros en stock_data'
      )
      err.statusCode = 404
      throw err
    }

    // Sorter.execute() clona, ordena in-place y mide con performance.now()
    const result = sorter.execute(rawData)

    return {
      algorithm:       result.algorithm,
      size:            result.size,
      executionTimeMs: result.executionTimeMs,
      complexity:      result.complexity,
      data:            result.sorted,
    }
  }

  /**
   * Ejecuta los 12 algoritmos y devuelve un resumen comparativo
   * ordenado por tiempo de ejecución (ASC) — listo para diagrama de barras.
   *
   * @returns {Promise<{ results: Array, meta: Object }>}
   */
  async benchmark() {
    const rawData = await this._repo.findAll()

    if (rawData.length === 0) {
      const err = new Error('No se encontraron registros en stock_data')
      err.statusCode = 404
      throw err
    }

    const results = []

    for (const [slug, sorter] of this._registry) {
      const result = sorter.execute(rawData)

      results.push({
        slug,
        nombre:          result.algorithm,
        executionTimeMs: result.executionTimeMs,
        size:            result.size,
        complexity:      result.complexity,
      })
    }

    // Ordenar de más rápido a más lento para el diagrama de barras
    results.sort((a, b) => a.executionTimeMs - b.executionTimeMs)

    return {
      results,
      meta: {
        n:               rawData.length,
        algorithmsCount: results.length,
        timestamp:       new Date().toISOString(),
      },
    }
  }

  /**
   * Carrera de los 12 algoritmos — optimizado para el frontend de visualización.
   *
   * Diferencias clave con benchmark():
   *   • El symbol es requerido → dataset más pequeño, respuesta más rápida.
   *   • NO devuelve los arrays de datos ordenados → respuesta ligera (solo tiempos).
   *   • Cada algoritmo recibe una copia independiente del array crudo:
   *     Sorter.execute() hace [...data] internamente, por lo que todos compiten
   *     contra exactamente el mismo snapshot desordenado original.
   *
   * @param {string} [symbol] — símbolo del activo (ej: 'ECOPETROL'). Si se omite, usa todo el dataset.
   * @returns {Promise<{ asset: string, dataSize: number, raceResults: Array }>}
   */
  async ejecutarCarrera(symbol) {
    // Una sola consulta a la BD para todos los algoritmos
    const rawData = await this._repo.findAll(symbol)

    if (rawData.length === 0) {
      const err = new Error(
        symbol
          ? `No se encontraron registros para el símbolo '${symbol}'`
          : 'No se encontraron registros en stock_data'
      )
      err.statusCode = 404
      throw err
    }

    const raceResults = []

    for (const [, sorter] of this._registry) {
      // execute() clona con [...data] antes de ordenar → rawData nunca se muta
      // → la carrera es justa: todos ordenan el mismo arreglo desordenado original
      try {
        const start = performance.now()
        sorter._sort([...rawData])
        const end   = performance.now()

        raceResults.push({
          algorithm:       sorter.name,
          executionTimeMs: parseFloat((end - start).toFixed(4)),
          error:           null,
        })
      } catch (algorithmErr) {
        // El fallo de un algoritmo no detiene la carrera
        raceResults.push({
          algorithm:       sorter.name,
          executionTimeMs: null,
          error:           algorithmErr.message,
        })
      }
    }

    // Clasificación: del más rápido al más lento
    raceResults.sort((a, b) => a.executionTimeMs - b.executionTimeMs)

    return {
      asset:       symbol ? symbol.toUpperCase() : 'ALL',
      dataSize:    rawData.length,
      raceResults,
    }
  }
}
