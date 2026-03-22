# SelectionSort

> **Algoritmo de selección repetida del mínimo** — simple, in-place, no estable  
> Complejidad: **O(n²)** en todos los casos · Espacio: **O(1)**  
> Exactamente **n(n-1)/2** comparaciones — independiente del estado inicial del array

---

## Tabla de Contenidos

1. [¿Qué es SelectionSort?](#1-qué-es-selectionsort)
2. [Complejidad Big-O](#2-complejidad-big-o)
3. [Arquitectura General](#3-arquitectura-general)
4. [Funcionamiento Paso a Paso](#4-funcionamiento-paso-a-paso)
5. [Aplicación al Dataset Financiero](#5-aplicación-al-dataset-financiero)
6. [Implementación en el Proyecto](#6-implementación-en-el-proyecto)
7. [Resultados Medidos](#7-resultados-medidos)
8. [Comparación con Otros Algoritmos](#8-comparación-con-otros-algoritmos)

---

## 1. ¿Qué es SelectionSort?

SelectionSort divide el array en dos regiones: una **ordenada** (izquierda, crece en cada pasada) y una **no ordenada** (derecha, se reduce). En cada iteración:

1. Busca el **mínimo** de la región no ordenada
2. Lo intercambia con el primer elemento de la región no ordenada
3. La frontera avanza un paso hacia la derecha

Su principal característica — y limitación — es que realiza **siempre el mismo número de comparaciones** sin importar si el array ya está ordenado, casi ordenado o completamente invertido.

> En `stock_data` con ~63,893 registros, SelectionSort realiza **≈ 2 × 10⁹** comparaciones, lo que lo hace impráctica para datasets grandes. Su valor es académico: ilustra claramente el comportamiento cuadrático O(n²).

---

## 2. Complejidad Big-O

| Caso         | Tiempo  | Espacio | Comparaciones exactas         |
|--------------|---------|---------|-------------------------------|
| **Mejor**    | O(n²)   | O(1)    | n(n-1)/2 = n²/2 − n/2        |
| **Promedio** | O(n²)   | O(1)    | n(n-1)/2                      |
| **Peor**     | O(n²)   | O(1)    | n(n-1)/2                      |

> El número de **intercambios** sí varía: máximo n-1 en el peor caso (array invertido). Esto hace que SelectionSort sea más eficiente en escrituras que Bubble Sort, que puede hacer O(n²) intercambios.

---

## 3. Arquitectura General

```mermaid
flowchart TD
    A(["📥 Entrada\nn registros stock_data"]) --> B

    subgraph OUTER["Bucle externo — for i = 0; i < n-1"]
        B["minIdx = i\n(suponer que el mínimo está al inicio)"] --> INNER

        subgraph INNER["Bucle interno — for j = i+1; j < n"]
            J1{"compare(arr[j], arr[minIdx]) < 0 ?"}
            J1 -- Sí --> J2["minIdx = j"]
            J1 -- No --> J3["continuar"]
            J2 --> J3
        end

        INNER --> CHECK{"minIdx ≠ i ?"}
        CHECK -- Sí --> SW["swap(arr, i, minIdx)"]
        CHECK -- No --> SKIP["sin intercambio"]
        SW --> B
        SKIP --> B
    end

    OUTER --> OUT(["✅ Salida\nArray ordenado"])
```

---

## 4. Funcionamiento Paso a Paso

Array ejemplo: `[64, 25, 12, 22, 11]` (n = 5)

```mermaid
flowchart TD
    S0(["Estado inicial: [64, 25, 12, 22, 11]"])

    S0 --> I1
    subgraph P1["Pasada i=0 — buscar mínimo en [0..4]"]
        I1["minIdx = 0 (64)"] --> I1b
        I1b["j=1: 25 < 64 → minIdx=1"] --> I1c
        I1c["j=2: 12 < 25 → minIdx=2"] --> I1d
        I1d["j=3: 22 > 12 → sin cambio"] --> I1e
        I1e["j=4: 11 < 12 → minIdx=4"] --> SW1
        SW1["swap(0, 4) → [11, 25, 12, 22, 64]"]
    end

    SW1 --> I2
    subgraph P2["Pasada i=1 — buscar mínimo en [1..4]"]
        I2["minIdx = 1 (25)"] --> I2b
        I2b["j=2: 12 < 25 → minIdx=2"] --> I2c
        I2c["j=3: 22 > 12 → sin cambio"] --> I2d
        I2d["j=4: 64 > 12 → sin cambio"] --> SW2
        SW2["swap(1, 2) → [11, 12, 25, 22, 64]"]
    end

    SW2 --> OUT(["Continúa hasta i=3..."])
    OUT --> FINAL(["Resultado final: [11, 12, 22, 25, 64] ✓"])
```

---

## 5. Aplicación al Dataset Financiero

### Criterio de comparación heredado de `Sorter`

```mermaid
flowchart TD
    CMP(["compare(arr[j], arr[minIdx])"]) --> D1{"date_j < date_minIdx ?"}
    D1 -- Sí --> R1(["return -1 → minIdx = j"])
    D1 -- No --> D2{"date_j > date_minIdx ?"}
    D2 -- Sí --> R2(["return +1 → mantener minIdx"])
    D2 -- No --> R3(["return close_j − close_minIdx\nNegativo → minIdx = j si close menor"])
```

### Cantidad de operaciones sobre n = 63,893

| Operación               | Cantidad exacta                    | Observación                           |
|-------------------------|------------------------------------|---------------------------------------|
| **Comparaciones**       | 63,893 × 63,892 / 2 ≈ 2.04 × 10⁹  | Constante — no depende del orden       |
| **Intercambios (peor)** | 63,892                             | Solo 1 por pasada máximo               |
| **Intercambios (mejor)**| 0                                  | Si ya está ordenado — solo compara     |

```mermaid
flowchart LR
    subgraph REGION_ORD["Región ORDENADA (crece pasada a pasada)"]
        R1["[0]"] ~~~ R2["[1]"] ~~~ R3["[2]"] ~~~ RN["...[i-1]"]        
    end

    subgraph REGION_NO["Región NO ORDENADA (se reduce)"]
        N1["[i] ← próximo mínimo"] ~~~ N2["[i+1]"] ~~~ NN["...[n-1]"]
    end

    REGION_ORD -. "frontera i" .-> REGION_NO
```

---

## 6. Implementación en el Proyecto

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

    class SelectionSort {
        +complexity : Object
        #_sort(arr) void
    }

    Sorter <|-- SelectionSort : extends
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
    participant SS as SelectionSort

    Cliente->>R: GET /api/v1/algoritmos/selectionsort
    R->>C: controller.ejecutar(req, res, next)
    C->>S: ejecutarAlgoritmo("selectionsort")
    S->>Rep: obtenerTodos()
    Rep->>DB: SELECT ... FROM stock_data
    DB-->>Rep: 63,893 rows
    Rep-->>S: Array<Object>
    S->>SS: execute(data)
    Note over SS: 63,892 pasadas\n~2×10⁹ comparaciones\n≤ 63,892 intercambios
    SS-->>S: { sorted, executionTimeMs, size, complexity }
    S-->>C: resultado
    C-->>Cliente: 200 OK · JSON { success, data, meta: { n: 63893 } }
```

---

## 7. Resultados Medidos

| Dataset              | n       | Tiempo aproximado | Observación                                         |
|----------------------|---------|-------------------|-----------------------------------------------------|
| Solo ECOPETROL (EC)  | ~1,264  | ~300 ms           | O(n²) ya se nota — 800K comparaciones               |
| Dataset completo     | ~63,893 | ~20-40 min        | 2×10⁹ operaciones — impráctica para producción      |

> **Nota académica**: SelectionSort es útil para entender el comportamiento cuadrático, no para producción. Su ventaja es que minimiza el número de writes (intercambios), lo que puede ser relevante en memoria flash o hardware con writes costosos.

---

## 8. Comparación con Otros Algoritmos

| Algoritmo               | Mejor      | Promedio     | Peor     | Espacio | Writes       |
|-------------------------|------------|--------------|----------|---------|---------------|
| **SelectionSort**       | O(n²)      | O(n²)        | O(n²)    | O(1)    | **O(n) máx** |
| Bubble Sort             | O(n)       | O(n²)        | O(n²)    | O(1)    | O(n²)         |
| GnomeSort               | O(n)       | O(n²)        | O(n²)    | O(1)    | O(n²)         |
| InsertionSort           | O(n)       | O(n²)        | O(n²)    | O(1)    | O(n²)         |
| TimSort                 | O(n)       | O(n log n)   | O(n log n)| O(n)   | O(n log n)    |

> **Conclusión**: SelectionSort tiene el peor rendimiento de los 12 algoritmos del proyecto en datasets grandes. Su único indicador favorable es el número mínimo de intercambios.

---

## Complejidad Big-O

| Caso       | Tiempo    | Espacio |
|------------|-----------|---------|
| Mejor      | O(n²)     | O(1)    |
| Promedio   | O(n²)     | O(1)    |
| Peor       | O(n²)     | O(1)    |

> **Nota:** A diferencia de Bubble Sort, SelectionSort hace **n-1 swaps** en total (uno por iteración), lo que lo hace ventajoso cuando el costo de escritura/swap es muy alto en comparación al de lectura.

---

## Visualización paso a paso

```
Array inicial: [5, 2, 8, 1, 9, 3]
               ✗ = no ordenado   ✓ = ya ordenado
```

### Iteración 1 — buscar mínimo en [0..5]

```
[5, 2, 8, 1, 9, 3]
         ↑
    mínimo = 1 (pos 3)
    SWAP pos 0 ↔ pos 3

→ [1 | 2, 8, 5, 9, 3]
    ✓   ✗ ✗ ✗ ✗ ✗
```

### Iteración 2 — buscar mínimo en [1..5]

```
[1 | 2, 8, 5, 9, 3]
     ↑
mínimo = 2 (pos 1)
SWAP pos 1 ↔ pos 1 (no-op)

→ [1, 2 | 8, 5, 9, 3]
   ✓  ✓   ✗ ✗ ✗ ✗
```

### Iteración 3 — buscar mínimo en [2..5]

```
[1, 2 | 8, 5, 9, 3]
                ↑
          mínimo = 3 (pos 5)
          SWAP pos 2 ↔ pos 5

→ [1, 2, 3 | 5, 9, 8]
   ✓  ✓  ✓   ✗ ✗ ✗
```

### Iteraciones 4, 5 — completar

```
Iter 4: mínimo=5 en pos 3 → no-op → [1, 2, 3, 5 | 9, 8]
Iter 5: mínimo=8 en pos 5 → SWAP 4↔5 → [1, 2, 3, 5, 8 | 9]

Final: [1, 2, 3, 5, 8, 9]  ✓
```

### Comparaciones por iteración

```
Iteración:   1   2   3   4   5   Total
             5   4   3   2   1 = n(n-1)/2 = 15
                                 Siempre O(n²)
```

### Con datos financieros

```
n = 63,893 registros
Total de comparaciones = 63,893 × 63,892 / 2 ≈ 2,040,000,000
                                               ↑
                              ~2 mil millones de comparaciones
                              → Es el algoritmo MÁS LENTO
```

---

## Implementación en este proyecto

```
_sort(arr)
  for i = 0 to n-2:
    minIdx = i
    for j = i+1 to n-1:
      if compare(arr[j], arr[minIdx]) < 0:
        minIdx = j
    if minIdx ≠ i:
      swap(arr, i, minIdx)
```

**Criterio de ordenamiento** (heredado de `Sorter.compare()`):
1. `date` ASC (fecha de cotización)
2. `close` ASC (precio de cierre — desempate)

---

## Resultado medido

| Dataset          | n      | Tiempo      |
|------------------|--------|-------------|
| ECOPETROL        | 1,264  | ~211.58 ms  |
| Dataset completo | 63,893 | > 10 min    |

> Posición en carrera ECOPETROL: **12mo lugar (último)** de 12 algoritmos. 🐌
> Es el más lento por su complejidad O(n²) invariable.
> Ventaja: solo **n-1 swaps** totales (útil en teoría cuando los swaps son costosos).
