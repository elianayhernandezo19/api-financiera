import dotenv from 'dotenv'

dotenv.config()

/**
 * Configuración centralizada del servidor.
 *
 * Responsabilidad única (SRP): solo gestiona parámetros del servidor HTTP.
 * Todos los módulos obtienen la config desde aquí — no leen process.env directamente.
 */
class ServerConfig {
  constructor() {
    this.port       = Number(process.env.PORT)    || 3000
    this.env        = process.env.NODE_ENV         || 'development'
    this.apiPrefix  = process.env.API_PREFIX       || '/api/v1'
  }

  get isDevelopment() {
    return this.env === 'development'
  }

  get isProduction() {
    return this.env === 'production'
  }
}

export const serverConfig = new ServerConfig()
