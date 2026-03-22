import { Router }          from 'express'
import { DatosController } from './datos.controller.js'
import { algorithmRegistry } from '../../algorithms/index.js'

const router     = Router()
const controller = new DatosController(algorithmRegistry)

// ── Endpoints del módulo de datos ──────────────────────────────────────────

// Top 15 días con mayor volumen — ordenados ASC por fecha con PigeonholeSort
router.get('/datos/top-volumen/ordenado', (req, res, next) => controller.topVolumenOrdenado(req, res, next))

// Top 15 días con mayor volumen (DEBE ir antes de rutas genéricas)
router.get('/datos/top-volumen', (req, res, next) => controller.topVolumen(req, res, next))

// Registros crudos paginados
router.get('/datos', (req, res, next) => controller.listar(req, res, next))

export default router
