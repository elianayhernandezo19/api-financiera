import { Worker }              from 'worker_threads'
import { fileURLToPath }       from 'url'
import path                    from 'path'
import os                      from 'os'
import { AlgoritmosRepository } from './algoritmos.repository.js'

const __filename     = fileURLToPath(import.meta.url)
const __dirname      = path.dirname(__filename)
const WORKER_PATH    = path.resolve(__dirname, '../../algorithms/sort-worker.js')
const ALGORITHMS_DIR = path.resolve(__dirname, '../../algorithms')
const TIMEOUT_MS     = 60_000 // 60 s — si un algoritmo tarda más, se mata el hilo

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

    // Ejecutar cada algoritmo en un Worker Thread con timeout
    // para no bloquear el hilo principal y poder matar los lentos
    for (const [slug, sorter] of this._registry) {
      const algorithmPath = path.resolve(ALGORITHMS_DIR, slug, `${sorter.name}.js`)

      const result = await new Promise((resolve) => {
        const worker = new Worker(WORKER_PATH, {
          workerData: { algorithmPath, className: sorter.name, data: rawData },
        })

        let settled = false
        const timer = setTimeout(() => {
          if (settled) return
          settled = true
          worker.terminate()
          console.log(`  ⏰ ${sorter.name.padEnd(22)} TIMEOUT (>${TIMEOUT_MS / 1000}s)`)
          resolve({
            algorithm:       sorter.name,
            executionTimeMs: TIMEOUT_MS,
            error:           `TIMEOUT (>${TIMEOUT_MS / 1000}s)`,
          })
        }, TIMEOUT_MS)

        worker.on('message', (msg) => {
          if (settled) return
          settled = true
          clearTimeout(timer)
          resolve(msg)
        })

        worker.on('error', (err) => {
          if (settled) return
          settled = true
          clearTimeout(timer)
          resolve({ algorithm: sorter.name, executionTimeMs: null, error: err.message })
        })
      })

      results.push({
        slug,
        nombre:          result.algorithm,
        executionTimeMs: result.executionTimeMs,
        size:            rawData.length,
        complexity:      sorter.complexity,
        error:           result.error || null,
      })
    }

    // Ordenar de más rápido a más lento para el diagrama de barras
    results.sort((a, b) => (a.executionTimeMs ?? Infinity) - (b.executionTimeMs ?? Infinity))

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
   * Carrera paralela de los 12 algoritmos usando Worker Threads.
   *
   * Cada algoritmo se ejecuta en un hilo independiente del sistema operativo,
   * aprovechando los múltiples núcleos de la CPU para correr en verdadero
   * paralelismo (no concurrencia — paralelismo real).
   *
   * Flujo:
   *   1. Una sola consulta a la BD (snapshot justo).
   *   2. Se crean 12 Worker Threads — cada uno recibe una copia del array
   *      vía structured clone (cada hilo trabaja en memoria independiente).
   *   3. Los resultados llegan conforme terminan — se loguean en tiempo real.
   *   4. Se retorna el ranking ordenado por tiempo de ejecución.
   *
   * @param {string} [symbol] — símbolo del activo (ej: 'ECOPETROL')
   * @returns {Promise<Object>} — resultado de la carrera con tiempos y ranking
   */
  async ejecutarCarrera(symbol) {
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

    const asset           = symbol ? symbol.toUpperCase() : 'ALL'
    const cpuCores        = os.cpus().length
    const totalAlgorithms = this._registry.size
    const startTime       = performance.now()
    let finishOrder       = 0

    // ── Log: encabezado de carrera ─────────────────────────────────────────
    console.log('')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log(`🏁 CARRERA DE ALGORITMOS — ${asset}`)
    console.log(`   📊 Dataset: ${rawData.length.toLocaleString()} registros`)
    console.log(`   🧵 Hilos:   ${totalAlgorithms} Worker Threads`)
    console.log(`   💻 CPU:     ${cpuCores} núcleos disponibles`)
    console.log(`   🕐 Inicio:  ${new Date().toISOString()}`)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

    // ── Crear un Worker Thread por cada algoritmo ──────────────────────────
    const promises = [...this._registry.entries()].map(([slug, sorter]) => {
      const algorithmPath = path.resolve(ALGORITHMS_DIR, slug, `${sorter.name}.js`)

      return new Promise((resolve) => {
        const worker = new Worker(WORKER_PATH, {
          workerData: { algorithmPath, className: sorter.name, data: rawData },
        })

        // ── Timeout: matar el hilo si tarda más de TIMEOUT_MS ──────────────
        let settled = false
        const timer = setTimeout(() => {
          if (settled) return
          settled = true
          worker.terminate()
          finishOrder++
          const pos = finishOrder
          console.log(`  ⏰ ${String(pos).padStart(2)}.  ${sorter.name.padEnd(22)}    TIMEOUT (>${TIMEOUT_MS / 1000}s)`)
          resolve({
            algorithm:       sorter.name,
            executionTimeMs: TIMEOUT_MS,
            error:           `TIMEOUT (>${TIMEOUT_MS / 1000}s)`,
            position:        pos,
          })
        }, TIMEOUT_MS)

        worker.on('message', (result) => {
          if (settled) return
          settled = true
          clearTimeout(timer)
          finishOrder++
          const pos   = finishOrder
          const medal = pos === 1 ? '🥇' : pos === 2 ? '🥈' : pos === 3 ? '🥉' : '  '
          const timeStr = result.executionTimeMs !== null
            ? `${result.executionTimeMs.toFixed(4).padStart(12)} ms`
            : '        ERROR'
          console.log(`  ${medal} ${String(pos).padStart(2)}.  ${result.algorithm.padEnd(22)} ${timeStr}`)
          resolve({ ...result, position: pos })
        })

        worker.on('error', (err) => {
          if (settled) return
          settled = true
          clearTimeout(timer)
          finishOrder++
          const pos = finishOrder
          console.log(`  ❌ ${String(pos).padStart(2)}.  ${sorter.name.padEnd(22)}        ERROR: ${err.message}`)
          resolve({ algorithm: sorter.name, executionTimeMs: null, error: err.message, position: pos })
        })
      })
    })

    // Esperar a que todos los hilos terminen
    const results   = await Promise.all(promises)
    const wallClock = parseFloat((performance.now() - startTime).toFixed(4))

    // ── Log: resumen final ─────────────────────────────────────────────────
    const successful = results
      .filter(r => r.executionTimeMs !== null)
      .sort((a, b) => a.executionTimeMs - b.executionTimeMs)

    const fastest = successful[0]
    const slowest = successful[successful.length - 1]

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log(`✅ Carrera finalizada en ${wallClock.toFixed(4)} ms (wall-clock)`)
    if (fastest) console.log(`   🚀 Más rápido: ${fastest.algorithm} (${fastest.executionTimeMs} ms)`)
    if (slowest) console.log(`   🐌 Más lento:  ${slowest.algorithm} (${slowest.executionTimeMs} ms)`)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('')

    // Ordenar por tiempo de ejecución para la respuesta JSON
    const raceResults = results
      .map(({ algorithm, executionTimeMs, error, position }) => ({
        position,
        algorithm,
        executionTimeMs,
        error,
      }))
      .sort((a, b) => (a.executionTimeMs ?? Infinity) - (b.executionTimeMs ?? Infinity))

    return {
      asset,
      dataSize:    rawData.length,
      mode:        'parallel',
      threads:     totalAlgorithms,
      cpuCores,
      wallClockMs: wallClock,
      raceResults,
    }
  }
}
