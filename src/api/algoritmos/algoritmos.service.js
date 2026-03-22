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
 * SRP: orquesta la carrera paralela de algoritmos sobre los datos financieros.
 * DIP: recibe el registry (Map slug → Sorter) como dependencia inyectada.
 */
export class AlgoritmosService {

  constructor(registry) {
    this._registry = registry
    this._repo     = new AlgoritmosRepository()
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
