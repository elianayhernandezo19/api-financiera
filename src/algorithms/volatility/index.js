import { HistoricalVolatility } from './historical-volatility.js'
import { RiskClassifier }       from './risk-classifier.js'

export { HistoricalVolatility, RiskClassifier }

/** Instancias singleton listas para inyectar en services. */
export const historicalVolatility = new HistoricalVolatility()
export const riskClassifier       = new RiskClassifier()
