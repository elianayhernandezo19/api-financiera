import { createApp }    from './app.js'
import { serverConfig } from './config/server.config.js'
import { pool }         from './config/db.config.js'

/**
 * Punto de entrada del servidor.
 *
 * Responsabilidad única (SRP): solo orquesta el arranque —
 * verifica BD, crea la app y levanta el puerto HTTP.
 */
const startServer = async () => {
  try {
    // Verificar conexión a la base de datos antes de abrir el puerto
    // Permitir saltar la verificación en despliegues temporales/CI mediante SKIP_DB_CHECK=true
    if (process.env.SKIP_DB_CHECK === 'true') {
      console.log('⚠️ SKIP_DB_CHECK=true → se omite la verificación de conexión a la BD')
    } else {
      await pool.query('SELECT NOW()')
      console.log('✓ Conexión a base de datos establecida')
    }

    const app = createApp()

    app.listen(serverConfig.port, () => {
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
      console.log(`🚀 Servidor iniciado en puerto ${serverConfig.port}`)
      console.log(`📍 Entorno: ${serverConfig.env}`)
      console.log(`🔗 API: http://localhost:${serverConfig.port}${serverConfig.apiPrefix}`)
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    })

  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error.message)
    process.exit(1)
  }
}

startServer()
