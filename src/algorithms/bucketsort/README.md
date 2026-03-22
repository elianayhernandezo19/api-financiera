# BucketSort

> **Algoritmo de distribución en cubetas** con InsertionSort interno  
> Complejidad promedio: **O(n + n²/k)** · Espacio: **O(n + k)**  
> k = √n cubetas · Clave = días-epoch × 10⁸ + close

---

## Tabla de Contenidos

1. [¿Qué es BucketSort?](#1-qué-es-bucketsort)
2. [Complejidad Big-O](#2-complejidad-big-o)
3. [Arquitectura General](#3-arquitectura-general)
4. [Funcionamiento Paso a Paso](#4-funcionamiento-paso-a-paso)
5. [Adaptación al Dataset Financiero](#5-adaptación-al-dataset-financiero)
6. [Distribución de Registros en Cubetas](#6-distribución-de-registros-en-cubetas)
7. [Implementación en el Proyecto](#7-implementación-en-el-proyecto)
8. [Resultados Medidos](#8-resultados-medidos)
9. [Comparación con Otros Algoritmos](#9-comparación-con-otros-algoritmos)

---

## 1. ¿Qué es BucketSort?

BucketSort divide el rango de valores en **k cubetas de igual tamaño**, distribuye cada elemento a su cubeta correspondiente según una normalización del valor de clave, ordena cada cubeta individualmente (InsertionSort en esta implementación) y finalmente concatena todas las cubetas.

Eficiente cuando los datos se distribuyen **uniformemente** en el rango: cada cubeta tendrá ~n/k elementos y el costo de InsertionSort en cada una será O((n/k)²), llevando el total a O(n) cuando k ≈ n.

> En `stock_data`, la clave combina fecha y precio de cierre (`días_epoch × 10⁸ + close`), garantizando un orden total correcto. Se usan **√n ≈ 253 cubetas** para n = 63,893.

---

## 2. Complejidad Big-O

| Caso         | Tiempo         | Espacio    | Condición                                    |
|--------------|----------------|------------|-----------------------------------------------|
| **Mejor**    | O(n + k)       | O(n + k)   | Distribución perfectamente uniforme           |
| **Promedio** | O(n + n²/k)   | O(n + k)   | Distribución aproximadamente uniforme         |
| **Peor**     | O(n²)          | O(n + k)   | Todos los elementos en una misma cubeta       |

> Con k = √n: **O(n + n²/√n) = O(n + n^1.5)** en promedio. Para `stock_data` (relativamente uniforme por fecha), el rendimiento se acerca al mejor caso.

---

## 3. Arquitectura General

```mermaid
flowchart TD
    A(["📥 Entrada\nn registros stock_data"]) --> B

    subgraph FASE1["FASE 1 — Calcular rango"]
        B["Calcular min y max de _key(record)\npara todos los registros"]
        B --> C["bucketCount = max(floor(√n), 1)\nrange = max - min + 1"]
    end

    FASE1 --> FASE2

    subgraph FASE2["FASE 2 — Distribuir en cubetas"]
        D["for each record:"] --> E
        E["normalized = (_key(record) - min) / range"]
        E --> F["idx = min(floor(normalized × bucketCount), bucketCount-1)"] --> G["buckets[idx].push(record)"]
        G --> D
    end

    FASE2 --> FASE3

    subgraph FASE3["FASE 3 — Ordenar cada cubeta"]
        H["for each bucket:"] --> I["_insertionSort(bucket)"]
        I --> H
    end

    FASE3 --> FASE4

    subgraph FASE4["FASE 4 — Concatenar"]
        J["for each bucket, for each elem:\narr[pos++] = elem"]
    end

    FASE4 --> OUT(["✅ Salida\nArray ordenado"])
```

---

## 4. Funcionamiento Paso a Paso

Ejemplo con 6 registros, 3 cubetas (simplificado con clave numérica 0–1):

```mermaid
flowchart TD
    STA(["Claves normalizadas: [0.6, 0.1, 0.4, 0.3, 0.8, 0.2]\nbucketCount = 3"])
    STA --> DIST

    subgraph DIST["Distribución (normalized × 3)"]
        D1["0.6 → idx=1 (B1)"]
        D2["0.1 → idx=0 (B0)"]
        D3["0.4 → idx=1 (B1)"]
        D4["0.3 → idx=0 (B0)"]
        D5["0.8 → idx=2 (B2)"]
        D6["0.2 → idx=0 (B0)"]
    end

    DIST --> CUBETAS
    subgraph CUBETAS["Estado de cubetas"]
        B0["B0: [0.1, 0.3, 0.2]"]
        B1["B1: [0.6, 0.4]"]
        B2["B2: [0.8]"]
    end

    CUBETAS --> SORTED
    subgraph SORTED["Después de InsertionSort"]
        S0["B0: [0.1, 0.2, 0.3] ✓"]
        S1["B1: [0.4, 0.6] ✓"]
        S2["B2: [0.8] ✓"]
    end

    SORTED --> OUT(["Resultado: [0.1, 0.2, 0.3, 0.4, 0.6, 0.8] ✓"])
```

---

## 5. Adaptación al Dataset Financiero

### Función clave `_key(record)` — orden total garantizado

```mermaid
flowchart TD
    K(["_key(record)"]) --> D["days = floor(getTime() / 86,400,000)"]
    D --> C["close = record.close ?? 0"]
    C --> OUT(["return days × 10⁸ + close"])
```

> El factor `× 10⁸` garantiza que **la fecha domina siempre sobre el precio**:
> - Diferencia entre días consecutivos: 10⁸ (100 millones)
> - Diferencia máxima de close en un día: ~38,000
> - `10⁸ >> 38,000` → la fecha nunca se "contamina" con el precio

### Comparación de claves para registros reales

| Registro          | días epoch | close        | Clave (_key)             |
|-------------------|------------|--------------|---------------------------|
| EC  - 2021-01-04  | 18,631     | 2,450.00     | 1,863,100,002,450         |
| PF  - 2021-01-04  | 18,631     | 38,000.00    | 1,863,100,038,000         |
| EC  - 2021-01-05  | 18,632     | 2,500.00     | 1,863,200,002,500         |

> La clave de EC-05 es **mayor** que la de PF-04 porque la fecha es posterior. El orden `date ASC → close ASC` se preserva correctamente.

---

## 6. Distribución de Registros en Cubetas

### Con n = 63,893 → bucketCount = √63,893 ≈ 253

```mermaid
flowchart LR
    subgraph CUBETAS["253 cubetas de BucketSort"]
        C0["Bucket 0\n~252 registros\n(fechas más tempranas)"]
        C1["Bucket 1\n~252 registros"]
        CM["..."]
        CN["Bucket 252\n~252 registros\n(fechas más recientes)"]
        C0 ~~~ C1 ~~~ CM ~~~ CN
    end

    subgraph ORDEN["Orden dentro de cada bucket"]
        IS["InsertionSort\npor _key() = date + close\nO((252)²) ≈ 63,000 ops/bucket"]
    end

    CUBETAS --> ORDEN
    ORDEN --> CONCAT["Concatenar → array ordenado ✓"]
```

---

## 7. Implementación en el Proyecto

### Jerarquía de clases

```mermaid
classDiagram
    class Sorter {
        +name : string
        +complexity : Object
        +compare(a, b) int
        +swap(arr, i, j) void
        +execute(data) Result
        #_sort(arr)* abstract
    }

    class BucketSort {
        +complexity : Object
        #_sort(arr) void
        -_key(record) number
        -_insertionSort(bucket) void
    }

    Sorter <|-- BucketSort : extends
```

### Flujo completo en la API REST

```mermaid
sequenceDiagram
    actor Cliente as 🌐 Cliente HTTP
    participant R as algoritmos.routes.js
    participant C as AlgoritmosController
    participant S as AlgoritmosService
    participant Rep as AlgoritmosRepository
    participant DB as PostgreSQL
    participant BS as BucketSort

    Cliente->>R: GET /api/v1/algoritmos/bucketsort
    R->>C: controller.ejecutar(req, res, next)
    C->>S: ejecutarAlgoritmo("bucketsort")
    S->>Rep: obtenerTodos()
    Rep->>DB: SELECT ... FROM stock_data
    DB-->>Rep: 63,893 rows
    Rep-->>S: Array<Object>
    S->>BS: execute(data)
    Note over BS: Calcular min/max claves
    Note over BS: Crear 253 cubetas
    Note over BS: Distribuir 63,893 registros
    Note over BS: InsertionSort en cada cubeta
    Note over BS: Concatenar cubetas
    BS-->>S: { sorted, executionTimeMs, size, complexity }
    S-->>C: resultado
    C-->>Cliente: 200 OK · JSON { success, data, meta: { n: 63893 } }
```

---

## 8. Resultados Medidos

| Dataset              | n       | Tiempo aproximado | Observación                                         |
|----------------------|---------|-------------------|---------------------------------------------------------|
| Solo ECOPETROL (EC)  | ~1,264  | ~2 ms             | k = 35 cubetas, ~36 registros/cubeta                    |
| Dataset completo     | ~63,893 | ~80 ms            | k = 253 cubetas, ~252 registros/cubeta                  |

---

## 9. Comparación con Otros Algoritmos

| Algoritmo           | Mejor       | Promedio       | Peor     | Espacio    | Estable |
|---------------------|-------------|----------------|----------|------------|---------|
| **BucketSort**      | O(n + k)    | O(n + n²/k)   | O(n²)    | O(n + k)   | ✅ Sí   |
| PigeonholeSort      | O(n + rango)| O(n + rango)   | O(n + rango)| O(n + rango)| ✅ Sí |
| RadixSort           | O(n · d)    | O(n · d)       | O(n · d) | O(n + k)   | ✅ Sí   |
| TimSort             | O(n)        | O(n log n)     | O(n log n)| O(n)      | ✅ Sí   |
| QuickSort           | O(n log n)  | O(n log n)     | O(n²)    | O(log n)   | ❌ No   |

Es eficiente cuando los datos se distribuyen de forma uniforme. La clave usada aquí combina fecha y precio de cierre para respetar el criterio primario (fecha) y el de desempate (close).

---

## Complejidad Big-O

| Caso       | Tiempo            | Espacio    |
|------------|-------------------|------------|
| Mejor      | O(n + k)          | O(n + k)   |
| Promedio   | O(n + n²/k)       | O(n + k)   |
| Peor       | O(n²)             | O(n + k)   |

> `k` = número de buckets = `floor(√n)`.  
> El caso promedio O(n + n²/k) coincide con O(n) cuando k = n (un bucket por elemento).  
> El peor caso ocurre si todos los elementos caen en el mismo bucket (degeneración a InsertionSort sobre n elementos).

---

## Visualización paso a paso

### Dataset simplificado (8 registros)

```
Registros (clave = días*1e8 + close):
  A: key = 186.3000 (2021-01-04, close=0.0000)
  B: key = 186.3038 (2021-01-04, close=38.0000)
  C: key = 186.3025 (2021-01-04, close=25.0000)
  D: key = 186.4500 (2021-01-05, close=500.0000)
  E: key = 186.4100 (2021-01-05, close=100.0000)
  F: key = 186.5000 (2021-01-06, close=0.0000)
  G: key = 186.5900 (2021-01-06, close=900.0000)
  H: key = 186.4050 (2021-01-05, close=50.0000)

  n = 8   →   bucketCount = floor(√8) = 2
  min = 186.3000   max = 186.5900   range = 0.2900
```

### Paso 1 — Distribución en buckets

```
normalized = (key - min) / range
idx = min(floor(normalized * 2), 1)  ← bucketCount=2

  A: (186.3000 - 186.3000) / 0.29 = 0.000 → bucket 0
  B: (186.3038 - 186.3000) / 0.29 = 0.131 → bucket 0
  C: (186.3025 - 186.3000) / 0.29 = 0.086 → bucket 0
  D: (186.4500 - 186.3000) / 0.29 = 0.517 → bucket 1
  E: (186.4100 - 186.3000) / 0.29 = 0.379 → bucket 0
  F: (186.5000 - 186.3000) / 0.29 = 0.690 → bucket 1
  G: (186.5900 - 186.3000) / 0.29 = 1.000 → bucket 1
  H: (186.4050 - 186.3000) / 0.29 = 0.362 → bucket 0

  bucket[0] = [A, B, C, E, H]
  bucket[1] = [D, F, G]
```

### Paso 2 — InsertionSort por bucket

```
  bucket[0] = [A, B, C, E, H]  →  InsertionSort  →  [A, C, B, H, E]
                                   ↑ por comparador date ASC → close ASC

  bucket[1] = [D, F, G]         →  InsertionSort  →  [F, D, G]
              (todos en días distintos → ya casi ordenados)
```

### Paso 3 — Concatenar

```
  Resultado: [A, C, B, H, E, F, D, G]
              ↑ ordenado por fecha ASC → close ASC ✓
```

### Escalamiento con buckets

```
n = 1,264  →  bucketCount = floor(√1264) ≈ 35
n = 63,893 →  bucketCount = floor(√63893) ≈ 252

Con distribución uniforme: ≈ n/k elementos por bucket
  n=63,893, k=252 → ~254 elementos/bucket → InsertionSort rápido
```

---

## Implementación en este proyecto

```
_key(record) → days * 1e8 + close   ← combina fecha y precio

_sort(arr)
  ├── Encontrar min y max de claves
  ├── bucketCount = floor(√n)
  ├── Crear buckets vacíos
  ├── Distribuir por normalización
  ├── for each bucket → _insertionSort(bucket)
  └── Reconstruir arr concatenando buckets

_insertionSort(bucket)  ← InsertionSort estándar con compare()
```

---

## Resultado medido

| Dataset          | n      | Tiempo    |
|------------------|--------|-----------|
| ECOPETROL        | 1,264  | ~1.70 ms  |
| Dataset completo | 63,893 | estimado  |

> Posición en carrera ECOPETROL: **2do lugar** de 12 algoritmos.
> Segundo más rápido gracias a la distribución eficiente por rangos de fecha.
