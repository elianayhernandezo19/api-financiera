import { DocsService } from './docs.service.js'

/**
 * Controlador HTTP para el módulo de documentación de algoritmos.
 *
 * SRP: valida parámetros de la request, delega al DocsService, devuelve JSON.
 * DIP: recibe el registry como dependencia inyectada.
 */
export class DocsController {

  constructor(registry) {
    this._service = new DocsService(registry)
  }

  /**
   * GET /docs
   * Lista los algoritmos que tienen documentación disponible.
   */
  async listar(req, res, next) {
    try {
      const data = this._service.listarDocumentados()

      res.json({
        success: true,
        data,
        meta: { total: data.length },
      })
    } catch (err) {
      next(err)
    }
  }

  /**
   * GET /docs/:algorithm
   * Devuelve el contenido Markdown del README.md del algoritmo solicitado.
   */
  async obtener(req, res, next) {
    try {
      const { algorithm } = req.params
      const slug = algorithm.toLowerCase().replace(/-/g, '')

      const result = await this._service.obtenerDocumentacion(slug)

      res.json({
        success: true,
        data: {
          algorithm: result.slug,
          nombre:    result.nombre,
          content:   result.content,
        },
        meta: {
          timestamp: new Date().toISOString(),
        },
      })
    } catch (err) {
      next(err)
    }
  }
}
