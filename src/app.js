import express         from 'express'
import { serverConfig } from './config/server.config.js'
import { pool }         from './config/db.config.js'
import {
  errorHandler,
  notFoundHandler,
} from './middleware/errorHandler.js'

// ── Importar rutas ────────────────────────────────────────────────────────────
import { algoritmosRoutes } from './api/algoritmos/index.js'
import { datosRoutes }      from './api/datos/index.js'
import { docsRoutes }       from './api/docs/index.js'
import { sortRoutes }       from './api/sort/index.js'

/**
 * Fábrica de la aplicación Express.
 *
 * SRP: solo configura middlewares y registra rutas — no arranca el servidor.
 * OCP: agregar un nuevo módulo = una línea de import + una línea de app.use().
 * DIP: las rutas se inyectan como módulos independientes, sin acoplar la app a implementaciones concretas.
 *
 * @returns {import('express').Application}
 */
export const createApp = () => {
  const app = express()

  // ── Middlewares globales ──────────────────────────────────────────────────
  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))

  // ── CORS ─────────────────────────────────────────────────────────────────
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*')
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization')

    if (req.method === 'OPTIONS') return res.sendStatus(200)

    next()
  })

  // ── Ruta raíz ────────────────────────────────────────────────────────────
  // ── Health check ─────────────────────────────────────────────────────────
  // Usado por Render u orquestadores para verificar que la app y la BD responden.
  app.get('/healthz', async (req, res) => {
    // Si la verificación está explícitamente saltada, considerar healthy para despliegues iniciales
    if (process.env.SKIP_DB_CHECK === 'true') {
      return res.status(200).json({ status: 'ok', db: 'skipped' })
    }

    try {
      await pool.query('SELECT 1')
      return res.status(200).json({ status: 'ok', db: 'ok' })
    } catch (err) {
      return res.status(503).json({ status: 'unhealthy', error: err.message })
    }
  })

  app.get('/', (req, res) => {
    res.json({
      success: true,
      message:  'API de Análisis de Algoritmos — Datos Financieros',
      version:  '1.0.0',
      endpoints: {
        carrera:          `${serverConfig.apiPrefix}/algoritmos/carrera`,
        datos:            `${serverConfig.apiPrefix}/datos`,
        topVolumenOrd:    `${serverConfig.apiPrefix}/datos/top-volumen/ordenado`,
        sortExecute:      `${serverConfig.apiPrefix}/sort/execute`,
        docs:             `${serverConfig.apiPrefix}/docs/:algorithm`,
      },
    })
  })

  // ── Registro de rutas con prefijo ────────────────────────────────────────
  app.use(serverConfig.apiPrefix, algoritmosRoutes)
  app.use(serverConfig.apiPrefix, datosRoutes)
  app.use(serverConfig.apiPrefix, docsRoutes)
  app.use(serverConfig.apiPrefix, sortRoutes)

  // ── Manejo de rutas no encontradas (404) ─────────────────────────────────
  app.use(notFoundHandler)

  // ── Manejo global de errores ─────────────────────────────────────────────
  app.use(errorHandler)

  return app
}
