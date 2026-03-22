import { Router }              from 'express'
import { AlgoritmosController } from './algoritmos.controller.js'
import { algorithmRegistry }    from '../../algorithms/index.js'

const router     = Router()
const controller = new AlgoritmosController(algorithmRegistry)

// ── Endpoints del módulo de algoritmos ─────────────────────────────────────

// Listar los 12 algoritmos disponibles con sus complejidades
router.get('/algoritmos', (req, res, next) => controller.listar(req, res, next))

// Ejecutar un algoritmo (desde el frontend con body)
// Body: { algorithm: "quicksort", symbol?: "ECOPETROL" }
router.post('/algoritmos/ejecutar', (req, res, next) => controller.ejecutar(req, res, next))

// Carrera paralela de los 12 algoritmos — Worker Threads (solo tiempos, sin datos ordenados)
// Query: ?symbol=ECOPETROL (opcional)
router.get('/algoritmos/carrera', (req, res, next) => controller.carrera(req, res, next))

// Benchmark: ejecutar los 12 y devolver resumen para diagrama de barras
// DEBE ir antes de /:slug para evitar colisión con el param dinámico
router.get('/algoritmos/benchmark', (req, res, next) => controller.benchmark(req, res, next))

// Ejecutar un algoritmo por slug de URL (alternativa GET)
router.get('/algoritmos/:slug', (req, res, next) => controller.ejecutarPorSlug(req, res, next))

export default router
