# TimSort

> **Algoritmo híbrido estable** · Insertion Sort + Merge Sort  
> Diseñado por Tim Peters (2002) · Estándar en Python, Java, Android y Rust  
> Complejidad promedio: **O(n log n)** · Espacio: **O(n)**

---

## Tabla de Contenidos

1. [¿Qué es TimSort?](#1-qué-es-timsort)
2. [Complejidad Big-O](#2-complejidad-big-o)
3. [Arquitectura General](#3-arquitectura-general)
4. [Fase 1 — Detección y Ordenamiento de Runs](#4-fase-1--detección-y-ordenamiento-de-runs)
5. [Fase 2 — Merge de Runs](#5-fase-2--merge-de-runs)
6. [Aplicación al Dataset Financiero](#6-aplicación-al-dataset-financiero)
7. [Implementación en el Proyecto](#7-implementación-en-el-proyecto)
8. [Resultados Medidos](#8-resultados-medidos)
9. [Comparación con Otros Algoritmos](#9-comparación-con-otros-algoritmos)

---

## 1. ¿Qué es TimSort?

TimSort es un algoritmo de ordenación **híbrido, estable y de alto rendimiento** que combina dos algoritmos clásicos:

- **Insertion Sort** — eficiente para subconjuntos pequeños (≤ 32 elementos)
- **Merge Sort** — robusto para combinar segmentos ya ordenados

Su idea central es explotar el **orden parcial natural** que existe en datos reales. En lugar de tratar el array como completamente desordenado, detecta *runs* (secuencias ya ordenadas), las normaliza y las fusiona eficientemente.

> En datos financieros históricos como `stock_data`, los registros suelen llegar agrupados por símbolo y con fechas en orden creciente desde el proceso ETL. Esto activa el comportamiento **O(n)** del mejor caso de TimSort.

---

## 2. Complejidad Big-O

| Caso         | Tiempo       | Espacio | Condición                                      |
|--------------|--------------|---------|------------------------------------------------|
| **Mejor**    | O(n)         | O(n)    | Array ya ordenado — runs naturales detectados  |
| **Promedio** | O(n log n)   | O(n)    | Datos con orden parcial (caso real frecuente)  |
| **Peor**     | O(n log n)   | O(n)    | Datos completamente invertidos                 |

> A diferencia de QuickSort, TimSort **garantiza O(n log n) incluso en el peor caso** y es **estable** (preserva el orden relativo de registros iguales).

---

## 3. Arquitectura General

El algoritmo opera en dos fases secuenciales sobre el array de registros OHLCV:

```mermaid
flowchart TD
    A(["📥 Entrada\nn registros stock_data"]) --> B

    subgraph FASE1["FASE 1 — InsertionSort"]
        B["Dividir array en bloques\nde tamaño RUN = 32"]
        B --> C["Aplicar _insertionSort()\nen cada bloque individualmente"]
        C --> D["Cada bloque queda\nordenado por date ASC → close ASC"]
    end

    D --> E

    subgraph FASE2["FASE 2 — Merge"]
        E["Tomar bloques adyacentes\nde a pares"]
        E --> F["Fusionar con _merge()\ncomparando puntero i vs j"]
        F --> G["Duplicar tamaño de ventana\nsize × 2"]
        G --> H{¿Queda más\nde un bloque?}
        H -- Sí --> E
        H -- No --> I
    end

    I(["✅ Salida\nArray ordenado completo"])
```

---

## 4. Fase 1 — Detección y Ordenamiento de Runs

### ¿Qué es un run?

Un **run** es una ventana de tamaño fijo (`RUN = 32`) sobre el array. TimSort aplica Insertion Sort dentro de cada ventana para garantizar que ese segmento quede ordenado antes de pasar a la fase de merge.

### Ejemplo visual con RUN = 3 (simplificado)

Dado el array `[4, 8, 13, 9, 6, 3, 21, 53, 11]`:

```mermaid
flowchart LR
    subgraph ORIGINAL["Array original"]
        direction LR
        O1["4"] --- O2["8"] --- O3["13"] --- O4["9"] --- O5["6"] --- O6["3"] --- O7["21"] --- O8["53"] --- O9["11"]
    end

    subgraph IDENTIFICADOS["Runs identificados (RUN = 3)"]
        direction LR
        R1["Run 1\n4 · 8 · 13\n(ascendente ✓)"]
        R2["Run 2\n9 · 6 · 3\n(descendente ✗)"]
        R3["Run 3\n21 · 53 · 11\n(mixto)"]
    end

    subgraph NORMALIZADOS["Después de InsertionSort por run"]
        direction LR
        S1["Run 1\n4 · 8 · 13\nsin cambios ✓"]
        S2["Run 2\n3 · 6 · 9\nreversado ✓"]
        S3["Run 3\n11 · 21 · 53\nordenado ✓"]
    end

    ORIGINAL --> IDENTIFICADOS --> NORMALIZADOS
```

> Los runs **descendentes** se revierten in-place — este es el comportamiento que muestran las imágenes de referencia (pink → green).

### Cómo funciona `_insertionSort` internamente

```mermaid
flowchart TD
    INS(["_insertionSort(arr, left=3, right=5)\nSegmento: [9, 6, 3]"]) --> I1

    I1["i = left+1 = 4\nkey = arr[4] = 6"] --> C1
    C1{"compare(key=6, arr[j=3]=9) < 0 ?"} -- Sí --> D1["arr[4] = arr[3] = 9\nj = 2"]
    D1 --> C2{"j >= left\n2 >= 3 ?"} -- No --> E1["arr[j+1] = key\narr[3] = 6"]
    C1 -- No --> E1

    E1 --> I2["i = 5\nkey = arr[5] = 3"]
    I2 --> C3{"compare(key=3, arr[j=4]=9) < 0 ?"} -- Sí --> D2["arr[5] = 9\nj = 3"]
    D2 --> C4{"compare(key=3, arr[j=3]=6) < 0 ?"} -- Sí --> D3["arr[4] = 6\nj = 2"]
    D3 --> C5{"j >= left\n2 >= 3 ?"} -- No --> E2["arr[3] = 3"]

    E2 --> OUT(["Resultado: [3, 6, 9] ✓"])
```

---

## 5. Fase 2 — Merge de Runs

Una vez que todos los bloques están individualmente ordenados, TimSort los fusiona en rondas sucesivas. Cada ronda duplica el tamaño de la ventana de fusión.

### Algoritmo de Merge (Two-Pointer)

```mermaid
flowchart TD
    subgraph ENTRADA["Entrada: 2 subarreglos ordenados"]
        IZQ["Izquierdo (i → )\n[3, 6, 9]"]
        DER["Derecho (j → )\n[4, 8, 13]"]
    end

    ENTRADA --> LOOP

    subgraph LOOP["Bucle while i < len(izq) AND j < len(der)"]
        CMP{"compare(izq[i], der[j]) ≤ 0 ?"}
        CMP -- Sí --> TI["result[k] = izq[i]\ni++, k++"]
        CMP -- No --> TJ["result[k] = der[j]\nj++, k++"]
        TI --> CMP
        TJ --> CMP
    end

    LOOP --> RESTO["Copiar elementos\nrestantes (i o j)"]
    RESTO --> OUT(["[3, 4, 6, 8, 9, 13] ✓"])
```

### Rondas de merge con RUN = 3 sobre 9 elementos

```mermaid
flowchart LR
    subgraph R0["Estado inicial (post InsertionSort)"]
        A0["[4,8,13]"] ~~~ B0["[3,6,9]"] ~~~ C0["[11,21,53]"]
    end

    subgraph R1["Ronda 1 (size = 3)"]
        AB["Merge([4,8,13], [3,6,9])\n→ [3,4,6,8,9,13]"] ~~~ CC["[11,21,53]\nsin par — pasa igual"]
    end

    subgraph R2["Ronda 2 (size = 6)"]
        FINAL["Merge([3,4,6,8,9,13], [11,21,53])\n→ [3,4,6,8,9,11,13,21,53]"]
    end

    R0 --> R1 --> R2
```

---

## 6. Aplicación al Dataset Financiero

### Estructura de `stock_data` relevante para TimSort

| Columna   | Tipo SQL        | Rol en el ordenamiento                                 |
|-----------|-----------------|--------------------------------------------------------|
| `date`    | `DATE`          | **Clave primaria** de comparación — `dateA < dateB`   |
| `close`   | `NUMERIC(18,4)` | **Desempate** — se usa cuando dos registros comparten fecha |
| `symbol`  | `VARCHAR(20)`   | Identifica el activo — no participa en la comparación |
| `open`    | `NUMERIC(18,4)` | Dato OHLCV — no participa en la comparación           |
| `volume`  | `NUMERIC(20,2)` | Dato OHLCV — no participa en la comparación           |

### Comparador `Sorter.compare(a, b)` — lógica aplicada

```mermaid
flowchart TD
    CMP(["compare(a, b)"]) --> D1{"new Date(a.date)\n< new Date(b.date) ?"}
    D1 -- Sí --> R1(["return -1\na tiene fecha anterior → va primero"])
    D1 -- No --> D2{"new Date(a.date)\n> new Date(b.date) ?"}
    D2 -- Sí --> R2(["return +1\nb tiene fecha anterior → va primero"])
    D2 -- No --> R3(["return a.close − b.close\nMisma fecha → menor cierre va primero"])
```

### Ejemplo real con registros OHLCV

Supongamos estos 4 registros crudos en `stock_data`:

| symbol | date         | close      |
|--------|--------------|------------|
| `PF`   | `2021-01-04` | `38,000.0` |
| `EC`   | `2021-01-04` | `2,450.0`  |
| `PF`   | `2021-01-05` | `38,200.0` |
| `EC`   | `2021-01-05` | `2,500.0`  |

**Orden resultante tras TimSort** (`date ASC → close ASC`):

| # | symbol | date         | close      | Razón del orden                                    |
|---|--------|--------------|------------|-----------------------------------------------------|
| 1 | `EC`   | `2021-01-04` | `2,450.0`  | Misma fecha que PF-04 → `close` menor gana          |
| 2 | `PF`   | `2021-01-04` | `38,000.0` | Misma fecha que EC-04 → `close` mayor queda después |
| 3 | `EC`   | `2021-01-05` | `2,500.0`  | Fecha posterior → `close` menor gana               |
| 4 | `PF`   | `2021-01-05` | `38,200.0` | Fecha posterior → `close` mayor queda después       |

### Distribución de runs con n = 63,893 registros

```mermaid
flowchart TD
    DS(["📦 stock_data\nn = 63,893 registros\n≈ 10 activos × 6,389 días promedio"])
    DS --> FASE1

    subgraph FASE1["Fase 1 — 1,997 bloques × InsertionSort (RUN = 32)"]
        B0["Bloque 0\nregistros [0..31]"]
        B1["Bloque 1\nregistros [32..63]"]
        B2["Bloque 2\nregistros [64..95]"]
        BN["...\nBloque 1,996\nregistros [63,872..63,893]"]
        B0 ~~~ B1 ~~~ B2 ~~~ BN
    end

    FASE1 --> FASE2

    subgraph FASE2["Fase 2 — 11 rondas de Merge"]
        M1["Ronda 1  (size=32)  → 999 merges"]
        M2["Ronda 2  (size=64)  → 499 merges"]
        M3["Ronda 3  (size=128) → 249 merges"]
        M4["Ronda 4  (size=256) → 124 merges"]
        M5["..."]
        M11["Ronda 11 (size=32,768) → 1 merge final"]
        M1 --> M2 --> M3 --> M4 --> M5 --> M11
    end

    FASE2 --> OUT(["✅ Array ordenado\ndate ASC → close ASC\nn = 63,893"])
```

## 9. Comparación con Otros Algoritmos

| Algoritmo               | Mejor       | Promedio     | Peor         | Espacio    | Estable |
|-------------------------|-------------|--------------|--------------|------------|---------|
| **TimSort**             | **O(n)**    | **O(n log n)**| **O(n log n)**| O(n)      | ✅ Sí   |
| MergeSort               | O(n log n)  | O(n log n)   | O(n log n)   | O(n)       | ✅ Sí   |
| QuickSort               | O(n log n)  | O(n log n)   | **O(n²)**    | O(log n)   | ❌ No   |
| HeapSort                | O(n log n)  | O(n log n)   | O(n log n)   | **O(1)**   | ❌ No   |
| SelectionSort           | O(n²)       | O(n²)        | O(n²)        | O(1)       | ❌ No   |
| GnomeSort               | O(n)        | O(n²)        | O(n²)        | O(1)       | ✅ Sí   |
| BinaryInsertionSort     | O(n)        | O(n²)        | O(n²)        | O(1)       | ✅ Sí   |

> **Conclusión para este proyecto**: TimSort es la opción más equilibrada para `stock_data`.  
> Su mejor caso O(n) se activa cuando los datos ya llegan parcialmente ordenados por fecha  
> desde el proceso ETL — situación habitual con datos OHLCV de fuentes como Yahoo Finance.

> Posición en carrera ECOPETROL: **6to lugar** de 12 algoritmos.

---

## ¿Por qué usar TimSort?

- Datos reales frecuentemente tienen orden parcial (series temporales ya casi ordenadas por fecha)
- Estable: registros con igual `date` y `close` mantienen su orden relativo
- Balance óptimo entre uso de CPU y memoria
- Es el estándar en producción para ordenamiento de objetos
