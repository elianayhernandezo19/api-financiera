/**
 * Clase base abstracta para todos los algoritmos de ordenamiento.
 *
 * Principios SOLID aplicados:
 *   - Single Responsibility: cada subclase implementa UN solo algoritmo.
 *   - Open/Closed: se pueden agregar nuevos algoritmos sin modificar esta clase.
 *   - Liskov Substitution: cualquier Sorter puede usarse donde se espera un Sorter.
 *
 * Criterio de ordenamiento (comparador por defecto):
 *   1. Fecha de cotización (ascendente).
 *   2. Precio de cierre   (ascendente) — desempate.
 */
export class Sorter {
  /** Nombre legible del algoritmo (para respuestas de la API) */
  get name() {
    return this.constructor.name
  }

  /** Complejidad Big-O teórica del algoritmo */
  get complexity() {
    return { best: '—', average: '—', worst: '—', space: '—' }
  }

  /**
   * Comparador por defecto: fecha ASC → close ASC.
   * Retorna negativo si a < b, positivo si a > b, 0 si iguales.
   */
  compare(a, b) {
    const dateA = new Date(a.date)
    const dateB = new Date(b.date)

    if (dateA < dateB) return -1
    if (dateA > dateB) return 1

    return (a.close ?? 0) - (b.close ?? 0)
  }

  /**
   * Intercambia dos elementos de un arreglo en las posiciones i, j.
   */
  swap(arr, i, j) {
    const temp = arr[i]
    arr[i] = arr[j]
    arr[j] = temp
  }

  /**
   * Método plantilla: clona los datos, mide el tiempo y delega al algoritmo concreto.
   * @param {Array<Object>} data  — registros crudos de la BD.
   * @returns {{ sorted: Array, executionTimeMs: number, algorithm: string, size: number, complexity: Object }}
   */
  execute(data) {
    const arr = [...data]
    const start = performance.now()
    this._sort(arr)
    const end = performance.now()

    return {
      algorithm: this.name,
      size: arr.length,
      executionTimeMs: parseFloat((end - start).toFixed(4)),
      complexity: this.complexity,
      sorted: arr,
    }
  }

  /**
   * Método que CADA subclase DEBE implementar.
   * Ordena el arreglo **in-place** usando this.compare() y this.swap().
   * @param {Array<Object>} arr — arreglo mutable a ordenar.
   */
  _sort(arr) {
    throw new Error(`La subclase ${this.name} debe implementar _sort(arr)`)
  }
}
