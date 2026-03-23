# BinaryInsertionSort

> **Insertion Sort con búsqueda binaria** para encontrar la posición de inserción  
> Complejidad comparaciones: **O(n log n)** · Desplazamientos: **O(n²)**  
> Espacio: **O(1)** in-place · Estable · Óptimo en comparaciones, no en escrituras

---

## Tabla de Contenidos

1. [¿Qué es BinaryInsertionSort?](#1-qué-es-binaryinsertionsort)
2. [Complejidad Big-O](#2-complejidad-big-o)
3. [Arquitectura General](#3-arquitectura-general)
4. [Búsqueda Binaria de la Posición](#4-búsqueda-binaria-de-la-posición)
5. [Desplazamiento e Inserción](#5-desplazamiento-e-inserción)
6. [Comparación con Insertion Sort Clásico](#6-comparación-con-insertion-sort-clásico)
7. [Aplicación al Dataset Financiero](#7-aplicación-al-dataset-financiero)
8. [Implementación en el Proyecto](#8-implementación-en-el-proyecto)
9. [Resultados Medidos](#9-resultados-medidos)
10. [Comparación con Otros Algoritmos](#10-comparación-con-otros-algoritmos)

---

## 1. ¿Qué es BinaryInsertionSort?

BinaryInsertionSort mejora Insertion Sort clásico reemplazando la **búsqueda lineal** de la posición de inserción por una **búsqueda binaria**. En cada iteración:

1. Toma el elemento `key = arr[i]` (el siguiente sin ordenar)
2. Usa búsqueda binaria sobre `arr[0..i-1]` (región ya ordenada) para encontrar la posición correcta en **O(log i)** comparaciones
3. Desplaza todos los elementos mayores una posición a la derecha en **O(i)** operaciones
4. Inserta `key` en la posición encontrada

**La trampa**: aunque las comparaciones bajan a O(n log n), los **desplazamientos** siguen siendo O(n²). La complejidad total de tiempo sigue siendo **O(n²)** en el caso promedio y peor.

> **Ventaja real**: BinaryInsertionSort brilla cuando las **comparaciones son costosas** (comparadores complejos como el de `stock_data` que involucra `new Date()`) y los desplazamientos son baratos. En esos casos, el número reducido de comparaciones sí produce ganancias medibles.

---

## 2. Complejidad Big-O

| Caso         | Tiempo  | Comparaciones  | Desplazamientos | Espacio |
|--------------|---------|----------------|-----------------|---------|
| **Mejor**    | O(n)    | O(n log n)     | O(n)            | O(1)    |
| **Promedio** | O(n²)   | O(n log n)     | O(n²)           | O(1)    |
| **Peor**     | O(n²)   | O(n log n)     | O(n²)           | O(1)    |

> El mejor caso O(n) ocurre cuando el array ya está ordenado: la búsqueda binaria siempre encuentra que `key ≥ arr[i-1]` (inserta al final), y el bucle de desplazamiento no itera. Igual que GnomeSort, activa el mejor caso con `stock_data` pre-ordenado.

---

## 3. Arquitectura General

```mermaid
flowchart TD
    A(["📥 Entrada\nn registros stock_data"]) --> B

    subgraph OUTER["Bucle externo — for i = 1; i < n; i++"]
        B["key = arr[i]\n← el elemento a insertar"]
        B --> BS["insertPos = _binarySearch(arr, key, 0, i-1)\n← O(log i) comparaciones"]
        BS --> SHIFT["for j = i-1; j >= insertPos; j--:\narr[j+1] = arr[j]\n← desplazar hacia la derecha O(i)"]
        SHIFT --> INS["arr[insertPos] = key\n← insertar en posición correcta"]
        INS --> B
    end

    B --> OUT(["✅ Salida\nArray ordenado"])
```

---

## 4. Búsqueda Binaria de la Posición

La función `_binarySearch` encuentra el **primer índice** donde insertar `key` manteniendo el orden:

```mermaid
flowchart TD
    BS(["_binarySearch(arr, key, low=0, high=i-1)"]) --> LOOP

    subgraph LOOP["while low ≤ high"]
        MID["mid = floor((low + high) / 2)"]
        MID --> CMP{"compare(key, arr[mid]) < 0 ?"}
        CMP -- Sí\nkey va a la izquierda --> UH["high = mid - 1"]
        CMP -- No\nkey va a la derecha --> UL["low = mid + 1"]
        UH --> MID
        UL --> MID
    end

    LOOP --> RET(["return low\n← primera posición donde key puede insertarse"])
```

### Traza con array ordenado `[1, 3, 5, 7]` y key = 4

```mermaid
flowchart LR
    S0(["low=0, high=3\nmid=1, arr[1]=3\ncompare(4,3) ≥ 0 → low=2"])
    S0 --> S1(["low=2, high=3\nmid=2, arr[2]=5\ncompare(4,5) < 0 → high=1"])
    S1 --> S2(["low=2, high=1\nlow > high → FIN\nreturn low=2"])
    S2 --> OUT(["Insertar 4 en posición 2\n[1, 3, _, 5, 7] → [1, 3, 4, 5, 7] ✓"])
```

---

## 5. Desplazamiento e Inserción

Una vez encontrada `insertPos`, se desplazan los elementos:

```mermaid
flowchart TD
    SH(["Desplazar arr[insertPos..i-1] una posición a la derecha"]) --> LOOP2

    subgraph LOOP2["for j = i-1; j >= insertPos; j--"]
        ASN["arr[j+1] = arr[j]\n← copiar elemento"]
        ASN --> LOOP2
    end

    LOOP2 --> PLACE["arr[insertPos] = key\n← colocar key en el hueco creado"]
    PLACE --> DONE(["Región arr[0..i] queda ordenada ✓"])
```

### Ejemplo visual

```
Antes:  [1, 3, 5, 7, _]    key = 4, insertPos = 2
                             ↑ i=4

Shift:  [1, 3, _, 5, 7]    j=3: arr[4]=arr[3]=7
        [1, 3, _, 5, 7]    j=2: arr[3]=arr[2]=5
        
Insert: [1, 3, 4, 5, 7]    arr[2] = key = 4  ✓
```

---

## 6. Comparación con Insertion Sort Clásico

```mermaid
flowchart LR
    subgraph IS["Insertion Sort clásico"]
        I1["Búsqueda: j-- mientras arr[j] > key"]
        I2["Comparaciones: O(i) por iteración → O(n²) total"]
        I3["Desplazamiento: O(i) por iteración"]
        I4["Total: O(n²) comparaciones + O(n²) desplazamientos"]
        I1 --> I2 --> I3 --> I4
    end

    subgraph BIS["BinaryInsertionSort"]
        B1["Búsqueda binaria: O(log i) por iteración"]
        B2["Comparaciones: O(n log n) total ← MEJORA"]
        B3["Desplazamiento: O(i) por iteración (sin cambio)"]
        B4["Total: O(n log n) comparaciones + O(n²) desplazamientos"]
        B1 --> B2 --> B3 --> B4
    end

    IS -. "vs" .-> BIS
```

| Métrica              | Insertion Sort | BinaryInsertionSort | Mejora         |
|----------------------|----------------|---------------------|----------------|
| Comparaciones totales| O(n²)          | **O(n log n)**      | Significativa  |
| Desplazamientos      | O(n²)          | O(n²)               | Sin cambio     |
| Complejidad temporal | O(n²)          | O(n²)               | Sin cambio *   |

\* La constante oculta mejora cuando las comparaciones son costosas.

---

## 7. Aplicación al Dataset Financiero

### El comparador de `stock_data` — operaciones por comparación

```mermaid
flowchart TD
    CMP(["compare(key, arr[mid])"]) --> A["new Date(key.date) — parseo de string a Date"]
    A --> B["new Date(arr[mid].date) — parseo de string a Date"]
    B --> C{"dateA < dateB ?"}
    C -- Sí --> R1(["return -1"])
    C -- No --> D{"dateA > dateB ?"}
    D -- Sí --> R2(["return +1"])
    D -- No --> R3(["return key.close − arr[mid].close"])
```

> Cada comparación implica **2 parseos de fecha** (`new Date()`). Con Insertion Sort clásico se harían O(n²) ≈ 2×10⁹ parseos. BinaryInsertionSort reduce esto a O(n log n) ≈ 1M parseos — una reducción de ~2,000×.

### Operaciones sobre n = 63,893

| Operación                | Insertion Sort  | BinaryInsertionSort |
|--------------------------|-----------------|---------------------|
| Comparaciones            | ~2 × 10⁹        | ~1,024,000          |
| Parseos `new Date()`     | ~4 × 10⁹        | ~2,048,000          |
| Desplazamientos          | ~2 × 10⁹        | ~2 × 10⁹            |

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

    class BinaryInsertionSort {
        +complexity : Object
        #_sort(arr) void
        -_binarySearch(arr, key, low, high) int
    }

    Sorter <|-- BinaryInsertionSort : extends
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
    participant BIS as BinaryInsertionSort

    Cliente->>R: GET /api/v1/algoritmos/binaryinsertionsort
    R->>C: controller.ejecutar(req, res, next)
    C->>S: ejecutarAlgoritmo("binaryinsertionsort")
    S->>Rep: obtenerTodos()
    Rep->>DB: SELECT ... FROM stock_data
    DB-->>Rep: 63,893 rows
    Rep-->>S: Array<Object>
    S->>BIS: execute(data)
    Note over BIS: 63,892 iteraciones
    Note over BIS: _binarySearch: O(log i) comparaciones
    Note over BIS: Shift: O(i) desplazamientos por iteración
    BIS-->>S: { sorted, executionTimeMs, size, complexity }
    S-->>C: resultado
    C-->>Cliente: 200 OK · JSON { success, data, meta: { n: 63893 } }
```

---

## 9. Resultados Medidos

| Dataset              | n       | Tiempo aproximado | Observación                                          |
|----------------------|---------|-------------------|------------------------------------------------------|
| Solo ECOPETROL (EC)  | ~1,264  | ~50 ms            | Desplazamientos O(n²) dominan aunque comparaciones reducidas |
| Dataset completo     | ~63,893 | ~60-90 min*       | O(n²) desplazamientos con n grande                   |

\* Los desplazamientos O(n²) hacen este algoritmo impráctico para datasets grandes. Su ventaja real se nota cuando n ≤ 10,000.

---

## 10. Comparación con Otros Algoritmos

| Algoritmo               | Tiempo   | Comparaciones | Desplazamientos | Espacio | Estable |
|-------------------------|----------|---------------|-----------------|---------|---------|
| **BinaryInsertionSort** | O(n²)    | O(n log n)    | O(n²)           | O(1)    | ✅ Sí   |
| Insertion Sort          | O(n²)    | O(n²)         | O(n²)           | O(1)    | ✅ Sí   |
| GnomeSort               | O(n²)    | O(n²)         | O(n²)           | O(1)    | ✅ Sí   |
| TimSort                 | O(n log n)| O(n log n)   | O(n log n)      | O(n)    | ✅ Sí   |
| HeapSort                | O(n log n)| O(n log n)   | O(n log n)      | O(1)    | ❌ No   |

> **Conclusión**: BinaryInsertionSort es la opción ideal cuando el comparador es computacionalmente caro y n es pequeño-mediano (≤ 10,000). Para `stock_data` completo, los desplazamientos O(n²) anulan la ventaja de las comparaciones reducidas.

**Importante:** aunque las comparaciones se reducen a O(n log n), los **desplazamientos** (mover elementos para hacer espacio) siguen siendo O(n) por iteración, por lo que la complejidad de tiempo total sigue siendo O(n²). La mejora es en el número de comparaciones, no en el número de escrituras.

---

## Complejidad Big-O

| Caso       | Tiempo         | Espacio |
|------------|----------------|---------|
| Mejor      | O(n log n)     | O(1)    |
| Promedio   | O(n²)          | O(1)    |
| Peor       | O(n²)          | O(1)    |

> El mejor caso O(n log n) es solo en número de **comparaciones**.  
> En número de **desplazamientos** sigue siendo O(n²) en todos los casos.

---

## Visualización paso a paso

```
Array inicial: [5, 2, 8, 1, 3]
               ↑ ya "ordenado" (tamaño 1)
```

### Iteración i=1: insertar arr[1]=2

```
Subarreglo ordenado: [5]
Buscar posición para 2 mediante búsqueda binaria en [0..0]:
  mid=0: compare(2, 5) < 0  → high = -1
  → posición = low = 0

Desplazar [5] → [_, 5]
Insertar: arr[0] = 2

Estado: [2, 5, 8, 1, 3]
```

### Iteración i=2: insertar arr[2]=8

```
Subarreglo ordenado: [2, 5]
Búsqueda binaria en [0..1] para 8:
  mid=0: compare(8, 2) ≥ 0 → low = 1
  mid=1: compare(8, 5) ≥ 0 → low = 2
  → posición = low = 2

Desplazar []: nada que desplazar
Insertar: arr[2] = 8

Estado: [2, 5, 8, 1, 3]
```

### Iteración i=3: insertar arr[3]=1

```
Subarreglo ordenado: [2, 5, 8]
Búsqueda binaria en [0..2] para 1:
  mid=1: compare(1, 5) < 0  → high = 0
  mid=0: compare(1, 2) < 0  → high = -1
  → posición = low = 0

Desplazar [2, 5, 8] → [_, 2, 5, 8]
Insertar: arr[0] = 1

Estado: [1, 2, 5, 8, 3]
```

### Iteración i=4: insertar arr[4]=3

```
Subarreglo ordenado: [1, 2, 5, 8]
Búsqueda binaria en [0..3] para 3:
  mid=1: compare(3, 2) ≥ 0 → low = 2
  mid=2: compare(3, 5) < 0 → high = 1
  → posición = low = 2

Desplazar [5, 8] → [_, _, 5, 8] (en posición 2..3)
Insertar: arr[2] = 3

Estado: [1, 2, 3, 5, 8]  ✓
```

### Comparación con Insertion Sort clásico

```
                 BinaryInsertionSort   InsertionSort clásico
Comparaciones:    O(n log n)            O(n²)
Desplazamientos:  O(n²)                 O(n²)
─────────────────────────────────────────────────────────
Total tiempo:     O(n²)                 O(n²)   (mismo)
Código:           más complejo          más simple
Ventaja real:     Menos comparaciones   Más simple
```

### Búsqueda binaria visual

```
Subarreglo ordenado de 8 elementos: [A B C D E F G H]
Buscar posición para X:

Paso 1:  [A B C D | E F G H]  comparar con D (mid=3)
Paso 2:  [A B | C D]          comparar con B (mid=1)  ← si X<D
Paso 3:  [B | C]              comparar con C (mid=2)  ← si X>B
         → posición encontrada en 3 comparaciones vs 8 en secuencial
```

---

## Implementación en este proyecto

```
_sort(arr)
  for i = 1 to n-1:
    key = arr[i]
    insertPos = _binarySearch(arr, key, 0, i-1)
    for j = i-1 downto insertPos:
      arr[j+1] = arr[j]    ← desplazar hacia la derecha
    arr[insertPos] = key   ← insertar en posición correcta

_binarySearch(arr, key, low, high)
  while low <= high:
    mid = floor((low + high) / 2)
    if compare(key, arr[mid]) < 0:
      high = mid - 1     ← buscar en mitad izquierda
    else:
      low = mid + 1      ← buscar en mitad derecha
  return low             ← posición de inserción
```

---

## Resultado medido

| Dataset          | n      | Tiempo    |
|------------------|--------|-----------|
| ECOPETROL        | 1,264  | ~4.29 ms  |
| Dataset completo | 63,893 | estimado  |

> Posición en carrera ECOPETROL: **5to lugar** de 12 algoritmos.
> Sorprendentemente competitivo — los datos financieros tienen estructura favorable para la inserción (muchos ya están parcialmente en orden).
