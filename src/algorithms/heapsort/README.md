# HeapSort

> **Algoritmo basado en Max-Heap** — selección eficiente del máximo  
> Complejidad: **O(n log n)** en todos los casos · Espacio: **O(1)** in-place  
> Garantía de rendimiento: no degradable · No estable

---

## Tabla de Contenidos

1. [¿Qué es HeapSort?](#1-qué-es-heapsort)
2. [Complejidad Big-O](#2-complejidad-big-o)
3. [¿Qué es un Max-Heap?](#3-qué-es-un-max-heap)
4. [Arquitectura General](#4-arquitectura-general)
5. [Fase 1 — Construcción del Heap (Heapify)](#5-fase-1--construcción-del-heap-heapify)
6. [Fase 2 — Extracción Ordenada](#6-fase-2--extracción-ordenada)
7. [Aplicación al Dataset Financiero](#7-aplicación-al-dataset-financiero)
8. [Implementación en el Proyecto](#8-implementación-en-el-proyecto)
9. [Resultados Medidos](#9-resultados-medidos)
10. [Comparación con Otros Algoritmos](#10-comparación-con-otros-algoritmos)

---

## 1. ¿Qué es HeapSort?

HeapSort usa el array como una estructura de datos implícita de **Max-Heap** (montículo máximo). Trabaja en dos fases:

1. **Construcción**: transforma el array en un Max-Heap donde `arr[0]` es siempre el elemento mayor
2. **Extracción**: extrae repetidamente el máximo (siempre en `arr[0]`), lo coloca al final del array y restaura la propiedad del heap

A diferencia de SelectionSort (que también extrae repetidamente el máximo), HeapSort usa la estructura del heap para encontrar el máximo en **O(log n)** en lugar de O(n).

> **Ventaja clave**: HeapSort garantiza O(n log n) incluso en el peor caso, sin necesitar espacio adicional (in-place). Es la opción ideal cuando la memoria es escasa y se necesita una garantía firme de rendimiento.

---

## 2. Complejidad Big-O

| Caso         | Tiempo     | Espacio | Notas                                               |
|--------------|------------|---------|-----------------------------------------------------|
| **Mejor**    | O(n log n) | O(1)    | Igual en todos los casos — comportamiento predecible|
| **Promedio** | O(n log n) | O(1)    | heapify en O(log n) × n extracciones               |
| **Peor**     | O(n log n) | O(1)    | No existe degradación cuadrática                    |

---

## 3. ¿Qué es un Max-Heap?

Un **Max-Heap** es un árbol binario completo donde cada nodo es **mayor o igual** que sus hijos. En HeapSort se representa **implícitamente** en el propio array:

```mermaid
flowchart TD
    subgraph HEAP["Max-Heap representado en array"]
        A0["arr[0]\n(raíz = máximo)"]
        A1["arr[1]\n(hijo izq de 0)"]
        A2["arr[2]\n(hijo der de 0)"]
        A3["arr[3]\n(hijo izq de 1)"]
        A4["arr[4]\n(hijo der de 1)"]
        A5["arr[5]\n(hijo izq de 2)"]

        A0 --> A1
        A0 --> A2
        A1 --> A3
        A1 --> A4
        A2 --> A5
    end

    subgraph FORMULAS["Relaciones de índices"]
        F1["padre(i) = floor((i-1)/2)"]
        F2["hijo_izq(i) = 2i + 1"]
        F3["hijo_der(i) = 2i + 2"]
    end
```

> **Propiedad del Max-Heap**: `arr[i] ≥ arr[2i+1]` y `arr[i] ≥ arr[2i+2]` para todo nodo `i`.  
> En este proyecto, "mayor" significa **fecha posterior o, en empate, precio de cierre mayor**.

---

## 4. Arquitectura General

```mermaid
flowchart TD
    A(["📥 Entrada\nn registros stock_data"]) --> B

    subgraph FASE1["FASE 1 — Construir Max-Heap (Build Heap)"]
        B["for i = floor(n/2)-1; i >= 0; i--:"]
        B --> C["_heapify(arr, n, i)\n← heapify desde nodos hoja hacia raíz"]
        C --> B
        B --> D["Max-Heap construido\narr[0] = registro con mayor fecha/close"]
    end

    D --> FASE2

    subgraph FASE2["FASE 2 — Extracción ordenada"]
        E["for i = n-1; i > 0; i--:"]
        E --> F["swap(arr, 0, i)\n← mover máximo al final"]
        F --> G["_heapify(arr, i, 0)\n← restaurar heap con tamaño reducido"]
        G --> E
    end

    FASE2 --> OUT(["✅ Array ordenado ASC\n(mínimos al frente — Max-Heap invierte el orden)"])
```

---

## 5. Fase 1 — Construcción del Heap (Heapify)

La función `_heapify` garantiza que el subárbol con raíz en `i` satisfaga la propiedad del Max-Heap:

```mermaid
flowchart TD
    HF(["_heapify(arr, n, i)"]) --> INIT["largest = i\nleft = 2i + 1\nright = 2i + 2"]

    INIT --> CL{"left < n AND\ncompare(arr[left], arr[largest]) > 0 ?"}
    CL -- Sí --> SL["largest = left"]
    CL -- No --> CR

    SL --> CR{"right < n AND\ncompare(arr[right], arr[largest]) > 0 ?"}
    CR -- Sí --> SR["largest = right"]
    CR -- No --> CHECK

    SR --> CHECK{"largest ≠ i ?"}
    CHECK -- No --> END(["return — subárbol ya es Max-Heap"])
    CHECK -- Sí --> SW["swap(arr, i, largest)"]
    SW --> REC["_heapify(arr, n, largest)\n← propagar hacia abajo (sift-down)"]
    REC --> END
```

### Ejemplo — Construir Max-Heap de [4, 10, 3, 5, 1]

```mermaid
flowchart TD
    subgraph INICIAL["Array inicial como árbol"]
        R["4 (idx=0)"] --> N1["10 (idx=1)"]
        R --> N2["3 (idx=2)"]
        N1 --> N3["5 (idx=3)"]
        N1 --> N4["1 (idx=4)"]
    end

    INICIAL --> H1["heapify(arr, 5, 1)\n10 vs 5 vs 1 → 10 ya es max"]

    H1 --> H0["heapify(arr, 5, 0)\n4 vs 10 vs 3 → swap(0,1) → [10,4,3,5,1]"]

    H0 --> H02["heapify(arr, 5, 1)\n4 vs 5 vs 1 → swap(1,3) → [10,5,3,4,1]"]

    H02 --> FINAL["Max-Heap: [10, 5, 3, 4, 1]\narr[0]=10 es el máximo ✓"]
```

---

## 6. Fase 2 — Extracción Ordenada

```mermaid
flowchart TD
    E0(["Heap: [10, 5, 3, 4, 1]\ni = n-1 = 4"])

    E0 --> S1["swap(0, 4) → [1, 5, 3, 4, |10|]\nheapify(arr, 4, 0)"]
    S1 --> H1["[5, 4, 3, 1, |10|]\narr[4]=10 fijo ✓"]

    H1 --> S2["swap(0, 3) → [1, 4, 3, |5|, 10]\nheapify(arr, 3, 0)"]
    S2 --> H2["[4, 1, 3, |5|, 10]\narr[3]=5 fijo ✓"]

    H2 --> S3["swap(0, 2) → [3, 1, |4|, 5, 10]\nheapify(arr, 2, 0)"]
    S3 --> H3["[3, 1, |4|, 5, 10]\narr[2]=4 fijo ✓"]

    H3 --> S4["swap(0, 1) → [1, |3|, 4, 5, 10]\ní=0 → fin"]
    S4 --> FINAL(["Resultado: [1, 3, 4, 5, 10] ✓"])
```

---

## 7. Aplicación al Dataset Financiero

### Propiedad del heap en contexto OHLCV

En el Max-Heap construido sobre `stock_data`, `arr[0]` siempre contiene el registro con la **fecha más reciente** (y, en empate, el **precio de cierre más alto**):

```mermaid
flowchart TD
    MAXH(["arr[0] = máximo del heap"]) --> INTERP["Registro con:\n• date más reciente, O\n• misma date + close más alto"]
    INTERP --> EX["Ejemplo:\n{symbol: 'PF', date: '2024-12-31', close: 42,000}"]
```

### Verificación de la propiedad del heap con registros reales

```mermaid
flowchart TD
    subgraph HEAP_FIN["Max-Heap sobre stock_data (parcial)"]
        ROOT["arr[0]\n2024-12-31 / PF / 42,000"]
        N1["arr[1]\n2024-12-31 / EC / 3,100"]
        N2["arr[2]\n2024-12-30 / PF / 41,800"]
        ROOT --> N1
        ROOT --> N2
    end

    HEAP_FIN --> PROP["Propiedad: ROOT ≥ N1 ✓\ncompare(2024-12-31/PF, 2024-12-31/EC)\n→ misma fecha, 42000 > 3100 → ROOT mayor ✓"]
```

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

    class HeapSort {
        +complexity : Object
        #_sort(arr) void
        -_heapify(arr, n, i) void
    }

    Sorter <|-- HeapSort : extends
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
    participant HS as HeapSort

    Cliente->>R: GET /api/v1/algoritmos/heapsort
    R->>C: controller.ejecutar(req, res, next)
    C->>S: ejecutarAlgoritmo("heapsort")
    S->>Rep: obtenerTodos()
    Rep->>DB: SELECT ... FROM stock_data
    DB-->>Rep: 63,893 rows
    Rep-->>S: Array<Object>
    S->>HS: execute(data)
    Note over HS: Fase 1: Build Max-Heap O(n)
    Note over HS: Fase 2: 63,892 extracciones × O(log n)
    HS-->>S: { sorted, executionTimeMs, size, complexity }
    S-->>C: resultado
    C-->>Cliente: 200 OK · JSON { success, data, meta: { n: 63893 } }
```

---

## 9. Resultados Medidos

| Dataset              | n       | Tiempo aproximado | Observación                                          |
|----------------------|---------|-------------------|------------------------------------------------------|
| Solo ECOPETROL (EC)  | ~1,264  | ~3 ms             | O(n log n) constante — sin degradación               |
| Dataset completo     | ~63,893 | ~200 ms           | Garantía O(n log n) — mejor que QuickSort con datos ord. |

---

## 10. Comparación con Otros Algoritmos

| Algoritmo      | Mejor      | Promedio   | Peor       | Espacio    | Estable |
|----------------|------------|------------|------------|------------|---------|
| **HeapSort**   | O(n log n) | O(n log n) | O(n log n) | **O(1)**   | ❌ No   |
| TimSort        | O(n)       | O(n log n) | O(n log n) | O(n)       | ✅ Sí   |
| QuickSort      | O(n log n) | O(n log n) | O(n²)      | O(log n)   | ❌ No   |
| MergeSort      | O(n log n) | O(n log n) | O(n log n) | O(n)       | ✅ Sí   |
| SelectionSort  | O(n²)      | O(n²)      | O(n²)      | O(1)       | ❌ No   |

> **Conclusión**: HeapSort es la mejor opción cuando se requiere **O(1) de espacio** y **garantía de O(n log n) en el peor caso**. Su desventaja es que no es estable y tiene peor rendimiento en caché que QuickSort debido al patrón de acceso no secuencial al array.

Garantiza O(n log n) en **todos los casos** (mejor, promedio y peor) con uso de memoria O(1), lo que lo hace predecible y eficiente en memoria.

---

## Complejidad Big-O

| Caso       | Tiempo         | Espacio |
|------------|----------------|---------|
| Mejor      | O(n log n)     | O(1)    |
| Promedio   | O(n log n)     | O(1)    |
| Peor       | O(n log n)     | O(1)    |

> Ventaja sobre QuickSort: **no tiene peor caso O(n²)**.  
> Desventaja: en la práctica es más lento que QuickSort por peor localidad de caché.

---

## Visualización paso a paso

```
Array inicial: [4, 10, 3, 5, 1]   (n = 5)
```

### Fase 1 — Construir Max-Heap (heapify bottom-up)

```
Como árbol binario (índices):
          4(0)
         /    \
       10(1)  3(2)
      /    \
    5(3)   1(4)

Heapify desde i = floor(5/2)-1 = 1, hasta i = 0:

  i=1: hijo izq=5(3), hijo der=1(4). mayor hijo=5(pos 3)
       compare(5, 10) < 0 → no swap
       Árbol sin cambios.

  i=0: hijo izq=10(1), hijo der=3(2). mayor hijo=10(pos 1)
       compare(10, 4) > 0 → SWAP(0, 1)
       → [10, 4, 3, 5, 1]
       Recursivo heapify en pos 1:
         hijo izq=5(3), hijo der=1(4). mayor hijo=5(pos 3)
         compare(5, 4) > 0 → SWAP(1, 3)
         → [10, 5, 3, 4, 1]

Max-Heap construido: [10, 5, 3, 4, 1]
          10(0)
         /    \
        5(1)  3(2)
       /    \
     4(3)   1(4)
```

### Fase 2 — Extraer máximos uno a uno

```
Paso 1: SWAP(0, 4) → [1, 5, 3, 4, 10]   (10 queda en su posición final)
        Heapify en [1, 5, 3, 4] (heap size=4):
        → [5, 4, 3, 1, |10]

Paso 2: SWAP(0, 3) → [1, 4, 3, 5, |10]
        Heapify en [1, 4, 3] (heap size=3):
        → [4, 1, 3, |5, 10]

Paso 3: SWAP(0, 2) → [3, 1, 4, |5, 10]
        Heapify en [3, 1] (heap size=2):
        → [3, 1, |4, 5, 10]

Paso 4: SWAP(0, 1) → [1, 3, |4, 5, 10]
        Heapify en [1] (heap size=1): nada

Final: [1, 3, 4, 5, 10]  ✓
```

### Diagrama del proceso completo

```
   Construir Heap          Extraer máximos
  ┌──────────────┐    ┌────────────────────┐
  │ heapify(n/2) │    │ for i = n-1 to 1:  │
  │ heapify(n/2-1│    │   swap(0, i)        │
  │ ...          │    │   heapify(i, 0)     │
  │ heapify(0)   │    └────────────────────┘
  └──────────────┘
  Costo: O(n)          Costo: O(n log n)
```

---

## Implementación en este proyecto

```
_sort(arr)
  ├── Fase 1: construir max-heap
  │     for i = floor(n/2)-1 downto 0:
  │       _heapify(arr, n, i)
  └── Fase 2: extraer máximos
        for i = n-1 downto 1:
          swap(arr, 0, i)
          _heapify(arr, i, 0)

_heapify(arr, n, i)
  largest = i
  left  = 2*i + 1
  right = 2*i + 2
  if left  < n && compare(arr[left],  arr[largest]) > 0: largest = left
  if right < n && compare(arr[right], arr[largest]) > 0: largest = right
  if largest ≠ i:
    swap(arr, i, largest)
    _heapify(arr, n, largest)   ← recursivo hacia abajo
```

**Criterio de ordenamiento** (heredado de `Sorter.compare()`):
1. `date` ASC (fecha de cotización)
2. `close` ASC (precio de cierre — desempate)

---

## Resultado medido

| Dataset          | n      | Tiempo    |
|------------------|--------|-----------|
| ECOPETROL        | 1,264  | ~5.56 ms  |
| Dataset completo | 63,893 | estimado  |

> Posición en carrera ECOPETROL: **7mo lugar** de 12 algoritmos.
> Garantía de O(n log n) en todos los casos — ideal cuando se requiere tiempo predecible.
