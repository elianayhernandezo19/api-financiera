import { serverConfig } from '../config/server.config.js'

/**
 * Clase que encapsula la lógica de manejo global de errores HTTP.
 *
 * SRP: responsable únicamente de interceptar y formatear errores Express.
 * OCP: el formato de respuesta puede extenderse subclasificando sin modificar esta clase.
 */
class ErrorHandler {
  /**
   * Middleware para rutas no encontradas (404).
   * Registrar al final del stack, antes del manejador de errores.
   */
  notFound(req, res, next) {
    const error = new Error(`Ruta no encontrada: ${req.originalUrl}`)
    error.statusCode = 404
    next(error)
  }

  /**
   * Middleware global de errores (firma de 4 parámetros requerida por Express).
   * Distingue errores operacionales de errores de programación.
   */
  // eslint-disable-next-line no-unused-vars
  handle(err, req, res, next) {
    const statusCode = err.statusCode ?? err.status ?? 500
    const message    = err.message || 'Error interno del servidor'

    const body = {
      success: false,
      statusCode,
      message,
    }

    // En desarrollo incluir el stack trace para depuración
    if (serverConfig.isDevelopment) {
      body.stack = err.stack
    }

    res.status(statusCode).json(body)
  }
}

const handler = new ErrorHandler()

// Exportar como funciones enlazadas para que Express las use directamente
export const notFoundHandler = handler.notFound.bind(handler)
export const errorHandler    = handler.handle.bind(handler)
