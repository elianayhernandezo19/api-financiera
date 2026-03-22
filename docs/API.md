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
- [Módulo: Algoritmos](#módulo-algoritmos)
  - [Listar algoritmos](#1-get-apiv1algoritmos)
  - [Ejecutar algoritmo (POST)](#2-post-apiv1algoritmosejecutar)
  - [Ejecutar algoritmo (GET por slug)](#3-get-apiv1algoritmosslug)
  - [Benchmark comparativo](#4-get-apiv1algoritmosbenchmark)
  - [Carrera de algoritmos](#5-get-apiv1algoritmoscarrera)
- [Módulo: Documentación](#módulo-documentación)
  - [Listar documentación](#9-get-apiv1docs)
  - [Obtener documentación de un algoritmo](#10-get-apiv1docsalgorithm)
- [Módulo: Ejecución (Laboratorio)](#módulo-ejecución-laboratorio)
  - [Ejecutar algoritmo (Laboratorio)](#11-post-apiv1sortexecute)
- [Módulo: Datos](#módulo-datos)
  - [Datos crudos paginados](#6-get-apiv1datos)
  - [Top 15 por volumen](#7-get-apiv1datostop-volumen)
  - [Top 15 por volumen — ordenados ASC](#8-get-apiv1datostop-volumenordenado)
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

## Módulo: Algoritmos

### 1. `GET /api/v1/algoritmos`

Lista los 12 algoritmos de ordenamiento disponibles con su complejidad Big-O.

**Request**

```
GET /api/v1/algoritmos
```

Sin parámetros, sin cuerpo.

**Response `200 OK`**

```json
{
  "success": true,
  "data": [
    {
      "slug": "timsort",
      "nombre": "TimSort",
      "complexity": {
        "best":    "O(n)",
        "average": "O(n log n)",
        "worst":   "O(n log n)",
        "space":   "O(n)"
      }
    },
    {
      "slug": "quicksort",
      "nombre": "QuickSort",
      "complexity": {
        "best":    "O(n log n)",
        "average": "O(n log n)",
        "worst":   "O(n²)",
        "space":   "O(log n)"
      }
    }
    // ... 10 algoritmos más
  ],
  "meta": {
    "total": 12
  }
}
```

---

### 2. `POST /api/v1/algoritmos/ejecutar`

Ejecuta un algoritmo sobre **todos** los registros de `stock_data` (o filtrado por símbolo).
Devuelve los datos ordenados y el tiempo de ejecución.

> **Ruta recomendada para el frontend** — permite enviar el nombre del algoritmo tal como
> viene del selector (ej: `"selection-sort"`, `"selectionsort"`, `"QuickSort"` —
> el backend normaliza a minúsculas y sin guiones).

**Request**

```
POST /api/v1/algoritmos/ejecutar
Content-Type: application/json
```

**Body**

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `algorithm` | `string` | **Sí** | Nombre o slug del algoritmo (ver tabla de slugs) |
| `symbol` | `string` | No | Filtrar por símbolo de activo (ej: `"ECOPETROL"`, `"VOO"`) |

```json
{
  "algorithm": "timsort",
  "symbol": "ECOPETROL"
}
```

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "algorithm":       "TimSort",
    "size":            1264,
    "executionTimeMs": 4.7677,
    "complexity": {
      "best":    "O(n)",
      "average": "O(n log n)",
      "worst":   "O(n log n)",
      "space":   "O(n)"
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
      // ... 1263 registros más, ordenados date ASC → close ASC
    ]
  },
  "meta": {
    "n":         1264,
    "timestamp": "2026-03-22T02:48:18.258Z"
  }
}
```

**Normalización del campo `algorithm`**

El campo `algorithm` acepta varias formas:

| Lo que envía el frontend | Se interpreta como |
|---|---|
| `"timsort"` | `timsort` |
| `"TimSort"` | `timsort` |
| `"tim-sort"` | `timsort` |
| `"selection-sort"` | `selectionsort` |
| `"binary-insertion-sort"` | `binaryinsertionsort` |

**Errores posibles**

| Código | Cuándo ocurre |
|---|---|
| `400 Bad Request` | El campo `algorithm` falta o no es string |
| `404 Not Found` | El slug no existe en el registry |
| `404 Not Found` | El `symbol` no tiene registros en la BD |

---

### 3. `GET /api/v1/algoritmos/:slug`

Alternativa GET para ejecutar un algoritmo por slug en la URL.
Usa **todos** los registros (sin filtro por símbolo).

**Request**

```
GET /api/v1/algoritmos/timsort
GET /api/v1/algoritmos/quicksort
GET /api/v1/algoritmos/selectionsort
```

**Parámetro de ruta**

| Parámetro | Tipo | Descripción |
|---|---|---|
| `:slug` | `string` | Slug exacto del algoritmo (ver tabla de slugs) |

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "algorithm":       "TimSort",
    "size":            63893,
    "executionTimeMs": 403.8399,
    "complexity": {
      "best":    "O(n)",
      "average": "O(n log n)",
      "worst":   "O(n log n)",
      "space":   "O(n)"
    },
    "data": [ /* 63,893 registros ordenados */ ]
  },
  "meta": {
    "n":         63893,
    "timestamp": "2026-03-22T02:48:07.901Z"
  }
}
```

> ⚠️ **Nota:** Con el dataset completo (63,893 registros) la respuesta puede tardar
> entre 5 ms (TimSort, ya casi ordenados) y varios segundos (SelectionSort, GnomeSort).
> Para el frontend se recomienda indicar un spinner de carga.

---

### 4. `GET /api/v1/algoritmos/benchmark`

Ejecuta los **12 algoritmos** en secuencia sobre el mismo snapshot de datos crudos
y devuelve un array comparativo ordenado de **más rápido a más lento**.

> **Listo para diagrama de barras** — el eje X son los algoritmos, el eje Y es `executionTimeMs`.

**Request**

```
GET /api/v1/algoritmos/benchmark
```

Sin parámetros.

> ⚠️ **Tiempo estimado: entre 60s y ~10 min** según el hardware.
> Cada algoritmo corre en su propio **Worker Thread** con un timeout de **60 s**.
> Si un algoritmo supera ese límite (ej: SelectionSort, GnomeSort, BinaryInsertionSort
> con el dataset completo), su hilo se mata automáticamente y el resultado aparece con
> `executionTimeMs: 60000` y `error: "TIMEOUT (>60s)"`. Los demás continúan sin
> interrupción. Recomendado para la **Tabla 1** del informe.

**Response `200 OK`**

```json
{
  "success": true,
  "data": [
    {
      "slug":            "timsort",
      "nombre":          "TimSort",
      "executionTimeMs": 461.3105,
      "size":            63893,
      "error":           null,
      "complexity": {
        "best":    "O(n)",
        "average": "O(n log n)",
        "worst":   "O(n log n)",
        "space":   "O(n)"
      }
    },
    {
      "slug":            "heapsort",
      "nombre":          "HeapSort",
      "executionTimeMs": 980.1234,
      "size":            63893,
      "error":           null,
      "complexity": {
        "best":    "O(n log n)",
        "average": "O(n log n)",
        "worst":   "O(n log n)",
        "space":   "O(1)"
      }
    },
    {
      "slug":            "selectionsort",
      "nombre":          "SelectionSort",
      "executionTimeMs": 60000,
      "size":            63893,
      "error":           "TIMEOUT (>60s)",
      "complexity": {
        "best":    "O(n²)",
        "average": "O(n²)",
        "worst":   "O(n²)",
        "space":   "O(1)"
      }
    }
    // ... 9 resultados más, ordenados por executionTimeMs ASC
  ],
  "meta": {
    "n":               63893,
    "algorithmsCount": 12,
    "timestamp":       "2026-03-22T03:00:00.000Z"
  }
}
```

> Los algoritmos que superan el timeout de 60 s aparecen al final con
> `executionTimeMs: 60000` y `error: "TIMEOUT (>60s)"`.

---

### 5. `GET /api/v1/algoritmos/carrera`

Endpoint optimizado para el frontend de **visualización tipo "Carrera de Algoritmos"**.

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

**Diferencia con `GET /benchmark`**

| Aspecto | `/benchmark` | `/carrera` |
|---|---|---|
| Verbo HTTP | `GET` | `GET` |
| Filtra por símbolo | No | Sí (`?symbol=`) |
| Ejecución | Secuencial (1 worker a la vez) | Paralela (12 workers simultáneos) |
| Devuelve datos ordenados | No | No |
| Devuelve complejidad Big-O | Sí | No |
| Devuelve `position` en carrera | No | Sí |
| Devuelve `wallClockMs` | No | Sí |
| Timeout por algoritmo | 60 s | 60 s |
| Propósito | Informe / Tabla 1 | Frontend en tiempo real |

**Resiliencia:** si un algoritmo supera el timeout o falla, su worker se mata, los demás
continúan y el resultado aparece con `executionTimeMs: 60000` (o `null`) y el mensaje
en el campo `error`.

---

## Módulo: Documentación

Sirve el contenido Markdown de los README.md que viven dentro de cada carpeta de
algoritmo (`src/algorithms/<slug>/README.md`). Los archivos incluyen título, complejidad
teórica, diagramas Mermaid y bloques de código con la implementación pura.

### 9. `GET /api/v1/docs`

Lista los algoritmos que tienen documentación disponible.

**Request**

```
GET /api/v1/docs
```

Sin parámetros.

**Response `200 OK`**

```json
{
  "success": true,
  "data": [
    { "slug": "timsort",       "nombre": "TimSort" },
    { "slug": "quicksort",     "nombre": "QuickSort" },
    { "slug": "heapsort",      "nombre": "HeapSort" }
  ],
  "meta": { "total": 12 }
}
```

---

### 10. `GET /api/v1/docs/:algorithm`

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

## Módulo: Ejecución (Laboratorio)

Endpoint dedicado para la vista **"Explorador de Algoritmos"** del frontend Angular.
Ejecuta un algoritmo sobre un set de datos y devuelve el **dataset completo** ya
ordenado (a diferencia de la carrera que solo devuelve tiempos).

### 11. `POST /api/v1/sort/execute`

Ejecuta un algoritmo de ordenamiento sobre los datos financieros de un activo
y devuelve el arreglo completo con todos los registros ordenados.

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
> La paginación se maneja en el frontend.

**Normalización del campo `algorithm`**

| Lo que envía el frontend | Se interpreta como |
|---|---|
| `"quicksort"` | `quicksort` |
| `"QuickSort"` | `quicksort` |
| `"quick-sort"` | `quicksort` |
| `"binary-insertion-sort"` | `binaryinsertionsort` |

**Diferencia con `POST /api/v1/algoritmos/ejecutar`**

| Aspecto | `/algoritmos/ejecutar` | `/sort/execute` |
|---|---|---|
| Respuesta `data` | Incluye `size` | Incluye `totalRecords` |
| Propósito | Módulo de algoritmos general | Vista "Explorador" del frontend |
| Devuelve datos ordenados | Sí | Sí (array completo) |

**Errores posibles**

| Código | Cuándo ocurre |
|---|---|
| `400 Bad Request` | El campo `algorithm` falta o no es string |
| `404 Not Found` | El slug no existe en el registry |
| `404 Not Found` | El `symbol` no tiene registros en la BD |

---

## Módulo: Datos

### 6. `GET /api/v1/datos`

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
    // ... hasta 100 registros por defecto
  ],
  "meta": {
    "total":     63893,
    "count":     100,
    "timestamp": "2026-03-22T03:00:00.000Z"
  }
}
```

---

### 7. `GET /api/v1/datos/top-volumen`

Devuelve los **15 días con mayor volumen de negociación** de todos los activos.

**Request**

```
GET /api/v1/datos/top-volumen
```

Sin parámetros.

**Response `200 OK`**

```json
{
  "success": true,
  "data": [
    {
      "symbol": "CSPXCO",
      "date":   "2026-03-20T05:00:00.000Z",
      "volume": 65120155720
    },
    {
      "symbol": "ECOPETROL",
      "date":   "2022-06-15T05:00:00.000Z",
      "volume": 39616002365
    }
    // ... 13 registros más
  ],
  "meta": {
    "n":         15,
    "timestamp": "2026-03-22T03:00:00.000Z"
  }
}
```

---

### 8. `GET /api/v1/datos/top-volumen/ordenado`

Devuelve los **15 días con mayor volumen de negociación**, ordenados de forma
**ascendente por fecha** usando el **algoritmo más rápido según el benchmark: PigeonholeSort**.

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
    // ... 13 registros más, en orden cronológico ASC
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

> PigeonholeSort es el algoritmo más rápido del benchmark (~46 ms sobre 63,893 registros).
> Sobre 15 registros el tiempo de ejecución es fraccionario (≤ 0.1 ms).

**Diferencia con `GET /top-volumen`**

| Aspecto | `/top-volumen` | `/top-volumen/ordenado` |
|---|---|---|
| Orden de retorno | `volume DESC` (SQL) | `date ASC` (PigeonholeSort) |
| Incluye tiempo de algoritmo | No | Sí (`executionTimeMs`) |
| Incluye complejidad Big-O | No | Sí (`complexity`) |
| Algoritmo usado | Ninguno (solo SQL) | PigeonholeSort |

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

### Listar los 12 algoritmos

```bash
curl http://localhost:3000/api/v1/algoritmos
```

### Ejecutar TimSort sobre todos los datos

```bash
curl -X POST http://localhost:3000/api/v1/algoritmos/ejecutar \
  -H "Content-Type: application/json" \
  -d '{"algorithm": "timsort"}'
```

### Ejecutar QuickSort solo sobre ECOPETROL

```bash
curl -X POST http://localhost:3000/api/v1/algoritmos/ejecutar \
  -H "Content-Type: application/json" \
  -d '{"algorithm": "quicksort", "symbol": "ECOPETROL"}'
```

### Ejecutar HeapSort por URL (GET)

```bash
curl http://localhost:3000/api/v1/algoritmos/heapsort
```

### Benchmark comparativo de los 12 algoritmos

```bash
curl http://localhost:3000/api/v1/algoritmos/benchmark
```

### Top 15 por volumen (orden SQL descendente)

```bash
curl http://localhost:3000/api/v1/datos/top-volumen
```

### Top 15 por volumen ordenados ASC por fecha (PigeonholeSort)

```bash
curl http://localhost:3000/api/v1/datos/top-volumen/ordenado
```

### Datos crudos — página 2 (registros 101–200)

```bash
curl "http://localhost:3000/api/v1/datos?limit=100&offset=100"
```

### Listar documentación disponible

```bash
curl http://localhost:3000/api/v1/docs
```

### Obtener documentación de QuickSort

```bash
curl http://localhost:3000/api/v1/docs/quicksort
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
