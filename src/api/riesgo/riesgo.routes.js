import { Router } from 'express'
import { RiesgoController } from './riesgo.controller.js'

const router     = Router()
const controller = new RiesgoController()

router.get('/riesgo/clasificacion',   (req, res, next) => controller.clasificacion(req, res, next))
router.get('/riesgo/activo/:symbol',  (req, res, next) => controller.detalleActivo(req, res, next))

export default router
