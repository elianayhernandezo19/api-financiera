---
applyTo: "src/api/**,src/config/db.config.js"
---

# Instrucciones de Base de Datos — api-financiera

Aplica cuando se trabaje con el pool de PostgreSQL, consultas a `stock_data`,
o cualquier archivo dentro de `src/api/` que acceda a la capa de datos.

## Pool de Conexiones

Siempre importar desde `src/config/db.config.js`. Nunca crear clientes directos.

```js
import { pool } from '../../config/db.config.js'
// o bien el alias semántico:
import { db }   from '../../config/db.config.js'
```

Ambos exportan el mismo `Pool` de `pg`. Usar `pool` en repositorios, `db` en arranque.

## Tabla Principal: `stock_data`

```sql
CREATE TABLE IF NOT EXISTS stock_data (
  symbol      VARCHAR(20)    NOT NULL,
  date        DATE           NOT NULL,
  source      VARCHAR(30)    NOT NULL,
  open        NUMERIC(18, 4),
  high        NUMERIC(18, 4),
  low         NUMERIC(18, 4),
  close       NUMERIC(18, 4),
  volume      NUMERIC(20, 2),
  inserted_at TIMESTAMPTZ    DEFAULT NOW(),
  UNIQUE (symbol, date, source)
)
```

Columnas relevantes para ordenamiento: `date`, `close`, `volume`.

## Consultas del Requerimiento 2

### Lectura completa para ordenamiento (todos los algoritmos)
```sql
SELECT symbol, date, open, high, low, close, volume
FROM stock_data
ORDER BY date ASC, close ASC
```
> El algoritmo recibe los datos YA traídos de la BD y los re-ordena en memoria.
> No usar `ORDER BY` de PostgreSQL como sustituto del algoritmo de ordenamiento.

### Top 15 días por volumen
```sql
SELECT symbol, date, volume
FROM stock_data
ORDER BY volume DESC
LIMIT 15
```

### Conteo del dataset (reportar `n`)
```sql
SELECT COUNT(*) AS total FROM stock_data
```

## Patrones Obligatorios

### Siempre usar placeholders — nunca interpolación
```js
// ✅ Correcto
const { rows } = await pool.query('SELECT * FROM stock_data WHERE symbol = $1', [symbol])

// ❌ Incorrecto — SQL injection
const { rows } = await pool.query(`SELECT * FROM stock_data WHERE symbol = '${symbol}'`)
```

### Manejo de errores en repositorios
```js
class StockDataRepository {
  async findAll() {
    try {
      const { rows } = await pool.query(
        'SELECT symbol, date, open, high, low, close, volume FROM stock_data'
      )
      return rows
    } catch (err) {
      err.statusCode = 500
      throw err
    }
  }
}
```

### Convertir tipos numéricos
PostgreSQL devuelve `NUMERIC` como `string`. Convertir al mapear:
```js
rows.map(r => ({
  ...r,
  open:   parseFloat(r.open),
  high:   parseFloat(r.high),
  low:    parseFloat(r.low),
  close:  parseFloat(r.close),
  volume: parseFloat(r.volume),
}))
```

### Forzar tipo Date en `date`
```js
rows.map(r => ({ ...r, date: new Date(r.date) }))
// o dejar como string ISO si el comparador de Sorter hace new Date(a.date) internamente
```

## Paginación (endpoint GET /datos)

```sql
SELECT symbol, date, open, high, low, close, volume
FROM stock_data
ORDER BY date ASC, close ASC
LIMIT $1 OFFSET $2
```
Parámetros por defecto: `LIMIT 100`, `OFFSET 0`.
Validar que `limit` no supere 1000 y que `offset` sea >= 0.

## Reglas de Seguridad

- **Sin interpolación directa** en ninguna query SQL
- **Sin credenciales** en el código fuente — leer siempre de `process.env`
- El pool se cierra solo cuando llama `pool.end()` — no llamar en rutas HTTP
- Nunca loguear contraseñas ni tokens de conexión
