# API Financiera — Instrucciones de Proyecto

Proyecto académico universitario para la materia **Análisis de Algoritmos** — UQ (UQVirtual).
**Requerimiento 2 — Análisis y comparación de 12 algoritmos de ordenamiento** sobre datos
financieros históricos (OHLCV) almacenados en PostgreSQL. Expone una API REST construida
con Express.js que ejecuta cada algoritmo, mide su tiempo de ejecución y devuelve los
resultados listos para análisis y visualización.

## Objetivo del Requerimiento 2

Para cada uno de los **12 algoritmos de ordenamiento** la API debe:

1. **Ordenar** todos los registros `stock_data` de forma ascendente:
   - Criterio primario: `date` (fecha de cotización) ASC
   - Criterio de desempate: `close` (precio de cierre) ASC
2. **Medir** el tiempo de ejecución con `performance.now()` (ms con 4 decimales)
3. **Reportar** el tamaño del dataset (`n`) y la complejidad Big-O teórica
4. **Comparar** los 12 algoritmos en un endpoint de benchmark (datos listos para diagrama de barras)
5. **Ordenar** y devolver los 15 primeros días con mayor volumen de negociación (todos los activos)

## Los 12 Algoritmos de Ordenamiento

Cada algoritmo extiende la clase base `Sorter` (`src/algorithms/Sorter.js`).
El criterio de ordenamiento es **siempre** `date ASC → close ASC` (comparador definido en `Sorter`).

| # | Clase | Slug API | Complejidad promedio | Espacio |
|---|---|---|---|---|
| 1 | `TimSort` | `timsort` | O(n log n) | O(n) |
| 2 | `CombSort` | `combsort` | O(n² / 2^p) | O(1) |
| 3 | `SelectionSort` | `selectionsort` | O(n²) | O(1) |
| 4 | `TreeSort` | `treesort` | O(n log n) | O(n) |
| 5 | `PigeonholeSort` | `pigeonholesort` | O(n + rango) | O(n + rango) |
| 6 | `BucketSort` | `bucketsort` | O(n + n²/k) | O(n + k) |
| 7 | `QuickSort` | `quicksort` | O(n log n) | O(log n) |
| 8 | `HeapSort` | `heapsort` | O(n log n) | O(1) |
| 9 | `BitonicSort` | `bitonicsort` | O(n log² n) | O(1) |
| 10 | `GnomeSort` | `gnomesort` | O(n²) | O(1) |
| 11 | `BinaryInsertionSort` | `binaryinsertionsort` | O(n²) | O(1) |
| 12 | `RadixSort` | `radixsort` | O(n · d) | O(n + k) |

Todos están registrados en `src/algorithms/index.js` → `algorithmRegistry` (Map).

## Diseño de la API

