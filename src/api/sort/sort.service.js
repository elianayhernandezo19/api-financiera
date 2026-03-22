import { SortRepository } from './sort.repository.js'

/**
 * Servicio de ejecución individual de algoritmos — "El Laboratorio".
 *
 * SRP: orquesta la ejecución de UN algoritmo sobre datos financieros
 *      y devuelve el dataset completo ordenado + métricas.
 * DIP: recibe el registry (Map slug → Sorter) como dependencia inyectada.
 *
 * Flujo:
 *   1. Obtiene datos CRUDOS de la BD (sin ORDER BY) vía el repositorio.
 *   2. Selecciona el algoritmo correcto del registry.
 *   3. Delega a Sorter.execute() que mide el tiempo con performance.now().
 *   4. Retorna el resultado con el array completo ordenado.
 */
export class SortService {

  constructor(registry) {
    this._registry = registry
    this._repo     = new SortRepository()
  }

  /**
   * Ejecuta un algoritmo de ordenamiento sobre los datos financieros.
   *
   * A diferencia del benchmark/carrera, este método SÍ devuelve
   * el arreglo completo con todos los registros ya ordenados
   * (la paginación se maneja en el frontend).
   *
   * @param {string} slug   — identificador del algoritmo (ej: 'quicksort')
   * @param {string} [symbol] — símbolo del activo (ej: 'ECOPETROL')
   * @returns {Promise<{ algorithm, executionTimeMs, totalRecords, data }>}
   */
  async ejecutar(slug, symbol) {
    const sorter = this._registry.get(slug)

    if (!sorter) {
      const err = new Error(`Algoritmo '${slug}' no encontrado`)
      err.statusCode = 404
      throw err
    }

    // Datos CRUDOS de la BD — sin ORDER BY
    const rawData = symbol
      ? await this._repo.findBySymbol(symbol)
      : await this._repo.findAll()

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
      executionTimeMs: result.executionTimeMs,
      totalRecords:    result.size,
      complexity:      result.complexity,
      data:            result.sorted,
    }
  }
}
