/**
 * RiskClassifier — Clasificacion en categorias de riesgo.
 *
 * REGLA (basada en convencion academica y Markowitz):
 *
 *   sigma_anual < 15%        --> CONSERVADOR
 *   15% <= sigma_anual < 30% --> MODERADO
 *   sigma_anual >= 30%       --> AGRESIVO
 *
 * Estos umbrales son convencionales y configurables. Ajustarlos requiere
 * solo modificar las constantes de abajo.
 *
 * COMPLEJIDAD: O(1) por activo.
 */
export class RiskClassifier {
  static get THRESHOLDS() {
    return { conservative: 0.15, moderate: 0.30 }
  }

  /**
   * @param {number} annualizedVol  volatilidad anualizada como fraccion (0.20 = 20%)
   * @returns {{ category: string, label: string, description: string }}
   */
  classify(annualizedVol) {
    const t = RiskClassifier.THRESHOLDS

    if (annualizedVol < t.conservative) {
      return {
        category:    'conservador',
        label:       'Conservador',
        description: 'Bajo riesgo. Adecuado para horizontes cortos o aversion al riesgo.',
      }
    }
    if (annualizedVol < t.moderate) {
      return {
        category:    'moderado',
        label:       'Moderado',
        description: 'Riesgo medio. Balance entre rentabilidad esperada y estabilidad.',
      }
    }
    return {
      category:    'agresivo',
      label:       'Agresivo',
      description: 'Alto riesgo. Mayor potencial de retorno pero tambien de perdida.',
    }
  }
}
