import { DatosRepository } from './datos.repository.js'

/**
 * Servicio de lógica de negocio para datos crudos y top-volumen.
 *
 * SRP: transforma y valida los datos que vienen del repositorio.
 */
export class DatosService {

  constructor() {
    this._repo = new DatosRepository()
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
}
