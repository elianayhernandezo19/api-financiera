import { readFile } from 'fs/promises'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { algorithmRegistry } from '../../algorithms/index.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname  = dirname(__filename)

/**
 * Servicio de documentación de algoritmos.
 *
 * SRP: lee y devuelve el contenido Markdown del README.md
 *      que vive dentro de cada carpeta de algoritmo.
 *
 * Ruta base: src/algorithms/<slug>/README.md
 */
export class DocsService {

  constructor(registry) {
    this._registry    = registry
    this._algorithmsDir = resolve(__dirname, '../../algorithms')
  }

  /**
   * Lista los algoritmos que tienen documentación disponible.
   * @returns {Array<{ slug: string, nombre: string }>}
   */
  listarDocumentados() {
    return [...this._registry.entries()].map(([slug, sorter]) => ({
      slug,
      nombre: sorter.name,
    }))
  }

  /**
   * Lee el README.md de un algoritmo y devuelve su contenido en texto plano.
   *
   * @param {string} slug — identificador del algoritmo (ej: 'quicksort')
   * @returns {Promise<{ slug: string, nombre: string, content: string }>}
   */
  async obtenerDocumentacion(slug) {
    const sorter = this._registry.get(slug)

    if (!sorter) {
      const err = new Error(`Algoritmo '${slug}' no encontrado`)
      err.statusCode = 404
      throw err
    }

    const mdPath = resolve(this._algorithmsDir, slug, 'README.md')

    try {
      const content = await readFile(mdPath, 'utf-8')

      return {
        slug,
        nombre: sorter.name,
        content,
      }
    } catch (fsErr) {
      if (fsErr.code === 'ENOENT') {
        const err = new Error(`Documentación no encontrada para '${slug}'`)
        err.statusCode = 404
        throw err
      }
      throw fsErr
    }
  }
}
