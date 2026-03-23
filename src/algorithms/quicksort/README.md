# QuickSort

> **Algoritmo divide y vencerás con pivote** — Lomuto partition scheme  
> Complejidad promedio: **O(n log n)** · Peor caso: **O(n²)** (datos ya ordenados)  
> Espacio: **O(log n)** (pila de recursión) · In-place · No estable

---

## Tabla de Contenidos

1. [¿Qué es QuickSort?](#1-qué-es-quicksort)
2. [Complejidad Big-O](#2-complejidad-big-o)
3. [Arquitectura General](#3-arquitectura-general)
4. [Partición de Lomuto](#4-partición-de-lomuto)
5. [Árbol de Recursión](#5-árbol-de-recursión)
6. [El Peor Caso — Pivote Desfavorable](#6-el-peor-caso--pivote-desfavorable)
7. [Aplicación al Dataset Financiero](#7-aplicación-al-dataset-financiero)
8. [Implementación en el Proyecto](#8-implementación-en-el-proyecto)
9. [Resultados Medidos](#9-resultados-medidos)
10. [Comparación con Otros Algoritmos](#10-comparación-con-otros-algoritmos)

---

## 1. ¿Qué es QuickSort?

QuickSort es el algoritmo de ordenamiento **divide y vencerás** por excelencia. Selecciona un elemento **pivote**, reordena el array para que todos los elementos ≤ pivote queden a su izquierda y los > pivote a su derecha, y luego ordena recursivamente cada partición.

Esta implementación usa el esquema de **Lomuto**: el pivote es siempre `arr[high]` (último elemento de cada subarray), y la partición usa un puntero `i` que rastrea el límite de la región "menor o igual al pivote".

> En `stock_data`, los datos llegan pre-ordenados por fecha desde PostgreSQL. Esto **activa el peor caso O(n²)** de QuickSort con Lomuto (pivote = último elemento), ya que cada partición produce un subarreglo vacío y otro con n-1 elementos.

---

## 2. Complejidad Big-O

| Caso         | Tiempo     | Espacio    | Condición                                                   |
|--------------|------------|------------|-------------------------------------------------------------|
| **Mejor**    | O(n log n) | O(log n)   | Pivote siempre en la mediana — particiones equilibradas     |
| **Promedio** | O(n log n) | O(log n)   | Datos aleatorios — particiones aproximadamente simétricas   |
| **Peor**     | O(n²)      | O(n)       | Datos ya ordenados con pivote = último elemento             |

> El peor caso también ocurre con arrays **inversamente ordenados** o con muchos elementos iguales. Se puede mitigar usando **pivote aleatorio** o la estrategia **median-of-three**, pero esta implementación usa pivote fijo para simplificar.

---

## 3. Arquitectura General

```mermaid
flowchart TD
    A(["📥 execute(data) → _sort(arr)"]) --> QS

    subgraph QS["_quickSort(arr, low=0, high=n-1)"]
        CHECK{"low < high ?"}
        CHECK -- No --> DONE(["Subarray de 1 elemento\nya ordenado ✓"])
        CHECK -- Sí --> PART["pi = _partition(arr, low, high)"]
        PART --> LEFT["_quickSort(arr, low, pi-1)\n← subarray izquierdo"]
        PART --> RIGHT["_quickSort(arr, pi+1, high)\n→ subarray derecho"]
        LEFT --> CHECK
        RIGHT --> CHECK
    end

    QS --> OUT(["✅ Array ordenado in-place"])
```

---

## 4. Partición de Lomuto

La función `_partition` es el corazón de QuickSort. Coloca el pivote en su posición final y garantiza que todo lo menor esté a su izquierda:

```mermaid
flowchart TD
    PART(["_partition(arr, low, high)"]) --> PIV["pivot = arr[high]\ni = low - 1"]

    PIV --> LOOP["for j = low; j < high; j++"]

    subgraph LOOP_BODY["Cuerpo del bucle"]
        CMP{"compare(arr[j], pivot) ≤ 0 ?"}
        CMP -- Sí --> INC["i++\nswap(arr, i, j)\nArr[j] ≤ pivot → zona izquierda"]
        CMP -- No --> CONT["continuar\nArr[j] > pivot → zona derecha"]
        INC --> CONT
    end

    LOOP --> LOOP_BODY --> LOOP
    LOOP --> FIN["swap(arr, i+1, high)\ncolocar pivote en posición final"]
    FIN --> RET(["return i+1\n← índice final del pivote"])
```

### Traza con 5 elementos

Array: `[3, 6, 8, 10, 1]`, pivot = `arr[4] = 1`

```mermaid
flowchart LR
    S0(["[3, 6, 8, 10, 1]\ni=-1, pivot=1"])
    S0 --> C1{"arr[0]=3 ≤ 1 ?"} -- No --> C2
    C2{"arr[1]=6 ≤ 1 ?"} -- No --> C3
    C3{"arr[2]=8 ≤ 1 ?"} -- No --> C4
    C4{"arr[3]=10 ≤ 1 ?"} -- No --> FIN
    FIN["swap(i+1=0, high=4)\n[1, 6, 8, 10, 3]\nreturn 0"]
    FIN --> OUT(["Pivote 1 en posición 0 ✓\nIzquierda: [] · Derecha: [6,8,10,3]"])
```

---

## 5. Árbol de Recursión

Con array `[3, 6, 8, 10, 1, 11, 9]` (n=7):

```mermaid
flowchart TD
    R(["quickSort([3,6,8,10,1,11,9], 0, 6)\npivot=9 → pi=5"]) --> L1
    R --> R1

    L1(["quickSort([3,6,8,1,9,...], 0, 4)\npivot=1 → pi=0"]) --> L2
    L1 --> L3

    R1(["quickSort([...,11], 6, 6)\n1 elemento → base case ✓"])

    L2(["quickSort([], 0, -1)\nbase case ✓"])
    L3(["quickSort([3,6,8,9], 1, 4)\npivot=9 → pi=4"]) --> L4
    L3 --> L5

    L4(["quickSort([3,6,8], 1, 3)\n..."]) 
    L5(["quickSort([], 5, 4)\nbase case ✓"])
```

---

## 6. El Peor Caso — Pivote Desfavorable

```mermaid
flowchart TD
    subgraph PEOR["Datos ya ordenados [1,2,3,4,5] + Lomuto pivot=último"]
        P1["pivot=5 → [1,2,3,4] | [5] | []"]
        P2["pivot=4 → [1,2,3] | [4] | []"]
        P3["pivot=3 → [1,2] | [3] | []"]
        P4["pivot=2 → [1] | [2] | []"]
        P5["pivot=1 → base case ✓"]
        P1 --> P2 --> P3 --> P4 --> P5
    end

    PEOR --> NOTE["Árbol de recursión: lineal (altura n)\nTotal: n + (n-1) + ... + 1 = n(n-1)/2 comparaciones\n→ O(n²) ⚠️"]
```

> **Impacto en este proyecto**: los datos de `stock_data` llegan ordenados por fecha desde la query SQL, lo que activa el peor caso de esta implementación.

---

## 7. Aplicación al Dataset Financiero

### Criterio de comparación con el pivote

```mermaid
flowchart TD
    CMP(["compare(arr[j], pivot)\npivot = arr[high]"]) --> D1{"date_j < date_pivot ?"}
    D1 -- Sí --> R1(["≤ 0 → i++ ; swap(i,j)\narr[j] va a zona izquierda"])
    D1 -- No --> D2{"date_j > date_pivot ?"}
    D2 -- Sí --> R2(["+ 1 → no swap\narr[j] va a zona derecha"])
    D2 -- No --> R3(["close_j − close_pivot\n≤ 0 → izquierda · > 0 → derecha"])
```

### Profundidad de recursión con n = 63,893

| Escenario            | Profundidad pila  | Comparaciones     |
|----------------------|-------------------|-------------------|
| Caso promedio        | ~17 (log₂ n)      | ~63,893 × 17 ≈ 1M |
| Peor caso (ordenado) | 63,893            | ~2 × 10⁹ ⚠️       |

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

    class QuickSort {
        +complexity : Object
        #_sort(arr) void
        -_quickSort(arr, low, high) void
        -_partition(arr, low, high) int
    }

    Sorter <|-- QuickSort : extends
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
    participant QS as QuickSort

    Cliente->>R: GET /api/v1/algoritmos/quicksort
    R->>C: controller.ejecutar(req, res, next)
    C->>S: ejecutarAlgoritmo("quicksort")
    S->>Rep: obtenerTodos()
    Rep->>DB: SELECT ... FROM stock_data
    DB-->>Rep: 63,893 rows
    Rep-->>S: Array<Object>
    S->>QS: execute(data)
    Note over QS: _quickSort recursivo\npivot = arr[high] (Lomuto)\nin-place · O(log n) stack
    QS-->>S: { sorted, executionTimeMs, size, complexity }
    S-->>C: resultado
    C-->>Cliente: 200 OK · JSON { success, data, meta: { n: 63893 } }
```

---

## 9. Resultados Medidos

| Dataset              | n       | Tiempo aproximado | Observación                                          |
|----------------------|---------|-------------------|------------------------------------------------------|
| Solo ECOPETROL (EC)  | ~1,264  | ~4 ms             | Peor caso con datos ordenados — O(n²) visible        |
| Dataset completo     | ~63,893 | ~600-2000 ms      | Datos pre-ordenados activan el peor caso              |

> **Nota**: QuickSort sufre en este dataset porque los datos de `stock_data` llegan ordenados por `date ASC` desde PostgreSQL. Una mejora real sería usar **Fisher-Yates shuffle** previo, o elegir pivote aleatorio.

---

## 10. Comparación con Otros Algoritmos

| Algoritmo      | Mejor      | Promedio   | Peor       | Espacio    | Estable |
|----------------|------------|------------|------------|------------|---------|
| **QuickSort**  | O(n log n) | O(n log n) | **O(n²)**  | O(log n)   | ❌ No   |
| TimSort        | O(n)       | O(n log n) | O(n log n) | O(n)       | ✅ Sí   |
| HeapSort       | O(n log n) | O(n log n) | O(n log n) | **O(1)**   | ❌ No   |
| MergeSort      | O(n log n) | O(n log n) | O(n log n) | O(n)       | ✅ Sí   |
| TreeSort       | O(n log n) | O(n log n) | O(n²)      | O(n)       | ✅ Sí   |

> **Uso real de QuickSort**: en práctica es muy rápido con datos aleatorios porque su constante oculta es menor que MergeSort y HeapSort. Python, Java y muchos STD lo usan (con mejoras: median-of-three, introsort).

Es uno de los algoritmos más usados en la práctica por su excelente rendimiento promedio y su uso de memoria in-place. Esta implementación usa el **último elemento como pivote** (estrategia de Lomuto).

---

## Complejidad Big-O

| Caso       | Tiempo         | Espacio     |
|------------|----------------|-------------|
| Mejor      | O(n log n)     | O(log n)    |
| Promedio   | O(n log n)     | O(log n)    |
| Peor       | O(n²)          | O(n)        |

> El peor caso ocurre cuando el pivote siempre es el máximo o mínimo (datos ya ordenados con pivote en extremo).  
> El espacio O(log n) es para la **pila de recursión** (in-place sin memoria extra para datos).

---

## Visualización paso a paso

```
Array inicial: [5, 2, 8, 1, 9, 3]
                                ↑ pivote = 3 (último elemento)
```

### Partición de [5, 2, 8, 1, 9, 3]

```
pivote = 3   i = -1

j=0: arr[0]=5 vs pivote=3  →  compare(5,3)>0  →  NO mover
j=1: arr[1]=2 vs pivote=3  →  compare(2,3)<0  →  i=0, SWAP(0,1) → [2, 5, 8, 1, 9, 3]
j=2: arr[2]=8 vs pivote=3  →  compare(8,3)>0  →  NO mover
j=3: arr[3]=1 vs pivote=3  →  compare(1,3)<0  →  i=1, SWAP(1,3) → [2, 1, 8, 5, 9, 3]
j=4: arr[4]=9 vs pivote=3  →  compare(9,3)>0  →  NO mover

Colocar pivote: SWAP(i+1=2, high=5) → [2, 1, 3, 5, 9, 8]
                                            ↑
                             pivote=3 en posición final = 2
```

### División recursiva

```
[2, 1, 3, 5, 9, 8]
       ↑
     pivote en pos 2

Llamadas recursivas:
  quickSort([2, 1],  low=0, high=1)  ← elementos menores a 3
  quickSort([5, 9, 8], low=3, high=5) ← elementos mayores a 3
```

### Árbol de recursión

```
                [5, 2, 8, 1, 9, 3]
                        |
              pivote=3, pos=2
             /                   \
        [2, 1]                 [5, 9, 8]
       pivote=1                 pivote=8
      /       \                /        \
    []        [2]          [5]          [9]
                          pivote=5    pivote=9
                         /     \      /    \
                        []    []    []    []

Resultado final: [1, 2, 3, 5, 8, 9]  ✓
```

### Con datos financieros

```
n = 1,264 (ECOPETROL)
Profundidad promedio del árbol: log₂(1264) ≈ 10.3 niveles
Comparaciones promedio: 1,264 × 10.3 ≈ 13,000

Garantía importante:
  Los datos vienen de BD sin ORDER BY → orden "aleatorio"
  → riesgo de peor caso muy bajo en la práctica
```

---

## Implementación en este proyecto

```
_sort(arr)
  └── _quickSort(arr, 0, arr.length - 1)

_quickSort(arr, low, high)
  if low < high:
    pi = _partition(arr, low, high)
    _quickSort(arr, low, pi - 1)
    _quickSort(arr, pi + 1, high)

_partition(arr, low, high)
  pivot = arr[high]   ← Lomuto: último elemento
  i = low - 1
  for j = low to high-1:
    if compare(arr[j], pivot) <= 0:
      i++
      swap(arr, i, j)
  swap(arr, i+1, high)
  return i + 1
```

**Criterio de ordenamiento** (heredado de `Sorter.compare()`):
1. `date` ASC (fecha de cotización)
2. `close` ASC (precio de cierre — desempate)

---

## Resultado medido

| Dataset          | n      | Tiempo    |
|------------------|--------|-----------|
| ECOPETROL        | 1,264  | ~3.94 ms  |
| Dataset completo | 63,893 | estimado  |

> Posición en carrera ECOPETROL: **4to lugar** de 12 algoritmos.
> Excelente balance entre velocidad y uso de memoria (O(log n) de pila de recursión).
