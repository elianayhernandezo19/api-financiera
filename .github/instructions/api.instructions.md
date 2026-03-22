---
applyTo: "src/api/**,src/algorithms/**"
---

# Instrucciones de Capa API y Algoritmos — api-financiera

Aplica cuando se trabaje con módulos dentro de `src/api/` (rutas, controladores,
servicios, repositorios) o con la capa de algoritmos en `src/algorithms/`.

## Patrón de Módulo (`src/api/<modulo>/`)

Cada módulo sigue estrictamente este flujo en capas:

```
routes.js → controller.js → service.js → repository.js → db.config.js
```

Cada archivo tiene **una sola responsabilidad** (SRP):

| Archivo | Responsabilidad única |
|---|---|
| `<m>.routes.js` | Montar verbos HTTP sobre el router Express |
| `<m>.controller.js` | Validar params de request, llamar service, devolver JSON |
| `<m>.service.js` | Lógica de negocio: ejecutar algoritmo, transformar datos |
| `<m>.repository.js` | Consultas SQL puras contra `stock_data` |
| `index.js` | Re-exportar el router para que `app.js` lo consuma |

## Estructura de `routes.js`

```js
import { Router }         from 'express'
import { AlgoritmosController } from './algoritmos.controller.js'
import { algorithmRegistry }    from '../../algorithms/index.js'

const router     = Router()
const controller = new AlgoritmosController(algorithmRegistry)

router.get('/algoritmos',           (req, res, next) => controller.listar(req, res, next))
router.get('/algoritmos/benchmark', (req, res, next) => controller.benchmark(req, res, next))
router.get('/algoritmos/:slug',     (req, res, next) => controller.ejecutar(req, res, next))

export default router
```

> Las rutas `/benchmark` DEBEN registrarse **antes** de `/:slug` para evitar que
> Express las trate como parámetro dinámico.

## Estructura de `controller.js`

```js
export class AlgoritmosController {
  constructor(registry) {
    this._service = new AlgoritmosService(registry)
  }

  async listar(req, res, next) {
    try {
      const data = this._service.listarAlgoritmos()
      res.json({ success: true, data })
    } catch (err) {
      next(err)
    }
  }

  async ejecutar(req, res, next) {
    try {
      const { slug } = req.params
      const result   = await this._service.ejecutarAlgoritmo(slug)
      res.json({ success: true, data: result, meta: { n: result.size } })
    } catch (err) {
      next(err)
    }
  }
}
```

- Siempre delegar a `next(err)` en el catch — nunca `res.status(500).json(...)` manual
- Nunca instanciar algoritmos directamente en el controller
- Nunca escribir SQL en el controller

## Estructura de `service.js`

```js
export class AlgoritmosService {
  constructor(registry) {
    this._registry = registry
    this._repo     = new AlgoritmosRepository()
  }

  listarAlgoritmos() {
    return [...this._registry.entries()].map(([slug, sorter]) => ({
      slug,
      nombre:     sorter.name,
      complexity: sorter.complexity,
    }))
  }

  async ejecutarAlgoritmo(slug) {
    const sorter = this._registry.get(slug)
    if (!sorter) {
      const err = new Error(`Algoritmo '${slug}' no encontrado`)
      err.statusCode = 404
      throw err
    }
    const data = await this._repo.findAll()
    return sorter.execute(data)
  }
}
```

- Crear errores con `err.statusCode` para que `errorHandler` devuelva el código correcto
- El servicio **no** importa `pool` directamente — delega al repository

## Estructura de `repository.js`

```js
import { pool } from '../../config/db.config.js'

export class AlgoritmosRepository {
  async findAll() {
    const { rows } = await pool.query(
      `SELECT symbol, date, open, high, low, close, volume
       FROM stock_data`
    )
    return rows.map(r => ({
      ...r,
      open:   parseFloat(r.open),
      high:   parseFloat(r.high),
      low:    parseFloat(r.low),
      close:  parseFloat(r.close),
      volume: parseFloat(r.volume),
    }))
  }
}
```

## Estructura de `index.js` del módulo

```js
import { Router } from 'express'
import algoritmoRoutes from './algoritmos.routes.js'

export { algoritmoRoutes }
```

O directamente re-exportar el router si solo hay uno:

```js
export { default as algoritmoRoutes } from './algoritmos.routes.js'
```

## Algoritmos — Reglas de Implementación

### Extender siempre `Sorter`
```js
import { Sorter } from './Sorter.js'

export class MiAlgoritmo extends Sorter {
  get complexity() {
    return { best: 'O(...)', average: 'O(...)', worst: 'O(...)', space: 'O(...)' }
  }

  _sort(arr) {
    // implementación in-place usando this.compare() y this.swap()
  }
}
```

### Comparador — usar siempre `this.compare(a, b)`
```js
// ✅ Correcto — respeta date ASC → close ASC
if (this.compare(arr[i], arr[j]) > 0) this.swap(arr, i, j)

// ❌ Incorrecto — comparación directa rompe el criterio de desempate
if (arr[i].close > arr[j].close) { ... }
```

### Medición de tiempo — `execute()` ya lo hace
No medir el tiempo dentro de `_sort()`. El método `execute()` de `Sorter`
envuelve automáticamente con `performance.now()` y devuelve `executionTimeMs`.

### Agregar al registry
Registrar en `src/algorithms/index.js`:
```js
import { MiAlgoritmo } from './MiAlgoritmo.js'
// ...
export const algorithmRegistry = new Map([
  // ...entradas existentes...
  ['mialgoritmo', new MiAlgoritmo()],
])
```

## Formato de Respuesta del Benchmark

El endpoint `GET /algoritmos/benchmark` debe devolver un array ordenado por tiempo,
listo para renderizar un diagrama de barras:

```json
{
  "success": true,
  "data": [
    { "slug": "heapsort",   "nombre": "HeapSort",   "executionTimeMs": 12.3456, "size": 1250 },
    { "slug": "quicksort",  "nombre": "QuickSort",  "executionTimeMs": 14.1234, "size": 1250 },
    ...
  ],
  "meta": { "n": 1250, "algorithmsCount": 12 }
}
```

El array viene ordenado `executionTimeMs ASC` (de más rápido a más lento).
