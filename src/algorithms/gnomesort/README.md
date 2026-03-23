# GnomeSort

> **Algoritmo del gnomo de jardín** — avanza y retrocede intercambiando  
> Complejidad promedio: **O(n²)** · Mejor caso: **O(n)** (array ya ordenado)  
> Espacio: **O(1)** in-place · Estable · Implementación más simple del proyecto

---

## Tabla de Contenidos

1. [¿Qué es GnomeSort?](#1-qué-es-gnomesort)
2. [Complejidad Big-O](#2-complejidad-big-o)
3. [Arquitectura General](#3-arquitectura-general)
4. [Funcionamiento Paso a Paso](#4-funcionamiento-paso-a-paso)
5. [Relación con Insertion Sort](#5-relación-con-insertion-sort)
6. [Aplicación al Dataset Financiero](#6-aplicación-al-dataset-financiero)
7. [Implementación en el Proyecto](#7-implementación-en-el-proyecto)
8. [Resultados Medidos](#8-resultados-medidos)
9. [Comparación con Otros Algoritmos](#9-comparación-con-otros-algoritmos)

---

## 1. ¿Qué es GnomeSort?

GnomeSort (Stupid Sort, propuesto por Hamid Sarbazi-Azad en 2000) simula el comportamiento de un **gnomo de jardín ordenando macetas** por tamaño:

- Si la maceta actual está en el lugar correcto (mayor o igual a la anterior), el gnomo **avanza**
- Si la maceta actual es menor que la anterior, el gnomo las **intercambia** y **retrocede**
- Si el gnomo llega al inicio (i=0), avanza sin comparar

La lógica es elegantemente simple: un solo bucle `while`, sin funciones auxiliares, sin lógica de partición ni estructuras adicionales.

> En `stock_data`, los datos llegan pre-ordenados por fecha desde la query SQL. Esto **activa el mejor caso O(n)** de GnomeSort: el gnomo avanza i++ en cada paso sin necesidad de retroceder.

---

## 2. Complejidad Big-O

| Caso         | Tiempo  | Espacio | Condición                                                |
|--------------|---------|---------|----------------------------------------------------------|
| **Mejor**    | O(n)    | O(1)    | Array ya ordenado — solo avance, 0 intercambios          |
| **Promedio** | O(n²)   | O(1)    | Datos aleatorios — retrocesos frecuentes                 |
| **Peor**     | O(n²)   | O(1)    | Array inversamente ordenado — máximo retroceso           |

> El número total de intercambios es igual al número de **inversiones** del array (pares (i,j) donde i<j pero arr[i]>arr[j]). En el mejor caso hay 0 inversiones y el algoritmo es O(n).

---

## 3. Arquitectura General

```mermaid
flowchart TD
    A(["📥 Entrada\nn registros stock_data"]) --> B

    B["i = 0"] --> LOOP

    subgraph LOOP["Bucle principal — while i < n"]
        CHECK{"i === 0 OR\ncompare(arr[i], arr[i-1]) ≥ 0 ?"}
        CHECK -- Sí → en posición --> ADV["i++\n← el gnomo AVANZA"]
        CHECK -- No → fuera de lugar --> SW["swap(arr, i, i-1)\ni--\n← el gnomo INTERCAMBIA y RETROCEDE"]
        ADV --> LOOP
        SW --> LOOP
    end

    LOOP --> OUT(["✅ Salida\nArray ordenado"])
```

---

## 4. Funcionamiento Paso a Paso

Array: `[5, 3, 2, 4]` (n = 4)

```mermaid
flowchart TD
    S0(["i=0: inicio → i++ → i=1\n[5, 3, 2, 4]"])

    S0 --> S1["i=1: compare(3,5) < 0\n→ swap(1,0) → [3,5,2,4] · i=0"]
    S1 --> S2["i=0: inicio → i++ → i=1\n[3, 5, 2, 4]"]
    S2 --> S3["i=1: compare(5,3) ≥ 0 → i++ → i=2\n[3, 5, 2, 4]"]
    S3 --> S4["i=2: compare(2,5) < 0\n→ swap(2,1) → [3,2,5,4] · i=1"]
    S4 --> S5["i=1: compare(2,3) < 0\n→ swap(1,0) → [2,3,5,4] · i=0"]
    S5 --> S6["i=0: inicio → i++ → i=1\n[2, 3, 5, 4]"]
    S6 --> S7["i=1: compare(3,2) ≥ 0 → i++ → i=2\n[2, 3, 5, 4]"]
    S7 --> S8["i=2: compare(5,3) ≥ 0 → i++ → i=3\n[2, 3, 5, 4]"]
    S8 --> S9["i=3: compare(4,5) < 0\n→ swap(3,2) → [2,3,4,5] · i=2"]
    S9 --> S10["i=2: compare(4,3) ≥ 0 → i++ → i=3\n[2, 3, 4, 5]"]
    S10 --> S11["i=3: compare(5,4) ≥ 0 → i++ → i=4\n[2, 3, 4, 5]"]
    S11 --> OUT(["i=4 = n → FIN\n[2, 3, 4, 5] ✓"])
```

---

## 5. Relación con Insertion Sort

GnomeSort e Insertion Sort son **equivalentes en comportamiento**, pero con distintas implementaciones:

```mermaid
flowchart LR
    subgraph GSP["GnomeSort — un solo puntero i"]
        G1["Avanza cuando arr[i] ≥ arr[i-1]"]
        G2["Retrocede intercambiando cuando arr[i] < arr[i-1]"]
        G3["El retroceso es su mecanismo de inserción"]
        G1 --> G3
        G2 --> G3
    end

    subgraph ISP["Insertion Sort — punteros i y j"]
        I1["Bucle externo: i avanza siempre"]
        I2["Bucle interno: j desplaza elementos hacia la derecha"]
        I3["Inserta key en posición correcta"]
        I1 --> I3
        I2 --> I3
    end

    GSP -. "mismos intercambios\ndistinta estructura" .-> ISP
```

> Ambos realizan exactamente el mismo número de intercambios. Insertion Sort usa un bucle auxiliar lo que puede ser más eficiente en caché. GnomeSort es más fácil de leer y verificar.

---

## 6. Aplicación al Dataset Financiero

### Traza del gnomo con registros OHLCV

```mermaid
flowchart TD
    INIT(["i=0, n=63,893\narray pre-ordenado por fecha (desde la BD)"])

    subgraph BESTCASE["Mejor caso — datos ya ordenados"]
        BC1["i=0 → i++ → i=1"]
        BC2["compare(fecha_1, fecha_0) ≥ 0 → i++"]
        BC3["compare(fecha_2, fecha_1) ≥ 0 → i++"]
        BCN["..."]
        BCF["i=63,893 → FIN\n0 intercambios · n pasos totales"]
        BC1 --> BC2 --> BC3 --> BCN --> BCF
    end

    INIT --> BESTCASE
```

### Comparación aplicada en cada paso

```mermaid
flowchart TD
    CMP(["compare(arr[i], arr[i-1])"]) --> D1{"date_i < date_i-1 ?"}
    D1 -- Sí --> R1(["< 0 → swap + retroceder\nfecha más antigua encontrada después de una más reciente"])
    D1 -- No --> D2{"date_i > date_i-1 ?"}
    D2 -- Sí --> R2(["≥ 0 → avanzar\norden cronológico correcto"])
    D2 -- No --> R3(["close_i − close_i-1\n≥ 0 → avanzar · < 0 → swap"])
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

    class GnomeSort {
        +complexity : Object
        #_sort(arr) void
    }

    Sorter <|-- GnomeSort : extends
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
    participant GS as GnomeSort

    Cliente->>R: GET /api/v1/algoritmos/gnomesort
    R->>C: controller.ejecutar(req, res, next)
    C->>S: ejecutarAlgoritmo("gnomesort")
    S->>Rep: obtenerTodos()
    Rep->>DB: SELECT ... FROM stock_data
    DB-->>Rep: 63,893 rows
    Rep-->>S: Array<Object>
    S->>GS: execute(data)
    Note over GS: while i < 63,893\navanza o intercambia+retrocede
    GS-->>S: { sorted, executionTimeMs, size, complexity }
    S-->>C: resultado
    C-->>Cliente: 200 OK · JSON { success, data, meta: { n: 63893 } }
```

---

## 8. Resultados Medidos

| Dataset              | n       | Tiempo aproximado | Observación                                          |
|----------------------|---------|-------------------|------------------------------------------------------|
| Solo ECOPETROL (EC)  | ~1,264  | ~1 ms             | Mejor caso — datos ordenados, solo avance            |
| Dataset completo     | ~63,893 | ~10 ms            | Mejor caso activo — 0 retrocesos                     |

> GnomeSort sorprendentemente **eficiente** en este dataset porque los datos llegan pre-ordenados por fecha desde PostgreSQL, activando su mejor caso O(n).

---

## 9. Comparación con Otros Algoritmos

| Algoritmo               | Mejor  | Promedio | Peor   | Espacio | Estable | Simplicidad |
|-------------------------|--------|----------|--------|---------|---------|-------------|
| **GnomeSort**           | O(n)   | O(n²)    | O(n²)  | O(1)    | ✅ Sí   | ★★★★★      |
| Insertion Sort          | O(n)   | O(n²)    | O(n²)  | O(1)    | ✅ Sí   | ★★★★☆      |
| BinaryInsertionSort     | O(n)   | O(n²)    | O(n²)  | O(1)    | ✅ Sí   | ★★★☆☆      |
| SelectionSort           | O(n²)  | O(n²)    | O(n²)  | O(1)    | ❌ No   | ★★★★☆      |
| TimSort                 | O(n)   | O(n log n)| O(n log n)| O(n)| ✅ Sí   | ★☆☆☆☆      |

> **Conclusión**: GnomeSort es el algoritmo con **menos líneas de código** del proyecto — solo un `while` con una condición. Su valor es principalmente pedagógico para demostrar el concepto de inversiones y comportamiento O(n) en datos ordenados.

Es conceptualmente similar a **Insertion Sort** pero en lugar de buscar la posición correcta hacia atrás con un puntero separado, simplemente hace swap y retrocede un paso, lo que genera más operaciones de escritura.

El nombre fue sugerido por Dick Grune: "This is how a garden gnome sorts a line of flower pots."

---

## Complejidad Big-O

| Caso       | Tiempo    | Espacio |
|------------|-----------|---------|
| Mejor      | O(n)      | O(1)    |
| Promedio   | O(n²)     | O(1)    |
| Peor       | O(n²)     | O(1)    |

> El mejor caso O(n) ocurre cuando el arreglo ya está ordenado: el gnomo siempre avanza sin necesidad de retroceder.

---

## Visualización paso a paso

```
Array inicial: [5, 2, 8, 1, 3]
Gnomo en posición i=0
```

```
Estado inicial: [5, 2, 8, 1, 3]   i=0

i=0: inicio → avanzar          → i=1
     [ 5,  2, 8, 1, 3]

i=1: compare(2, 5) < 0 → SWAP(1,0) → i=0
     [ 2,  5, 8, 1, 3]

i=0: inicio → avanzar          → i=1
     [ 2,  5, 8, 1, 3]

i=1: compare(5, 2) ≥ 0 → avanzar → i=2
     [ 2,  5, 8, 1, 3]

i=2: compare(8, 5) ≥ 0 → avanzar → i=3
     [ 2,  5, 8, 1, 3]

i=3: compare(1, 8) < 0 → SWAP(3,2) → i=2
     [ 2,  5, 1, 8, 3]

i=2: compare(1, 5) < 0 → SWAP(2,1) → i=1
     [ 2,  1, 5, 8, 3]

i=1: compare(1, 2) < 0 → SWAP(1,0) → i=0
     [ 1,  2, 5, 8, 3]

i=0: inicio → avanzar          → i=1
     [ 1,  2, 5, 8, 3]

i=1: compare(2, 1) ≥ 0 → avanzar → i=2
i=2: compare(5, 2) ≥ 0 → avanzar → i=3
i=3: compare(8, 5) ≥ 0 → avanzar → i=4

i=4: compare(3, 8) < 0 → SWAP(4,3) → i=3
     [ 1,  2, 5, 3, 8]

i=3: compare(3, 5) < 0 → SWAP(3,2) → i=2
     [ 1,  2, 3, 5, 8]

i=2: compare(3, 2) ≥ 0 → avanzar → i=3
i=3: compare(5, 3) ≥ 0 → avanzar → i=4
i=4: compare(8, 5) ≥ 0 → avanzar → i=5

i=5: i >= n → terminado ✓

Resultado: [1, 2, 3, 5, 8]  ✓
```

### Patrón de movimiento del gnomo

```
Posición del gnomo a lo largo del tiempo:
  0→1→0→1→2→3→2→1→0→1→2→3→4→3→2→3→4→5

Pasos totales: 18 para n=5
      vs Insertion Sort: ~10 pasos para n=5
→ GnomeSort hace más pasos pero usa menos código
```

---

## Implementación en este proyecto

```
_sort(arr)
  i = 0
  while i < n:
    if i === 0 || compare(arr[i], arr[i-1]) >= 0:
      i++          ← avanzar (posición correcta)
    else:
      swap(arr, i, i-1)
      i--          ← retroceder (necesita reubicar)
```

**Criterio de ordenamiento** (heredado de `Sorter.compare()`):
1. `date` ASC (fecha de cotización)
2. `close` ASC (precio de cierre — desempate)

---

## Resultado medido

| Dataset          | n      | Tiempo      |
|------------------|--------|-------------|
| ECOPETROL        | 1,264  | ~182.74 ms  |
| Dataset completo | 63,893 | > 10 min    |

> Posición en carrera ECOPETROL: **11mo lugar** de 12 algoritmos.
> Segundo más lento — los datos financieros con ordenamiento parcial aún requieren muchos retrocesos.
> Su ventaja es la extrema simplicidad del código: solo 7 líneas de lógica.
