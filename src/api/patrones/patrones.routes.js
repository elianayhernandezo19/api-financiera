import { Router } from 'express'
import { PatronesController } from './patrones.controller.js'

const router     = Router()
const controller = new PatronesController()

// -- Endpoints del modulo Patrones (Req 3) --

router.get('/patrones/activos',     (req, res, next) => controller.listarActivos(req, res, next))
router.get('/patrones/disponibles', (req, res, next) => controller.listarPatrones(req, res, next))
router.get('/patrones/buscar',      (req, res, next) => controller.buscar(req, res, next))

export default router
