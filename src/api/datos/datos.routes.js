import { Router }          from 'express'
import { DatosController } from './datos.controller.js'

const router     = Router()
const controller = new DatosController()

// ── Endpoints del módulo de datos ──────────────────────────────────────────

// Top 15 días con mayor volumen (DEBE ir antes de rutas genéricas)
router.get('/datos/top-volumen', (req, res, next) => controller.topVolumen(req, res, next))

// Registros crudos paginados
router.get('/datos', (req, res, next) => controller.listar(req, res, next))

export default router
