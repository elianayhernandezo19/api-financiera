import { Router }              from 'express'
import { DocsController }      from './docs.controller.js'
import { algorithmRegistry }   from '../../algorithms/index.js'

const router     = Router()
const controller = new DocsController(algorithmRegistry)

// ── Endpoints del módulo de documentación ──────────────────────────────────

// Listar algoritmos documentados
router.get('/docs', (req, res, next) => controller.listar(req, res, next))

// Obtener documentación Markdown de un algoritmo específico
router.get('/docs/:algorithm', (req, res, next) => controller.obtener(req, res, next))

export default router
