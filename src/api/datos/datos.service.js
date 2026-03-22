import { DatosRepository } from './datos.repository.js'

/**
 * Servicio de lógica de negocio para datos crudos y top-volumen.
 *
 * SRP: transforma y valida los datos que vienen del repositorio.
 * DIP: recibe el registry como dependencia para acceder a los algoritmos de ordenamiento.
 */
export class DatosService {

  constructor(registry) {
    this._repo     = new DatosRepository()
    this._registry = registry
  }

  /**
   * Obtiene registros paginados de stock_data.
   * @param {number} limit
   * @param {number} offset
   * @returns {Promise<{ rows: Array, total: number }>}
   */
  async listar(limit, offset) {
    const safeLimit  = Math.min(Math.max(parseInt(limit, 10)  || 100, 1), 1000)
    const safeOffset = Math.max(parseInt(offset, 10) || 0, 0)

    const [rows, total] = await Promise.all([
      this._repo.findAll(safeLimit, safeOffset),
      this._repo.count(),
    ])

    return { rows, total }
  }

  /**
   * Los 15 días con mayor volumen de negociación.
   * @returns {Promise<Array>}
   */
  async topVolumen() {
    return this._repo.findTopVolumen()
  }

  /**
   * Los 15 días con mayor volumen, ordenados de forma ascendente por fecha
   * usando el algoritmo más rápido según el benchmark: PigeonholeSort.
   *
   * Flujo:
   *   1. Se obtienen los 15 registros con mayor volumen desde la BD.
   *   2. PigeonholeSort los ordena in-place por fecha (clave = días desde epoch).
   *   3. Se devuelven los datos ordenados + métricas de rendimiento del algoritmo.
   *
   * @returns {Promise<{ sorted, algorithm, executionTimeMs, complexity, size }>}
   */
  async topVolumenOrdenado() {
    const rawData = await this._repo.findTopVolumen()

    const sorter = this._registry.get('pigeonholesort')
    const result = sorter.execute(rawData)

    return {
      sorted:          result.sorted,
      algorithm:       result.algorithm,
      executionTimeMs: result.executionTimeMs,
      complexity:      result.complexity,
      size:            result.size,
    }
  }
}
