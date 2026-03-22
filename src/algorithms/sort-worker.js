/**
 * Worker Thread para ejecutar UN algoritmo de ordenamiento en un hilo independiente.
 *
 * Recibe via workerData:
 *   - algorithmPath: ruta absoluta al archivo .js del algoritmo
 *   - className:     nombre de la clase exportada (ej: 'QuickSort')
 *   - data:          arreglo de registros financieros (copia vía structured clone)
 *
 * Postea de vuelta:
 *   - { algorithm, executionTimeMs, error }
 */
import { workerData, parentPort } from 'worker_threads'
import { pathToFileURL } from 'url'

const { algorithmPath, className, data } = workerData

try {
  // Importar dinámicamente el algoritmo desde su ruta absoluta
  const mod = await import(pathToFileURL(algorithmPath).href)
  const AlgorithmClass = mod[className]

  if (!AlgorithmClass) {
    throw new Error(`Clase '${className}' no encontrada en ${algorithmPath}`)
  }

  const sorter = new AlgorithmClass()

  // data ya es una copia independiente (structured clone al crear el Worker)
  // No se necesita [...data] — _sort opera in-place sobre esta copia
  const start = performance.now()
  sorter._sort(data)
  const end = performance.now()

  parentPort.postMessage({
    algorithm:       sorter.name,
    executionTimeMs: parseFloat((end - start).toFixed(4)),
    error:           null,
  })
} catch (err) {
  parentPort.postMessage({
    algorithm:       className,
    executionTimeMs: null,
    error:           err.message,
  })
}
