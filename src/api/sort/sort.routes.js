import { Router }              from 'express'
import { SortController }      from './sort.controller.js'
import { algorithmRegistry }   from '../../algorithms/index.js'

const router     = Router()
const controller = new SortController(algorithmRegistry)

// ── Endpoint del módulo de ejecución (Laboratorio) ─────────────────────────

// Ejecutar un algoritmo sobre datos financieros
// Body: { algorithm: "quicksort", symbol: "ECOPETROL" }
router.post('/sort/execute', (req, res, next) => controller.ejecutar(req, res, next))

export default router
