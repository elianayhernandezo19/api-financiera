import { Router }              from 'express'
import { AlgoritmosController } from './algoritmos.controller.js'
import { algorithmRegistry }    from '../../algorithms/index.js'

const router     = Router()
const controller = new AlgoritmosController(algorithmRegistry)

// ── Endpoints del módulo de algoritmos ─────────────────────────────────────

// Carrera paralela de los 12 algoritmos — Worker Threads (solo tiempos, sin datos ordenados)
// Query: ?symbol=ECOPETROL (opcional)
router.get('/algoritmos/carrera', (req, res, next) => controller.carrera(req, res, next))

export default router
