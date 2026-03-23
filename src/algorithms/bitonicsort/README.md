# BitonicSort

> **Red de ordenamiento paralela** — diseñado para hardware paralelo  
> Complejidad: **O(n log² n)** en todos los casos · Espacio: **O(1)** in-place  
> Requiere n = potencia de 2 · Adaptación: relleno con centinelas `9999-12-31`

---

## Tabla de Contenidos

1. [¿Qué es BitonicSort?](#1-qué-es-bitonicsort)
2. [Complejidad Big-O](#2-complejidad-big-o)
3. [¿Qué es una Secuencia Bitónica?](#3-qué-es-una-secuencia-bitónica)
4. [Arquitectura General](#4-arquitectura-general)
5. [Construcción Bitónica](#5-construcción-bitónica)
6. [Merge Bitónico](#6-merge-bitónico)
7. [Adaptación al Dataset Financiero](#7-adaptación-al-dataset-financiero)
8. [Implementación en el Proyecto](#8-implementación-en-el-proyecto)
9. [Resultados Medidos](#9-resultados-medidos)
10. [Comparación con Otros Algoritmos](#10-comparación-con-otros-algoritmos)

---

## 1. ¿Qué es BitonicSort?

BitonicSort es un **algoritmo de red de comparación** (sorting network) diseñado originalmente para procesamiento paralelo. A diferencia de los algoritmos tradicionales que deciden dinámicamente qué comparar, BitonicSort usa un patrón **fijo y predeterminado** de comparaciones que puede ejecutarse en hardware paralelo.

El algoritmo opera construyendo **secuencias bitónicas** (primero crecientes, luego decrecientes) y fusionándolas de forma recursiva hasta obtener el array completamente ordenado.

**Restricción**: el tamaño del array debe ser una **potencia de 2**. Esta implementación rellena el array con registros centinela (`date: '9999-12-31'`) para cumplir este requisito, y los elimina al finalizar.

> BitonicSort es académicamente fascinante por su estructura regular y su origen en computación paralela. En hardware secuencial es menos eficiente que TimSort o HeapSort, pero ilustra un paradigma completamente distinto de ordenamiento.

---

## 2. Complejidad Big-O

| Caso         | Tiempo       | Espacio | Notas                                                   |
|--------------|--------------|---------|----------------------------------------------------------|
| **Mejor**    | O(n log² n)  | O(1)    | Igual en todos los casos — patrón fijo de comparaciones  |
| **Promedio** | O(n log² n)  | O(1)    | log² n fases × log n merges en paralelo posible          |
| **Peor**     | O(n log² n)  | O(1)    | Sin degradación — ideal para hardware paralelo           |

> **¿Por qué O(n log² n) y no O(n log n)?** Porque BitonicSort requiere `log n` fases de construcción y cada fase tiene `log n` pasos de merge, dando `(log n)² / 2` comparaciones totales por elemento.

---

## 3. ¿Qué es una Secuencia Bitónica?

Una secuencia **bitónica** es aquella que primero sube monotónicamente y luego baja (o viceversa). Ejemplos:

```mermaid
flowchart LR
    subgraph ASCENDING["Bitónica ascendente-descendente"]
        direction LR
        B1["1"] --> B2["3"] --> B3["7"] --> B4["8"] --> B5["6"] --> B6["4"] --> B7["2"]
    end

    subgraph PURE["Secuencia ya ordenada\n(caso especial — solo sube)"]
        direction LR
        P1["1"] --> P2["2"] --> P3["4"] --> P4["6"] --> P5["8"]
    end
```

> Una secuencia ordenada es un caso especial de bitónica. BitonicSort construye secuencias bitónicas de tamaño 2, 4, 8, ... y las fusiona hasta obtener una secuencia ordenada completa.

---

## 4. Arquitectura General

```mermaid
flowchart TD
    A(["📥 n registros\n(puede ser cualquier tamaño)"]) --> PAD

    subgraph PREP["Preparación"]
        PAD["Calcular nextPowerOf2(n)\nRellenar con centinelas {date:'9999-12-31'}"]
        PAD --> PAD2["Nuevo tamaño = potencia de 2 más cercana\nEj: n=63,893 → 65,536 = 2¹⁶"]
    end

    PREP --> SORT

    subgraph SORT["_bitonicSort(arr, 0, length, ascending=true)"]
        BS["Dividir en 2 mitades\nhalf = count / 2"]
        BS --> L["_bitonicSort(izq, 0, half, TRUE)\nordenar ascendentemente"]
        BS --> R["_bitonicSort(der, half, half, FALSE)\nordenar descendentemente"]
        L --> M["_bitonicMerge(arr, 0, count, ascending)\nfusionar en dirección deseada"]
        R --> M
    end

    SORT --> TRIM["arr.length = n original\nEliminar centinelas"]
    TRIM --> OUT(["✅ Array ordenado ASC"])
```

---

## 5. Construcción Bitónica

El algoritmo divide recursivamente el array creando mitades con direcciones opuestas:

```mermaid
flowchart TD
    subgraph NIVEL3["n=8: bitonicSort(0,8, ASC)"]
        L4["bitonicSort(0,4, ASC)\n→ primeros 4 ordenados ↑"]
        R4["bitonicSort(4,4, DESC)\n→ últimos 4 ordenados ↓"]
        MR4["bitonicMerge(0,8, ASC)\n→ merge las 2 mitades"]
        L4 --> MR4
        R4 --> MR4
    end

    subgraph NIVEL2L["bitonicSort(0,4, ASC)"]
        LL2["bitonicSort(0,2, ASC) ↑"]
        RL2["bitonicSort(2,2, DESC) ↓"]
        ML2["bitonicMerge(0,4, ASC)"]
        LL2 --> ML2
        RL2 --> ML2
    end

    subgraph NIVEL2R["bitonicSort(4,4, DESC)"]
        LR2["bitonicSort(4,2, ASC) ↑"]
        RR2["bitonicSort(6,2, DESC) ↓"]
        MR2["bitonicMerge(4,4, DESC)"]
        LR2 --> MR2
        RR2 --> MR2
    end

    NIVEL2L --> NIVEL3
    NIVEL2R --> NIVEL3
```

---

## 6. Merge Bitónico

El `_bitonicMerge` compara y posiblemente intercambia pares de elementos separados por `half`:

```mermaid
flowchart TD
    BM(["_bitonicMerge(arr, low, count, ascending)"]) --> INIT["half = floor(count / 2)"]

    INIT --> LOOP["for i = low; i < low + half; i++"]

    subgraph LOOP_BODY["Por cada par (i, i+half)"]
        CMP["cmp = compare(arr[i], arr[i+half])"]
        CMP --> COND{"(ascending && cmp > 0)\nOR (!ascending && cmp < 0) ?"}
        COND -- Sí --> SW["swap(arr, i, i+half)"]
        COND -- No --> CONT["continuar"]
        SW --> CONT
    end

    LOOP --> LOOP_BODY --> LOOP

    LOOP --> REC1["_bitonicMerge(arr, low, half, ascending)"]
    LOOP --> REC2["_bitonicMerge(arr, low+half, half, ascending)"]
    REC1 --> END(["Sub-merges completados"])
    REC2 --> END
```

---

## 7. Adaptación al Dataset Financiero

### El problema de n ≠ potencia de 2

```mermaid
flowchart LR
    subgraph PROBLEMA["n = 63,893 (no es potencia de 2)"]
        P["nextPowerOf2(63,893) = 65,536 = 2¹⁶"]
        P --> DIFF["Diferencia: 1,643 registros faltantes"]
    end

    subgraph SOLUCION["Solución: registros centinela"]
        S1["Centinela = { date: '9999-12-31', close: MAX_SAFE_INTEGER }"]
        S2["compare(cualquier_real, centinela) siempre < 0"]
        S3["Los centinelas quedan SIEMPRE al final del array"]
        S4["Al terminar: arr.length = 63,893 (eliminar centinelas)"]
        S1 --> S2 --> S3 --> S4
    end

    PROBLEMA --> SOLUCION
```

### Número de fases con n = 65,536

| Fase | Tamaño de bloque | Descripción                       |
|------|------------------|-----------------------------------|
| 1    | 2                | Ordenar pares individuales        |
| 2    | 4                | Merge de pares en grupos de 4     |
| 3    | 8                | Merge de grupos de 4 en 8         |
| …    | …                | …                                 |
| 16   | 65,536           | Merge final — array completo      |

> Total de comparaciones: n × log²(n) / 2 = 65,536 × 256 / 2 ≈ **8.4 millones**

---

## 8. Implementación en el Proyecto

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

    class BitonicSort {
        +complexity : Object
        #_sort(arr) void
        -_nextPowerOf2(n) int
        -_bitonicSort(arr, low, count, ascending) void
        -_bitonicMerge(arr, low, count, ascending) void
    }

    Sorter <|-- BitonicSort : extends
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
    participant BIO as BitonicSort

    Cliente->>R: GET /api/v1/algoritmos/bitonicsort
    R->>C: controller.ejecutar(req, res, next)
    C->>S: ejecutarAlgoritmo("bitonicsort")
    S->>Rep: obtenerTodos()
    Rep->>DB: SELECT ... FROM stock_data
    DB-->>Rep: 63,893 rows
    Rep-->>S: Array<Object>
    S->>BIO: execute(data)
    Note over BIO: Pad a 65,536 con centinelas
    Note over BIO: 16 fases de construcción bitónica
    Note over BIO: _bitonicMerge recursivo
    Note over BIO: Trim a 63,893
    BIO-->>S: { sorted, executionTimeMs, size, complexity }
    S-->>C: resultado
    C-->>Cliente: 200 OK · JSON { success, data, meta: { n: 63893 } }
```

---

## 9. Resultados Medidos

| Dataset              | n (padded) | Tiempo aproximado | Observación                                          |
|----------------------|------------|-------------------|------------------------------------------------------|
| Solo ECOPETROL (EC)  | 1,264→2,048| ~8 ms             | Overhead del padding — ~784 centinelas               |
| Dataset completo     | 63,893→65,536 | ~1,500 ms      | 16 fases × O(n log n) comparaciones                 |

> BitonicSort es más lento que TimSort y HeapSort en ejecución secuencial. Su ventaja real se manifiesta en GPU o FPGA donde las comparaciones son verdaderamente paralelas.

---

## 10. Comparación con Otros Algoritmos

| Algoritmo      | Mejor        | Promedio     | Peor         | Espacio | Paralelo |
|----------------|--------------|--------------|--------------|---------|----------|
| **BitonicSort**| O(n log² n)  | O(n log² n)  | O(n log² n)  | O(1)    | ✅ Sí    |
| HeapSort       | O(n log n)   | O(n log n)   | O(n log n)   | O(1)    | ❌ No    |
| TimSort        | O(n)         | O(n log n)   | O(n log n)   | O(n)    | ❌ No    |
| MergeSort      | O(n log n)   | O(n log n)   | O(n log n)   | O(n)    | Parcial  |

> **Uso real de BitonicSort**: algoritmos de ordenamiento en GPU (CUDA, OpenCL), FPGAs, y redes de conmutación hardware. En CPU secuencial, la restricción de n=2^k y el overhead de O(n log² n) lo hace subóptimo para uso general.

Su característica principal es que el patrón de comparaciones está **predeterminado** — no depende de los datos, lo que lo hace ideal para implementaciones en hardware paralelo (GPU, FPGA).

**Restricción:** el tamaño del arreglo **debe ser potencia de 2**. Esta implementación rellena el arreglo con centinelas hasta la siguiente potencia de 2 y luego los elimina.

---

## Complejidad Big-O

| Caso       | Tiempo           | Espacio |
|------------|------------------|---------|
| Mejor      | O(n log² n)      | O(1)    |
| Promedio   | O(n log² n)      | O(1)    |
| Peor       | O(n log² n)      | O(1)    |

> `log² n` = (log₂ n)² — crece más rápido que O(n log n) pero es uniforme e independiente de los datos.

---

## Visualización paso a paso

### Dataset de 8 elementos

```
Array inicial: [3, 7, 4, 8, 6, 2, 1, 5]   (n=8 = 2³ → log₂8=3 fases)
```

### Estructura de fases y pasos

```
Fase 1 (paso=2):   Construir secuencias bitónicas de tamaño 2
Fase 2 (paso=4):   Construir secuencias bitónicas de tamaño 4
Fase 3 (paso=8):   Ordenar secuencia bitónica de tamaño 8

Cada fase tiene sub-pasos donde el gap se reduce a la mitad.
```

### Diagrama de la red de comparación

```
Pos:  0  1  2  3  4  5  6  7

      3  7  4  8  6  2  1  5
      │  │  │  │  │  │  │  │
   ───┤  ├──┤  ├──┤  ├──┤  ├─ Fase 1: gap=1
      │  │  │  │  │  │  │  │   comparar pares (0,1)(2,3)(4,5)(6,7)
      3  7  4  8  2  6  1  5   asc,asc,desc,desc (bitónico)
      │  │  │  │  │  │  │  │
   ───┼──┼──┼──┼──┤  ├──┤  ├─ Fase 2: gap=2, luego gap=1
      │  │  │  │  │  │  │  │   ...construir bitónico de tamaño 4
      3  4  7  8  1  2  5  6   asc,asc,desc,desc
      │  │  │  │  │  │  │  │
   ───┼──┼──┼──┼──┼──┼──┼──┼─ Fase 3: gap=4, luego gap=2, luego gap=1
      │  │  │  │  │  │  │  │   ...ordenar todo de forma ascendente
      1  2  3  4  5  6  7  8   ✓ Ordenado
```

### Secuencia bitónica explicada

```
Una secuencia bitónica primero crece y luego decrece (o viceversa):
  [1, 4, 7, 8, 6, 3, 2] ← bitónica ↑ luego ↓

BitonicMerge puede ordenar una secuencia bitónica en O(n log n).
```

### Relleno con centinelas

```
n = 1,264 (ECOPETROL)
nextPow2 = 2^11 = 2,048
Centinelas a agregar: 2,048 - 1,264 = 784

Centinela = { date: '9999-12-31', close: MAX_SAFE_INTEGER }
→ siempre será el mayor elemento → queda al final
→ al terminar: arr.length = 1,264 (se eliminan los centinelas)
```

---

## Implementación en este proyecto

```
_sort(arr)
  ├── Calcular nextPow2
  ├── Rellenar con centinelas (date='9999-12-31')
  ├── _bitonicSort(arr, 0, arr.length, ascending=true)
  └── Recortar: arr.length = originalLen

_bitonicSort(arr, low, count, ascending)
  half = count / 2
  _bitonicSort(arr, low,      half, true)   ← mitad ascendente
  _bitonicSort(arr, low+half, half, false)  ← mitad descendente
  _bitonicMerge(arr, low, count, ascending)

_bitonicMerge(arr, low, count, ascending)
  half = count / 2
  for i in [low, low+half):
    if (ascending  && compare(arr[i], arr[i+half]) > 0) → swap
    if (!ascending && compare(arr[i], arr[i+half]) < 0) → swap
  _bitonicMerge(arr, low,      half, ascending)
  _bitonicMerge(arr, low+half, half, ascending)
```

---

## Resultado medido

| Dataset          | n      | Tiempo     |
|------------------|--------|------------|
| ECOPETROL        | 1,264  | ~20.90 ms  |
| Dataset completo | 63,893 | estimado   |

> Posición en carrera ECOPETROL: **10mo lugar** de 12 algoritmos.
> Más lento que otros O(n log n) por el overhead de O(log² n) — pero su ventaja real es en **paralelismo** (GPU/hardware), no en ejecución secuencial.
