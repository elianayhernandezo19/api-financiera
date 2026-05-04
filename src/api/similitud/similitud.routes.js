import { Router } from 'express'
import { SimilitudController } from './similitud.controller.js'

const router     = Router()
const controller = new SimilitudController()

// ── Endpoints del módulo de similitud (Req 2) ─────────────────────────────

// Lista de tickers disponibles para comparar
router.get('/similitud/activos',    (req, res, next) => controller.listarActivos(req, res, next))

// Metadatos de los 4 algoritmos (fórmula, complejidad, descripción)
router.get('/similitud/algoritmos', (req, res, next) => controller.listarAlgoritmos(req, res, next))

// Comparar dos activos: ?a=ECOPETROL&b=ISA&metric=close|returns
router.get('/similitud/comparar',   (req, res, next) => controller.comparar(req, res, next))

export default router
