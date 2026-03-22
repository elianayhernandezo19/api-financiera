# API Financiera — Documentación de Endpoints

> **Proyecto:** Análisis de Algoritmos — Requerimiento 2  
> **Universidad del Quindío (UQVirtual)**  
> **Base URL:** `http://localhost:3000`  
> **Prefijo API:** `/api/v1`  
> **Versión:** 1.0.0

---

## Índice

- [Introducción](#introducción)
- [Convenciones generales](#convenciones-generales)
- [Endpoints](#endpoints)
  - [Carrera de algoritmos](#1-get-apiv1algoritmoscarrera)
  - [Datos crudos paginados](#2-get-apiv1datos)
  - [Top 15 por volumen — ordenados ASC](#3-get-apiv1datostop-volumenordenado)
  - [Ejecutar algoritmo (Laboratorio)](#4-post-apiv1sortexecute)
  - [Documentación de un algoritmo](#5-get-apiv1docsalgorithm)
- [Formatos de respuesta](#formatos-de-respuesta)
- [Códigos de error](#códigos-de-error)
- [Algoritmos disponibles](#algoritmos-disponibles)
- [Ejemplos con curl](#ejemplos-con-curl)

---

## Introducción

La **API Financiera** expone endpoints para ejecutar 12 algoritmos de ordenamiento
sobre datos históricos de activos financieros almacenados en PostgreSQL (`stock_data`).

**Flujo de ordenamiento:**
1. Los datos se extraen de la BD **sin cláusula `ORDER BY`** (llegan desordenados)
2. El algoritmo seleccionado los ordena completamente **en memoria** (Node.js)
3. El tiempo se mide con `performance.now()` de alta precisión
4. Se devuelven los datos ordenados + métricas de rendimiento

**Criterio de ordenamiento:**
- Primario: `date` (fecha de cotización) **ASC**
- Desempate: `close` (precio de cierre) **ASC**

---

## Convenciones generales

| Aspecto | Valor |
|---|---|
| Formato de datos | `application/json` |
| Codificación | `UTF-8` |
| Fechas | ISO 8601 — `2021-01-04T05:00:00.000Z` |
| Números | `float` (PostgreSQL `NUMERIC` convertido a JS `Number`) |
| Tiempo de ejecución | Milisegundos con 4 decimales (ej: `461.3105`) |

---

## Endpoints

### 1. `GET /api/v1/algoritmos/carrera`

Endpoint optimizado para la vista **"Carrera de Algoritmos"** del frontend.

**Diseño clave:**
- Va a la BD **una sola vez** y trae los datos crudos del activo (sin `ORDER BY`)
- Lanza **12 Worker Threads en paralelo** — un hilo del SO por algoritmo
- Cada hilo recibe una **copia independiente** del mismo arreglo desordenado
  → la carrera es justa: todos parten del mismo estado
- Cada hilo tiene un **timeout de 60 s** — si no termina, se mata y se reporta como TIMEOUT
- **NO devuelve los datos ordenados** → respuesta ligera, ideal para graficar en tiempo real
- Los resultados vienen ordenados del más rápido al más lento (podio)

**Request**

```
GET /api/v1/algoritmos/carrera
GET /api/v1/algoritmos/carrera?symbol=ECOPETROL
```

**Query Parameters**

| Parámetro | Tipo | Requerido | Descripción |
|---|---|---|---|
| `symbol` | `string` | No | Símbolo del activo (ej: `ECOPETROL`). Si se omite, usa todo el dataset. |

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "asset":        "ECOPETROL",
    "dataSize":     1264,
    "mode":         "parallel",
    "threads":      12,
    "cpuCores":     8,
    "wallClockMs":  215.1234,
    "raceResults": [
      { "position": 1,  "algorithm": "PigeonholeSort",     "executionTimeMs": 0.7432,   "error": null },
      { "position": 2,  "algorithm": "BucketSort",          "executionTimeMs": 1.7011,   "error": null },
      { "position": 3,  "algorithm": "RadixSort",           "executionTimeMs": 2.0052,   "error": null },
      { "position": 4,  "algorithm": "QuickSort",           "executionTimeMs": 3.9387,   "error": null },
      { "position": 5,  "algorithm": "BinaryInsertionSort", "executionTimeMs": 4.2903,   "error": null },
      { "position": 6,  "algorithm": "TimSort",             "executionTimeMs": 5.2728,   "error": null },
      { "position": 7,  "algorithm": "HeapSort",            "executionTimeMs": 5.5595,   "error": null },
      { "position": 8,  "algorithm": "CombSort",            "executionTimeMs": 6.7824,   "error": null },
      { "position": 9,  "algorithm": "TreeSort",            "executionTimeMs": 9.6576,   "error": null },
      { "position": 10, "algorithm": "BitonicSort",         "executionTimeMs": 20.8968,  "error": null },
      { "position": 11, "algorithm": "GnomeSort",           "executionTimeMs": 182.7366, "error": null },
      { "position": 12, "algorithm": "SelectionSort",       "executionTimeMs": 211.5758, "error": null }
    ]
  },
  "meta": {
    "n":         1264,
    "mode":      "parallel",
    "threads":   12,
    "cpuCores":  8,
    "timestamp": "2026-03-22T05:16:30.682Z"
  }
}
```

> Los resultados vienen ordenados `executionTimeMs ASC` (podio: 1.º más rápido).

**Resiliencia:** si un algoritmo supera el timeout o falla, su worker se mata, los demás
continúan y el resultado aparece con `executionTimeMs: 60000` (o `null`) y el mensaje
en el campo `error`.

---

### 2. `GET /api/v1/datos`

Devuelve registros crudos de `stock_data` **paginados** (sin ordenamiento aplicado).

**Request**

```
GET /api/v1/datos
GET /api/v1/datos?limit=50&offset=0
GET /api/v1/datos?limit=200&offset=500
```

**Query Parameters**

| Parámetro | Tipo | Default | Máximo | Descripción |
|---|---|---|---|---|
| `limit` | `integer` | `100` | `1000` | Registros por página |
| `offset` | `integer` | `0` | — | Desplazamiento |

**Response `200 OK`**

```json
{
  "success": true,
  "data": [
    {
      "symbol": "EEM",
      "date":   "2021-01-04T05:00:00.000Z",
      "open":   52.62,
      "high":   52.81,
      "low":    51.83,
      "close":  46.2713,
      "volume": 48201300
    }
  ],
  "meta": {
    "total":     63893,
    "count":     100,
    "timestamp": "2026-03-22T03:00:00.000Z"
  }
}
```

---

### 3. `GET /api/v1/datos/top-volumen/ordenado`

Devuelve los **15 días con mayor volumen de negociación**, ordenados de forma
**ascendente por fecha** usando **PigeonholeSort**.

**Flujo:**
1. Se obtienen los 15 registros con mayor volumen desde la BD (sin ORDER BY de salida)
2. PigeonholeSort los ordena *in-place* por fecha (clave = días desde epoch ≈ rango de 1825)
3. Se devuelven los 15 registros en orden cronológico ascendente + métricas del algoritmo

**Request**

```
GET /api/v1/datos/top-volumen/ordenado
```

Sin parámetros.

**Response `200 OK`**

```json
{
  "success": true,
  "data": [
    {
      "symbol": "ECOPETROL",
      "date":   "2022-06-15T05:00:00.000Z",
      "volume": 39616002365
    },
    {
      "symbol": "CSPXCO",
      "date":   "2026-03-20T05:00:00.000Z",
      "volume": 65120155720
    }
  ],
  "meta": {
    "n":               15,
    "algorithm":       "PigeonholeSort",
    "executionTimeMs": 0.0123,
    "complexity": {
      "best":    "O(n + rango)",
      "average": "O(n + rango)",
      "worst":   "O(n + rango)",
      "space":   "O(n + rango)"
    },
    "sortedBy":  "date ASC",
    "timestamp": "2026-03-22T06:00:00.000Z"
  }
}
```

---

### 4. `POST /api/v1/sort/execute`

Endpoint dedicado para la vista **"Explorador de Algoritmos"** del frontend Angular.
Ejecuta un algoritmo sobre un set de datos y devuelve el **dataset completo** ya
ordenado (la paginación se maneja en el frontend).

**Request**

```
POST /api/v1/sort/execute
Content-Type: application/json
```

**Body**

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `algorithm` | `string` | **Sí** | Nombre o slug del algoritmo (ej: `"quicksort"`, `"binary-insertion-sort"`) |
| `symbol` | `string` | No | Símbolo del activo (ej: `"ECOPETROL"`). Si se omite, usa todo el dataset. |

```json
{
  "algorithm": "quicksort",
  "symbol": "ECOPETROL"
}
```

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "algorithm":       "QuickSort",
    "executionTimeMs": 14.5,
    "totalRecords":    1264,
    "complexity": {
      "best":    "O(n log n)",
      "average": "O(n log n)",
      "worst":   "O(n²)",
      "space":   "O(log n)"
    },
    "data": [
      {
        "symbol": "ECOPETROL",
        "date":   "2021-01-04T05:00:00.000Z",
        "open":   2245,
        "high":   2269,
        "low":    2213,
        "close":  2242,
        "volume": 9035638250
      }
    ]
  },
  "meta": {
    "n":         1264,
    "timestamp": "2026-03-22T03:00:00.000Z"
  }
}
```

> El campo `data.data` contiene **todos** los registros ordenados por `date ASC → close ASC`.

**Normalización del campo `algorithm`**

| Lo que envía el frontend | Se interpreta como |
|---|---|
| `"quicksort"` | `quicksort` |
| `"QuickSort"` | `quicksort` |
| `"quick-sort"` | `quicksort` |
| `"binary-insertion-sort"` | `binaryinsertionsort` |

**Errores posibles**

| Código | Cuándo ocurre |
|---|---|
| `400 Bad Request` | El campo `algorithm` falta o no es string |
| `404 Not Found` | El slug no existe en el registry |
| `404 Not Found` | El `symbol` no tiene registros en la BD |

---

### 5. `GET /api/v1/docs/:algorithm`

Devuelve el contenido completo del README.md de un algoritmo en texto Markdown.
El frontend puede renderizarlo directamente con una librería de Markdown (ngx-markdown,
marked, etc.) incluyendo bloques `mermaid` y `javascript`.

**Request**

```
GET /api/v1/docs/quicksort
GET /api/v1/docs/binary-insertion-sort
```

> El parámetro `:algorithm` se normaliza: se pasa a minúsculas y se eliminan guiones.
> Así `binary-insertion-sort` → `binaryinsertionsort`.

**Parámetro de ruta**

| Parámetro | Tipo | Descripción |
|---|---|---|
| `:algorithm` | `string` | Slug del algoritmo (acepta guiones) |

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "algorithm": "quicksort",
    "nombre":    "QuickSort",
    "content":   "# QuickSort\n\n## Descripción\n\nQuickSort es un algoritmo **divide y vencerás**..."
  },
  "meta": {
    "timestamp": "2026-03-22T03:00:00.000Z"
  }
}
```

> El campo `content` contiene el Markdown completo tal cual está en el README.md,
> incluyendo bloques ` ```mermaid ` y ` ```javascript `.

**Errores posibles**

| Código | Cuándo ocurre |
|---|---|
| `404 Not Found` | El slug no existe en el registry |
| `404 Not Found` | El archivo README.md no existe para ese algoritmo |

---

## Formatos de respuesta

### Respuesta exitosa

```json
{
  "success": true,
  "data":    { ... },
  "meta":    { "n": 1250, "timestamp": "..." }
}
```

### Respuesta de error

```json
{
  "success":    false,
  "statusCode": 404,
  "message":    "Algoritmo 'mialgoritmoXYZ' no encontrado"
}
```

> En entorno `NODE_ENV=development` se incluye además el campo `stack` con el stack trace.

---

## Códigos de error

| Código HTTP | Descripción |
|---|---|
| `400 Bad Request` | Cuerpo de la solicitud inválido o campo requerido faltante |
| `404 Not Found` | Algoritmo no existe en el registry o símbolo sin registros |
| `404 Not Found` | Ruta de la API no existe |
| `500 Internal Server Error` | Error no controlado (BD caída, fallo de red, etc.) |

---

## Algoritmos disponibles

| # | Slug | Nombre | Mejor caso | Caso promedio | Peor caso | Espacio |
|---|---|---|---|---|---|---|
| 1 | `timsort` | TimSort | O(n) | O(n log n) | O(n log n) | O(n) |
| 2 | `combsort` | CombSort | O(n log n) | O(n² / 2^p) | O(n²) | O(1) |
| 3 | `selectionsort` | SelectionSort | O(n²) | O(n²) | O(n²) | O(1) |
| 4 | `treesort` | TreeSort | O(n log n) | O(n log n) | O(n²) | O(n) |
| 5 | `pigeonholesort` | PigeonholeSort | O(n + rango) | O(n + rango) | O(n + rango) | O(n + rango) |
| 6 | `bucketsort` | BucketSort | O(n + k) | O(n + n²/k) | O(n²) | O(n + k) |
| 7 | `quicksort` | QuickSort | O(n log n) | O(n log n) | O(n²) | O(log n) |
| 8 | `heapsort` | HeapSort | O(n log n) | O(n log n) | O(n log n) | O(1) |
| 9 | `bitonicsort` | BitonicSort | O(n log² n) | O(n log² n) | O(n log² n) | O(1) |
| 10 | `gnomesort` | GnomeSort | O(n) | O(n²) | O(n²) | O(1) |
| 11 | `binaryinsertionsort` | BinaryInsertionSort | O(n log n) | O(n²) | O(n²) | O(1) |
| 12 | `radixsort` | RadixSort | O(n · d) | O(n · d) | O(n · d) | O(n + k) |

---

## Ejemplos con curl

### Carrera de los 12 algoritmos sobre ECOPETROL

```bash
curl "http://localhost:3000/api/v1/algoritmos/carrera?symbol=ECOPETROL"
```

### Carrera sobre todo el dataset (sin filtro)

```bash
curl http://localhost:3000/api/v1/algoritmos/carrera
```

### Datos crudos — página 2 (registros 101–200)

```bash
curl "http://localhost:3000/api/v1/datos?limit=100&offset=100"
```

### Top 15 por volumen ordenados ASC por fecha (PigeonholeSort)

```bash
curl http://localhost:3000/api/v1/datos/top-volumen/ordenado
```

### Ejecutar algoritmo en el Laboratorio (con symbol)

```bash
curl -X POST http://localhost:3000/api/v1/sort/execute \
  -H "Content-Type: application/json" \
  -d '{"algorithm": "quicksort", "symbol": "ECOPETROL"}'
```

### Ejecutar algoritmo en el Laboratorio (todo el dataset)

```bash
curl -X POST http://localhost:3000/api/v1/sort/execute \
  -H "Content-Type: application/json" \
  -d '{"algorithm": "heapsort"}'
```

### Obtener documentación de QuickSort

```bash
curl http://localhost:3000/api/v1/docs/quicksort
```

### Verificar que el servidor está activo

```bash
curl http://localhost:3000/
```

---

## Dataset actual

| Métrica | Valor |
|---|---|
| Total de registros en `stock_data` | 63,893 |
| Período | 2021-01-04 → 2026-03-20 |
| Base de datos | PostgreSQL (`bolsa_db`) |
| Ordenamiento criterio | `date ASC` → `close ASC` |

---

## Levantar el servidor

```bash
# Desarrollo (con recarga automática al guardar)
npm run dev

# Producción
npm start
```

Variables de entorno requeridas en `.env`:

```
PORT=3000
NODE_ENV=development
API_PREFIX=/api/v1

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=bolsa_db
```