Prefijo base: `/api/v1`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/v1/algoritmos` | Lista los 12 algoritmos con su slug y Big-O |
| GET | `/api/v1/algoritmos/:slug` | Ejecuta un algoritmo, devuelve datos ordenados + tiempo |
| GET | `/api/v1/algoritmos/benchmark` | Ejecuta los 12, devuelve array listo para diagrama de barras |
| GET | `/api/v1/datos/top-volumen` | Los 15 días con mayor volumen (cualquier activo) |
| GET | `/api/v1/datos` | Todos los registros crudos de `stock_data` (paginable) |

### Formato de respuesta estándar
```json
{
  "success": true,
  "data": { ... },
  "meta": { "n": 1250, "timestamp": "..." }
}
```

### Formato de error estándar
```json
{
  "success": false,
  "statusCode": 404,
  "message": "Algoritmo 'xyz' no encontrado"
}
```

## Stack Tecnológico

- **Runtime**: Node.js con ES Modules (`import`/`export`, `"type": "module"` en `package.json`)
- **Framework HTTP**: Express.js
- **Base de datos**: PostgreSQL mediante la librería `pg` (Pool de conexiones)
- **Config**: `dotenv` para variables de entorno desde `.env`

## Estilo de Código

- **Sin punto y coma** al final de las líneas
- **ES Modules** en todos los archivos: `import`/`export`, nunca `require`/`module.exports`
- **Orientación a objetos**: clases ES6 con principios SOLID
  - **SRP**: cada clase tiene una sola responsabilidad
  - **OCP**: agregar un algoritmo = crear clase + línea en `algorithmRegistry`, sin tocar lo existente
  - **LSP**: cualquier subclase de `Sorter` es intercambiable con `Sorter`
  - **DIP**: los controladores reciben el registro como dependencia, no instancian directamente
- Nombres de archivo en `kebab-case`
- Comentarios en **español**
- Errores capturados con `try/catch` y propagados con `next(err)` en Express

## Estructura de Carpetas

```
api-financiera/
├── src/
│   ├── index.js                  ← Punto de entrada — arranca el servidor
│   ├── app.js                    ← createApp() — configura middlewares y rutas
│   ├── config/
│   │   ├── db.config.js          ← Pool PostgreSQL (exporta pool y db)
│   │   └── server.config.js      ← Clase ServerConfig (port, env, apiPrefix)
│   ├── middleware/
│   │   └── errorHandler.js       ← Clase ErrorHandler (notFoundHandler, errorHandler)
│   ├── algorithms/
│   │   ├── Sorter.js             ← Clase base abstracta
│   │   ├── index.js              ← algorithmRegistry (Map slug → instancia)
│   │   ├── TimSort.js
│   │   ├── CombSort.js
│   │   ├── SelectionSort.js
│   │   ├── TreeSort.js
│   │   ├── PigeonholeSort.js
│   │   ├── BucketSort.js
│   │   ├── QuickSort.js
│   │   ├── HeapSort.js
│   │   ├── BitonicSort.js
│   │   ├── GnomeSort.js
│   │   ├── BinaryInsertionSort.js
│   │   └── RadixSort.js
│   └── api/
│       ├── algoritmos/           ← Módulo de sorting
│       │   ├── algoritmos.controller.js
│       │   ├── algoritmos.service.js
│       │   ├── algoritmos.repository.js
│       │   ├── algoritmos.routes.js
│       │   └── index.js
│       └── datos/                ← Módulo de datos raw / top-volumen
│           ├── datos.controller.js
│           ├── datos.service.js
│           ├── datos.repository.js
│           ├── datos.routes.js
│           └── index.js
├── docs/
├── .env
├── .env.example
└── package.json
```

### Patrón por módulo en `src/api/`

Cada módulo sigue la misma estructura en capas:

```
routes.js  →  controller.js  →  service.js  →  repository.js  →  db.config.js
```

- **routes**: solo define `GET /ruta` y llama al método del controller
- **controller**: valida parámetros de la request, llama al service, devuelve respuesta JSON
- **service**: lógica de negocio (ejecutar algoritmo, combinar resultados)
- **repository**: consultas SQL puras a `stock_data` usando el pool

## Base de Datos

- **Tabla principal**: `stock_data`
- **Columnas**: `symbol, date, source, open, close, high, low, volume, inserted_at`
- **Pool**: importar siempre desde `src/config/db.config.js` (`pool` o `db`)
- **Consultas**: siempre con placeholders `$1, $2` — nunca interpolación de strings (SQL injection)
- **Lectura principal**:
  ```sql
  SELECT symbol, date, open, high, low, close, volume
  FROM stock_data
  ORDER BY date ASC, close ASC
  ```
- **Top 15 por volumen**:
  ```sql
  SELECT symbol, date, volume
  FROM stock_data
  ORDER BY volume DESC
  LIMIT 15
  ```

## Comandos

```bash
npm run dev    # Servidor con --watch (recarga automática)
npm start      # Servidor en producción
```

## Variables de Entorno

```
PORT=3000
NODE_ENV=development
API_PREFIX=/api/v1

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password_here
DB_NAME=etl_financiero
```

## Restricciones Académicas

- Cada clase de algoritmo debe exponer `complexity` con best/average/worst/space
- Medir tiempo **solo con `performance.now()`** (4 decimales)
- Reportar siempre el tamaño del dataset (`n`) en la respuesta
- El proyecto no tiene fines comerciales ni de lucro

## Estado del Proyecto

### ✅ Completado
- **Infraestructura base** — `src/index.js`, `src/app.js`, `src/config/`, `src/middleware/`
- **12 algoritmos** — clases en `src/algorithms/` con `algorithmRegistry`
- **Clase base `Sorter`** — plantilla template method + comparador OHLCV

### ❌ Pendiente
- **Módulo `src/api/algoritmos/`** — rutas, controlador, servicio, repositorio
- **Módulo `src/api/datos/`** — top-volumen, datos crudos
- **Registro de rutas en `app.js`** — descomentar imports cuando los módulos existan
