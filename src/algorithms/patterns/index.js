import { StreakUpDetector } from './streak-up.js'
import { VReversalDetector } from './v-reversal.js'

/**
 * Registry central de los detectores de patrones (Req 3).
 * Mismo patron extensible que el registry de ordenamiento y similitud.
 */
export const patternRegistry = new Map([
  ['streak-up',  new StreakUpDetector()],
  ['v-reversal', new VReversalDetector()],
])

/** Listado de patrones con metadatos para mostrar en la UI. */
export const listPatterns = () =>
  [...patternRegistry.values()].map(p => ({
    id:               p.id,
    name:             p.name,
    description:      p.description,
    formalDefinition: p.formalDefinition,
    complexity:       p.complexity,
    parameters:       p.parameters,
  }))
