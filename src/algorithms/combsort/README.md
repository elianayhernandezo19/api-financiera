# CombSort

> **Mejora de Bubble Sort** con encogimiento de brecha (gap shrinking)  
> Complejidad promedio: **O(n² / 2^p)** · Espacio: **O(1)** · In-place  
> Factor de shrink: **1.3** — empíricamente óptimo para eliminar tortugas

---

## Tabla de Contenidos

1. [¿Qué es CombSort?](#1-qué-es-combsort)
2. [Complejidad Big-O](#2-complejidad-big-o)
3. [Arquitectura General](#3-arquitectura-general)
4. [El Problema de las Tortugas en Bubble Sort](#4-el-problema-de-las-tortugas-en-bubble-sort)
5. [Funcionamiento Paso a Paso](#5-funcionamiento-paso-a-paso)
6. [Aplicación al Dataset Financiero](#6-aplicación-al-dataset-financiero)
7. [Implementación en el Proyecto](#7-implementación-en-el-proyecto)
8. [Resultados Medidos](#8-resultados-medidos)
9. [Comparación con Otros Algoritmos](#9-comparación-con-otros-algoritmos)

---

## 1. ¿Qué es CombSort?

CombSort (1980, Włodzimierz Dobosiewicz) es una evolución de **Bubble Sort** que resuelve su principal debilidad: los elementos pequeños ubicados al final del array ("tortugas") tardan O(n) intercambios en llegar a su posición correcta.

La idea es simple: en lugar de comparar elementos **adyacentes** (brecha = 1), se comparan elementos separados por una **brecha grande** que se va reduciendo con cada pasada usando el factor de encogimiento **1.3**, hasta que la brecha llega a 1 (Bubble Sort clásico) y el array queda ordenado.

> En `stock_data`, los datos llegan parcialmente ordenados por fecha del proceso ETL. CombSort se beneficia de esto: las brechas grandes permiten que los elementos "tortuga" (fechas más antiguas al final) se muevan rápidamente al inicio.

---

## 2. Complejidad Big-O

| Caso         | Tiempo         | Espacio | Notas                                                   |
|--------------|----------------|---------|----------------------------------------------------------|
| **Mejor**    | O(n log n)     | O(1)    | Array casi ordenado — pocas pasadas con brecha grande    |
| **Promedio** | O(n² / 2^p)   | O(1)    | p = número de pasadas; mejora exponencialmente           |
| **Peor**     | O(n²)          | O(1)    | Datos completamente invertidos                           |

> La expresión **O(n² / 2^p)** refleja que cada pasada divide el trabajo por 2^1.3 ≈ 2.46x, eliminando el crecimiento cuadrático de Bubble Sort en la mayoría de los casos.

---

## 3. Arquitectura General

```mermaid
flowchart TD
    A(["📥 Entrada\nn registros stock_data"]) --> B

    B["gap = n\nshrink = 1.3\nsorted = false"] --> LOOP

    subgraph LOOP["Bucle principal — while !sorted"]
        G1["gap = floor(gap / 1.3)"]
        G1 --> G2{"gap ≤ 1 ?"}
        G2 -- Sí --> G3["gap = 1\nsorted = true"]
        G2 -- No --> G4["Mantener gap actual"]
        G3 --> PASS
        G4 --> PASS

        subgraph PASS["Pasada — for i = 0; i+gap < n; i++"]
            P1{"compare(arr[i],\narr[i+gap]) > 0 ?"}
            P1 -- Sí --> P2["swap(arr, i, i+gap)\nsorted = false"]
            P1 -- No --> P3["continuar"]
            P2 --> P3
        end
        PASS --> G1
    end

    LOOP --> OUT(["✅ Salida\nArray ordenado"])
```

---

## 4. El Problema de las Tortugas en Bubble Sort

```mermaid
flowchart LR
    subgraph BB["Bubble Sort — gap fijo = 1"]
        direction LR
        T1["🐢 Elemento pequeño\nal final del array"]
        T2["Necesita n-1 pasadas\npara llegar al inicio"]
        T3["Costo: O(n²) pasadas"]
        T1 --> T2 --> T3
    end

    subgraph CB["CombSort — gap inicial = n, reduce × 1.3"]
        direction LR
        C1["🐢 Elemento pequeño\nal final del array"]
        C2["Gap grande lo salta\ndirectamente al frente"]
        C3["Resuelto en O(log n)\npasadas de gap grande"]
        C1 --> C2 --> C3
    end

    BB -. "vs" .-> CB
```

---

## 5. Funcionamiento Paso a Paso

Array de ejemplo: `[8, 4, 1, 56, 3, -44, 23, -6, 28, 0]` (n = 10)

### Evolución de la brecha

```mermaid
flowchart LR
    G0["gap = 10\n(inicio)"]
    G1["gap = 7\n(10 / 1.3)"]
    G2["gap = 5\n(7 / 1.3)"]
    G3["gap = 3\n(5 / 1.3)"]
    G4["gap = 2\n(3 / 1.3)"]
    G5["gap = 1\n(Bubble Sort final)"]

    G0 --> G1 --> G2 --> G3 --> G4 --> G5
```

### Pasada con gap = 5 (comparaciones a distancia)

```mermaid
flowchart TD
    STA(["Array: [8, 4, 1, 56, 3, -44, 23, -6, 28, 0]"])

    C1{"arr[0]=8 vs arr[5]=-44\ncompare > 0 ?"} -- Sí --> S1["swap(0,5)\n[-44, 4, 1, 56, 3, 8, 23, -6, 28, 0]"]
    C2{"arr[1]=4 vs arr[6]=23\ncompare > 0 ?"} -- No --> SK2["sin cambio"]
    C3{"arr[2]=1 vs arr[7]=-6\ncompare > 0 ?"} -- Sí --> S3["swap(2,7)\n[-44, 4, -6, 56, 3, 8, 23, 1, 28, 0]"]
    C4{"arr[3]=56 vs arr[8]=28\ncompare > 0 ?"} -- Sí --> S4["swap(3,8)\n[-44, 4, -6, 28, 3, 8, 23, 1, 56, 0]"]
    C5{"arr[4]=3 vs arr[9]=0\ncompare > 0 ?"} -- Sí --> S5["swap(4,9)\n[-44, 4, -6, 28, 0, 8, 23, 1, 56, 3]"]

    STA --> C1 --> C2 --> C3 --> C4 --> C5
```

---

## 6. Aplicación al Dataset Financiero

### Criterio de comparación heredado de `Sorter`

```mermaid
flowchart TD
    CMP(["compare(arr[i], arr[i+gap])"]) --> D1{"date_i < date_i+gap ?"}
    D1 -- Sí --> R1(["return -1 → no swap"])
    D1 -- No --> D2{"date_i > date_i+gap ?"}
    D2 -- Sí --> R2(["return +1 → SWAP"])
    D2 -- No --> R3(["return close_i − close_i+gap\n+ → SWAP si close_i mayor"])
```

### Evolución de brechas sobre n = 63,893

| Pasada | Gap      | Comparaciones por pasada | Elemento desplazado máximo |
|--------|----------|--------------------------|----------------------------|
| 1      | 49,148   | 14,745                   | 49,148 posiciones           |
| 2      | 37,806   | 26,087                   | 37,806 posiciones           |
| 3      | 29,082   | 34,811                   | 29,082 posiciones           |
| …      | …        | …                        | …                           |
| ~40    | 1        | 63,892                   | 1 posición (Bubble final)   |

```mermaid
flowchart TD
    DS(["📦 n = 63,893 registros"]) --> P1

    subgraph EVOLUCION["Evolución de brechas (factor 1.3 × ~40 pasadas)"]
        P1["Pasada 1: gap=49,148\nTortugas eliminadas rápido"]
        P2["Pasadas 2-10: gap grande\nOrden grueso establecido"]
        P3["Pasadas 11-30: gap medio\nRefinamiento progresivo"]
        P4["Pasadas ~40: gap=1\nBubble Sort final"]
        P1 --> P2 --> P3 --> P4
    end

    P4 --> OUT(["✅ date ASC → close ASC"])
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

    class CombSort {
        -shrink : 1.3
        +complexity : Object
        #_sort(arr) void
    }

    Sorter <|-- CombSort : extends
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
    participant CS as CombSort

    Cliente->>R: GET /api/v1/algoritmos/combsort
    R->>C: controller.ejecutar(req, res, next)
    C->>S: ejecutarAlgoritmo("combsort")
    S->>Rep: obtenerTodos()
    Rep->>DB: SELECT ... FROM stock_data
    DB-->>Rep: 63,893 rows
    Rep-->>S: Array<Object>
    S->>CS: execute(data)
    Note over CS: gap=49,148 → reduce × 1.3\n~40 pasadas hasta gap=1
    CS-->>S: { sorted, executionTimeMs, size, complexity }
    S-->>C: resultado
    C-->>Cliente: 200 OK · JSON { success, data, meta: { n: 63893 } }
```

---

## 8. Resultados Medidos

| Dataset              | n       | Tiempo aproximado | Observación                                     |
|----------------------|---------|-------------------|-------------------------------------------------|
| Solo ECOPETROL (EC)  | ~1,264  | ~3 ms             | Pocas pasadas — datos casi ordenados por ETL    |
| Dataset completo     | ~63,893 | ~900 ms           | ~40 pasadas × hasta 63K comparaciones           |

> CombSort es considerablemente más lento que TimSort en este dataset porque no aprovecha el orden parcial existente. Cada pasada recorre el array completo independientemente del estado del orden.

---

## 9. Comparación con Otros Algoritmos

| Algoritmo           | Mejor      | Promedio       | Peor     | Espacio | Estable |
|---------------------|------------|----------------|----------|---------|---------|
| **CombSort**        | O(n log n) | O(n² / 2^p)   | O(n²)    | **O(1)**| ❌ No   |
| Bubble Sort         | O(n)       | O(n²)          | O(n²)    | O(1)    | ✅ Sí   |
| SelectionSort       | O(n²)      | O(n²)          | O(n²)    | O(1)    | ❌ No   |
| TimSort             | O(n)       | O(n log n)     | O(n log n)| O(n)   | ✅ Sí   |
| HeapSort            | O(n log n) | O(n log n)     | O(n log n)| O(1)   | ❌ No   |

> **Ventaja clave de CombSort**: usa O(1) de espacio adicional (in-place) y es significativamente mejor que Bubble Sort puro en datasets reales gracias al gap shrinking.

## Descripción

CombSort es una mejora de **Bubble Sort** que elimina su principal debilidad: las *tortugas* (elementos pequeños al final del arreglo que tardan muchas iteraciones en llegar al frente). Para lograrlo, en lugar de comparar siempre elementos adyacentes (gap=1), comienza con un gap grande y lo reduce progresivamente usando un factor de reducción de **1.3**.

Cuando el gap llega a 1, el algoritmo se comporta como Bubble Sort pero en ese punto el arreglo ya está casi ordenado, lo que resulta en muy pocas pasadas finales.

---

## Complejidad Big-O

| Caso       | Tiempo         | Espacio |
|------------|----------------|---------|
| Mejor      | O(n log n)     | O(1)    |
| Promedio   | O(n² / 2^p)    | O(1)    |
| Peor       | O(n²)          | O(1)    |

> `p` representa el número de incrementos (pasadas). El factor 1/2^p viene de que el gap se reduce por 1.3 en cada pasada. En la práctica se comporta mucho mejor que O(n²) puro.

---

## Visualización paso a paso

```
Array inicial: [8, 4, 1, 7, 2, 6, 3, 5]   (n = 8)
```

### Iteración 1 — gap = floor(8 / 1.3) = 6

```
Indices:   0   1   2   3   4   5   6   7
Valores:  [8]  4   1   7   2   6  [3]  5

  pos 0 vs 6: compare(8, 3) > 0  → SWAP  → [3, 4, 1, 7, 2, 6, 8, 5]
  pos 1 vs 7: compare(4, 5) < 0  → ok

Estado: [3, 4, 1, 7, 2, 6, 8, 5]
```

### Iteración 2 — gap = floor(6 / 1.3) = 4

```
Indices:   0   1   2   3   4   5   6   7
Valores:  [3]  4  [1]  7  [2]  6  [8]  5   (marcados: pos y pos+gap)

  pos 0 vs 4: compare(3, 2) > 0  → SWAP  → [2, 4, 1, 7, 3, 6, 8, 5]
  pos 1 vs 5: compare(4, 6) < 0  → ok
  pos 2 vs 6: compare(1, 8) < 0  → ok
  pos 3 vs 7: compare(7, 5) > 0  → SWAP  → [2, 4, 1, 5, 3, 6, 8, 7]

Estado: [2, 4, 1, 5, 3, 6, 8, 7]
```

### Iteración 3 — gap = floor(4 / 1.3) = 3

```
  pos 0 vs 3: compare(2, 5) < 0  → ok
  pos 1 vs 4: compare(4, 3) > 0  → SWAP  → [2, 3, 1, 5, 4, 6, 8, 7]
  pos 2 vs 5: compare(1, 6) < 0  → ok
  pos 3 vs 6: compare(5, 8) < 0  → ok
  pos 4 vs 7: compare(4, 7) < 0  → ok
```

### Iteraciones siguientes — gap = 2, 1 (Bubble Sort final)

```
gap=2: [1, 3, 2, 5, 4, 6, 7, 8] → ...
gap=1: [1, 2, 3, 4, 5, 6, 7, 8]  ✓ Ordenado
```

### Evolución del gap

```
n=8:  gap 8 → 6 → 4 → 3 → 2 → 1
           ↓   ↓   ↓   ↓   ↓   ↓
         swap swap ok  ok swap  ✓

Factor de reducción 1.3 es empírico:
  1.0 → Bubble Sort (n² comparaciones)
  1.3 → Óptimo experimental
  2.0 → Shell Sort básico
```

---

## Implementación en este proyecto

```
_sort(arr)
  ├── gap inicial = n
  ├── shrink = 1.3
  └── while !sorted:
        gap = floor(gap / 1.3)
        if gap <= 1: gap = 1, sorted = true
        for i in [0, n-gap):
          if compare(arr[i], arr[i+gap]) > 0:
            swap(arr, i, i+gap)
            sorted = false
```

**Criterio de ordenamiento** (heredado de `Sorter.compare()`):
1. `date` ASC (fecha de cotización)
2. `close` ASC (precio de cierre — desempate)

---

## Resultado medido

| Dataset          | n      | Tiempo     |
|------------------|--------|------------|
| ECOPETROL        | 1,264  | ~6.78 ms   |
| Dataset completo | 63,893 | estimado   |

> Posición en carrera ECOPETROL: **8vo lugar** de 12 algoritmos.
> Usa solo O(1) de memoria extra — muy eficiente en uso de espacio.
