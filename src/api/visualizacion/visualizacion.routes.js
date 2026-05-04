import { Router } from 'express'
import { VisualizacionController } from './visualizacion.controller.js'

const router     = Router()
const controller = new VisualizacionController()

// -- Endpoints del modulo Visualizacion (Req 4) --

router.get('/visualizacion/activos',     (req, res, next) => controller.listarActivos(req, res, next))
router.get('/visualizacion/correlacion', (req, res, next) => controller.matriz(req, res, next))
router.get('/visualizacion/velas',       (req, res, next) => controller.velas(req, res, next))

export default router
