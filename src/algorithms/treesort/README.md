# TreeSort

> **Algoritmo basado en Árbol Binario de Búsqueda (BST)**  
> Complejidad promedio: **O(n log n)** · Peor caso: **O(n²)** (árbol degenerado)  
> Espacio: **O(n)** para el árbol · Estable cuando el comparador es consistente

---

## Tabla de Contenidos

1. [¿Qué es TreeSort?](#1-qué-es-treesort)
2. [Complejidad Big-O](#2-complejidad-big-o)
3. [Arquitectura General](#3-arquitectura-general)
4. [Estructura del BST — Inserción](#4-estructura-del-bst--inserción)
5. [Recorrido In-Order](#5-recorrido-in-order)
6. [El Peor Caso — Árbol Degenerado](#6-el-peor-caso--árbol-degenerado)
7. [Aplicación al Dataset Financiero](#7-aplicación-al-dataset-financiero)
8. [Implementación en el Proyecto](#8-implementación-en-el-proyecto)
9. [Resultados Medidos](#9-resultados-medidos)
10. [Comparación con Otros Algoritmos](#10-comparación-con-otros-algoritmos)

---

## 1. ¿Qué es TreeSort?

TreeSort construye un **Árbol Binario de Búsqueda (BST)** a partir de todos los registros del array, luego lo recorre en **in-order** (izquierda → nodo → derecha) para recuperar los elementos en orden ascendente.

El algoritmo se divide en dos fases:
1. **Construcción**: insertar cada registro en el BST usando `compare()` como criterio  
2. **Extracción**: recorrido in-order del árbol devuelve los registros ordenados

> En `stock_data`, los registros del mismo símbolo suelen llegar ordenados por fecha. Esto puede crear árboles desbalanceados para un símbolo individual, pero como el dataset tiene múltiples activos intercalados, el árbol tiende a estar razonablemente balanceado.

---

## 2. Complejidad Big-O

| Caso         | Tiempo     | Espacio | Condición                                           |
|--------------|------------|---------|-----------------------------------------------------|
| **Mejor**    | O(n log n) | O(n)    | BST balanceado — inserción en O(log n)              |
| **Promedio** | O(n log n) | O(n)    | Datos con orden parcial variado                     |
| **Peor**     | O(n²)      | O(n)    | Datos ya ordenados → árbol lineal (lista enlazada)  |

> El peor caso O(n²) ocurre cuando los datos de entrada ya están ordenados. Cada inserción va siempre al subárbol derecho, creando una estructura lineal de altura n. Para evitarlo se usan árboles autobalanceables (AVL, Red-Black), pero este proyecto usa BST simple por claridad académica.

---

## 3. Arquitectura General

```mermaid
flowchart TD
    A(["📥 Entrada\nn registros stock_data"]) --> B

    subgraph FASE1["FASE 1 — Construcción del BST"]
        B["root = null"]
        B --> ILOOP["for i = 0; i < n; i++"]
        ILOOP --> INS["root = _insert(root, arr[i])"]
        INS --> ILOOP
        ILOOP --> DONE["BST con n nodos construido"]
    end

    DONE --> FASE2

    subgraph FASE2["FASE 2 — Recorrido In-Order"]
        TR["_inOrder(root, arr, ref={index:0})"] --> L["Visitar subárbol izquierdo (recursivo)"]
        L --> V["arr[ref.index++] = node.data"]
        V --> R["Visitar subárbol derecho (recursivo)"]
    end

    FASE2 --> OUT(["✅ Salida\nArray ordenado date ASC → close ASC"])
```

---

## 4. Estructura del BST — Inserción

### Regla de inserción

```mermaid
flowchart TD
    INS(["_insert(node, data)"]) --> N1{"node === null ?"}
    N1 -- Sí --> CREATE["return createNode(data)\n← nuevo nodo hoja"]
    N1 -- No --> CMP{"compare(data, node.data) ≤ 0 ?"}
    CMP -- Sí --> LEFT["node.left = _insert(node.left, data)\nVa al subárbol IZQUIERDO"]
    CMP -- No --> RIGHT["node.right = _insert(node.right, data)\nVa al subárbol DERECHO"]
    LEFT --> RET["return node"]
    RIGHT --> RET
```

### Ejemplo — insertar 5 registros (fechas simplificadas)

```mermaid
flowchart TD
    R1(["Insertar: 2021-03-15\nroot = null → nodo raíz"])

    subgraph BST1["BST tras insertar 2021-03-15"]
        N315["2021-03-15"]
    end

    R1 --> R2(["Insertar: 2021-01-04\ncompare < 0 → izquierda"])

    subgraph BST2["BST tras insertar 2021-01-04"]
        N315b["2021-03-15"] --> N104["2021-01-04"]
        N315b --> NULLR["null"]
    end

    R2 --> R3(["Insertar: 2021-06-01\ncompare > 0 → derecha"])

    subgraph BST3["BST tras insertar 2021-06-01"]
        N315c["2021-03-15"] --> N104b["2021-01-04"]
        N315c --> N601["2021-06-01"]
    end
```

---

## 5. Recorrido In-Order

El recorrido in-order de un BST siempre devuelve los elementos en orden ascendente según el criterio de comparación:

```mermaid
flowchart TD
    INORD(["_inOrder(node, arr, ref)"]) --> N1{"node === null ?"}
    N1 -- Sí --> RET(["return"])
    N1 -- No --> L["_inOrder(node.LEFT, arr, ref)\n← explorar izquierda primero"]
    L --> V["arr[ref.index] = node.data\nref.index++\n← escritura del elemento"]
    V --> R["_inOrder(node.RIGHT, arr, ref)\n← explorar derecha al final"]
    R --> RET2(["return"])
```

### Demostración — extracción ordenada

Dado el BST:
```
        2021-03-15
       /          \
  2021-01-04    2021-06-01
```

In-order: `2021-01-04` → `2021-03-15` → `2021-06-01` ✓

---

## 6. El Peor Caso — Árbol Degenerado

```mermaid
flowchart TD
    subgraph BALANCEADO["BST balanceado — O(log n)"]
        B1["2021-03-15"] --> B2["2021-01-04"]
        B1 --> B3["2021-06-01"]
        B2 --> B4["2020-12-01"]
        B2 --> B5["2021-02-10"]
    end

    subgraph DEGENERADO["BST degenerado — O(n) por inserción"]
        D1["2021-01-04"] --> D2["null"]
        D1 --> D3["2021-01-05"]
        D3 --> D4["null"]
        D3 --> D5["2021-01-06"]
        D5 --> D6["null"]
        D5 --> D7["..."]        
    end

    BALANCEADO -."|datos mezclados| O(n log n)".- DEGENERADO
    DEGENERADO -."|datos ya ordenados| O(n²)".- DEGENERADO
```

> En `stock_data`, los datos de entrada vienen ya ordenados por `date ASC` desde la query SQL. Esto **activa el peor caso** de TreeSort en esta implementación.

---

## 7. Aplicación al Dataset Financiero

### Estructura del nodo BST para un registro OHLCV

```mermaid
classDiagram
    class NodoBST {
        +data : Object
        +data.symbol : string
        +data.date : Date
        +data.open : number
        +data.high : number
        +data.low : number
        +data.close : number
        +data.volume : number
        +left : NodoBST
        +right : NodoBST
    }
```

### Comparador aplicado en inserción

```mermaid
flowchart TD
    CMP(["compare(data, node.data)"]) --> D1{"new Date(data.date)\n< new Date(node.data.date) ?"}
    D1 -- Sí --> L(["≤ 0 → subárbol IZQUIERDO"])
    D1 -- No --> D2{"new Date(data.date)\n> new Date(node.data.date) ?"}
    D2 -- Sí --> R(["\> 0 → subárbol DERECHO"])
    D2 -- No --> D3(["data.close − node.data.close\n< 0 → izquierda · > 0 → derecha"])
```

### Distribución del árbol con n = 63,893

| Escenario            | Altura del árbol | Tiempo total    |
|----------------------|------------------|-----------------|
| Datos mezclados *    | ~17 (log₂ n)     | O(n log n) ≈ OK |
| Datos ya ordenados   | 63,893           | O(n²) — lento   |

*Los datos del dataset tienen múltiples símbolos intercalados que mezclan las fechas.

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

    class TreeSort {
        +complexity : Object
        #_sort(arr) void
        -_createNode(data) Node
        -_insert(node, data) Node
        -_inOrder(node, arr, ref) void
    }

    Sorter <|-- TreeSort : extends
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
    participant TS as TreeSort

    Cliente->>R: GET /api/v1/algoritmos/treesort
    R->>C: controller.ejecutar(req, res, next)
    C->>S: ejecutarAlgoritmo("treesort")
    S->>Rep: obtenerTodos()
    Rep->>DB: SELECT ... FROM stock_data
    DB-->>Rep: 63,893 rows
    Rep-->>S: Array<Object>
    S->>TS: execute(data)
    Note over TS: Fase 1: 63,893 inserciones en BST
    Note over TS: Fase 2: recorrido in-order
    TS-->>S: { sorted, executionTimeMs, size, complexity }
    S-->>C: resultado
    C-->>Cliente: 200 OK · JSON { success, data, meta: { n: 63893 } }
```

---

## 9. Resultados Medidos

| Dataset              | n       | Tiempo aproximado | Observación                                         |
|----------------------|---------|-------------------|-----------------------------------------------------|
| Solo ECOPETROL (EC)  | ~1,264  | ~5 ms             | Datos de un símbolo — árbol parcialmente degenerado |
| Dataset completo     | ~63,893 | ~50-200 ms        | Múltiples símbolos mitigan el balance del árbol     |

---

## 10. Comparación con Otros Algoritmos

| Algoritmo      | Mejor      | Promedio   | Peor       | Espacio | Estable |
|----------------|------------|------------|------------|---------|----------|
| **TreeSort**   | O(n log n) | O(n log n) | **O(n²)**  | O(n)    | ✅ Sí    |
| TimSort        | O(n)       | O(n log n) | O(n log n) | O(n)    | ✅ Sí    |
| HeapSort       | O(n log n) | O(n log n) | O(n log n) | O(1)    | ❌ No    |
| QuickSort      | O(n log n) | O(n log n) | O(n²)      | O(log n)| ❌ No    |
| SelectionSort  | O(n²)      | O(n²)      | O(n²)      | O(1)    | ❌ No    |

> **Conclusión**: TreeSort es educativo para aprender BSTs pero vulnerable al peor caso cuando los datos ya están ordenados — exactamente lo que ocurre con `stock_data` que llega pre-ordenado por fecha desde PostgreSQL.

La eficiencia depende del balance del árbol: si los datos llegan en orden aleatorio el árbol tiende a estar balanceado (O(n log n)); si llegan en orden o casi orden, degenera en una lista enlazada (O(n²)).

---

## Complejidad Big-O

| Caso       | Tiempo         | Espacio |
|------------|----------------|---------|
| Mejor      | O(n log n)     | O(n)    |
| Promedio   | O(n log n)     | O(n)    |
| Peor       | O(n²)          | O(n)    |

> El peor caso ocurre cuando los datos ya están ordenados: cada nueva inserción va siempre a la rama derecha, generando un árbol degenerado (como una lista enlazada de profundidad n).

---

## Visualización paso a paso

### Construcción del BST

Insertando los valores `[5, 2, 8, 1, 9, 3]`:

```
Insertar 5:
       5

Insertar 2 (2 < 5 → izquierda):
       5
      /
     2

Insertar 8 (8 > 5 → derecha):
       5
      / \
     2   8

Insertar 1 (1 < 5 → izq; 1 < 2 → izq):
       5
      / \
     2   8
    /
   1

Insertar 9 (9 > 5 → der; 9 > 8 → der):
       5
      / \
     2   8
    /     \
   1       9

Insertar 3 (3 < 5 → izq; 3 > 2 → der):
       5
      / \
     2   8
    / \   \
   1   3   9
```

### Recorrido In-Order

```
In-Order: izquierda → raíz → derecha

  Visitar subárbol izquierdo de 5:
    Visitar subárbol izquierdo de 2:
      Visitar 1 → output: [1]
    Visitar 2   → output: [1, 2]
    Visitar subárbol derecho de 2:
      Visitar 3 → output: [1, 2, 3]
  Visitar 5     → output: [1, 2, 3, 5]
  Visitar subárbol derecho de 5:
    Visitar 8   → output: [1, 2, 3, 5, 8]
    Visitar 9   → output: [1, 2, 3, 5, 8, 9]

Resultado: [1, 2, 3, 5, 8, 9]  ✓
```

### Árbol degenerado (peor caso)

```
Datos en orden ascendente: [1, 2, 3, 4, 5]
  → cada nodo solo tiene hijo derecho
  → profundidad = n = 5 (en lugar de log₂5 ≈ 2.3)

      1
       \
        2
         \
          3
           \
            4
             \
              5

Inserciones: O(n²)  ←  el peor caso
```

### Con datos financieros

```
Los datos de la BD se consultan SIN ORDER BY:
→ orden de inserción aleatorio (según el motor de BD)
→ árbol aproximadamente balanceado
→ complejidad en la práctica: O(n log n)

Para n = 1,264 (ECOPETROL):
  log₂(1264) ≈ 10.3
  Operaciones ≈ 1,264 × 10.3 ≈ 13,000
```

---

## Implementación en este proyecto

```
_sort(arr)
  └── Construir BST
        root = null
        for each record in arr:
          root = _insert(root, record)

  └── Recorrer In-Order
        _inOrder(root, arr, { index: 0 })

_insert(node, data)
  if node === null → crear nodo hoja
  if compare(data, node.data) <= 0 → ir a izquierda
  else → ir a derecha

_inOrder(node, arr, ref)
  _inOrder(node.left,  arr, ref)   ← subárbol menor
  arr[ref.index++] = node.data     ← escribir de vuelta
  _inOrder(node.right, arr, ref)   ← subárbol mayor
```

**Criterio de ordenamiento** (heredado de `Sorter.compare()`):
1. `date` ASC (fecha de cotización)
2. `close` ASC (precio de cierre — desempate)

---

## Resultado medido

| Dataset          | n      | Tiempo     |
|------------------|--------|------------|
| ECOPETROL        | 1,264  | ~9.66 ms   |
| Dataset completo | 63,893 | estimado   |

> Posición en carrera ECOPETROL: **9no lugar** de 12 algoritmos.
> Consume O(n) de memoria para almacenar los nodos del árbol.
> **Advertencia**: para datos financieros pre-ordenados podría degenerar a O(n²).
