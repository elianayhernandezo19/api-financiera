import express         from 'express'
import { serverConfig } from './config/server.config.js'
import {
  errorHandler,
  notFoundHandler,
} from './middleware/errorHandler.js'

// -- Importar rutas --
import { algoritmosRoutes }    from './api/algoritmos/index.js'
import { datosRoutes }         from './api/datos/index.js'
import { docsRoutes }          from './api/docs/index.js'
import { sortRoutes }          from './api/sort/index.js'
import { similitudRoutes }     from './api/similitud/index.js'
import { patronesRoutes }      from './api/patrones/index.js'
import { riesgoRoutes }        from './api/riesgo/index.js'
import { visualizacionRoutes } from './api/visualizacion/index.js'

/**
 * Fabrica de la aplicacion Express.
 *
 * SRP: solo configura middlewares y registra rutas - no arranca el servidor.
 * OCP: agregar un nuevo modulo = una linea de import + una linea de app.use().
 * DIP: las rutas se inyectan como modulos independientes.
 */
export const createApp = () => {
  const app = express()

  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))

  // -- CORS --
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*')
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization')
    if (req.method === 'OPTIONS') return res.sendStatus(200)
    next()
  })

  // -- Ruta raiz --
  app.get('/', (req, res) => {
    res.json({
      success: true,
      message:  'API de Analisis de Algoritmos - Datos Financieros',
      version:  '1.0.0',
      endpoints: {
        carrera:                     `${serverConfig.apiPrefix}/algoritmos/carrera`,
        datos:                       `${serverConfig.apiPrefix}/datos`,
        topVolumenOrd:               `${serverConfig.apiPrefix}/datos/top-volumen/ordenado`,
        sortExecute:                 `${serverConfig.apiPrefix}/sort/execute`,
        docs:                        `${serverConfig.apiPrefix}/docs/:algorithm`,
        similitudActivos:            `${serverConfig.apiPrefix}/similitud/activos`,
        similitudAlgoritmos:         `${serverConfig.apiPrefix}/similitud/algoritmos`,
        similitudComparar:           `${serverConfig.apiPrefix}/similitud/comparar?a=X&b=Y&metric=close|returns`,
        patronesActivos:             `${serverConfig.apiPrefix}/patrones/activos`,
        patronesDisponibles:         `${serverConfig.apiPrefix}/patrones/disponibles`,
        patronesBuscar:              `${serverConfig.apiPrefix}/patrones/buscar?symbol=X&pattern=streak-up&minLength=3`,
        riesgoClasificacion:         `${serverConfig.apiPrefix}/riesgo/clasificacion?minDays=100&order=desc`,
        riesgoActivo:                `${serverConfig.apiPrefix}/riesgo/activo/:symbol`,
        visualizacionActivos:        `${serverConfig.apiPrefix}/visualizacion/activos`,
        visualizacionCorrelacion:    `${serverConfig.apiPrefix}/visualizacion/correlacion?symbols=A,B,C&metric=close`,
        visualizacionVelas:          `${serverConfig.apiPrefix}/visualizacion/velas?symbol=X&sma=20,50&limit=250`,
      },
    })
  })

  // -- Registro de rutas con prefijo --
  app.use(serverConfig.apiPrefix, algoritmosRoutes)
  app.use(serverConfig.apiPrefix, datosRoutes)
  app.use(serverConfig.apiPrefix, docsRoutes)
  app.use(serverConfig.apiPrefix, sortRoutes)
  app.use(serverConfig.apiPrefix, similitudRoutes)
  app.use(serverConfig.apiPrefix, patronesRoutes)
  app.use(serverConfig.apiPrefix, riesgoRoutes)
  app.use(serverConfig.apiPrefix, visualizacionRoutes)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
