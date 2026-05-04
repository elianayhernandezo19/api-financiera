import { EuclideanSimilarity } from './euclidean.js'
import { PearsonSimilarity }   from './pearson.js'
import { DTWSimilarity }       from './dtw.js'
import { CosineSimilarityAlg } from './cosine.js'

/**
 * Registry central de los 4 algoritmos de similitud.
 * Igual patrón que el registry de ordenamiento — extensible (OCP).
 */
export const similarityRegistry = new Map([
  ['euclidean', new EuclideanSimilarity()],
  ['pearson',   new PearsonSimilarity()],
  ['dtw',       new DTWSimilarity()],
  ['cosine',    new CosineSimilarityAlg()],
])

/** @returns {Array<{id,name,complexity,formula,description}>} */
export const listSimilarityAlgorithms = () =>
  [...similarityRegistry.values()].map(a => ({
    id:          a.id,
    name:        a.name,
    complexity:  a.complexity,
    formula:     a.formula,
    description: a.description,
  }))
