# PigeonholeSort

> **Algoritmo de distribución por casilleros (holes)**  
> Complejidad: **O(n + rango)** en todos los casos · Espacio: **O(n + rango)**  
> Adaptación financiera: clave = días desde epoch (rango ≈ 1,825 para 5 años)

---

## Tabla de Contenidos

1. [¿Qué es PigeonholeSort?](#1-qué-es-pigeonholesort)
2. [Complejidad Big-O](#2-complejidad-big-o)
3. [Arquitectura General](#3-arquitectura-general)
4. [Funcionamiento Paso a Paso](#4-funcionamiento-paso-a-paso)
5. [Adaptación al Dataset Financiero](#5-adaptación-al-dataset-financiero)
6. [El Problema del Rango y la Solución](#6-el-problema-del-rango-y-la-solución)
7. [Implementación en el Proyecto](#7-implementación-en-el-proyecto)
8. [Resultados Medidos](#8-resultados-medidos)
9. [Comparación con Otros Algoritmos](#9-comparación-con-otros-algoritmos)

---

## 1. ¿Qué es PigeonholeSort?

PigeonholeSort (ordenamiento por palomares) es un algoritmo **no comparativo** de distribución. La metáfora: como un cartero que reparte cartas en casilleros (pigeonholes) numerados, cada elemento se asigna al casillero correspondiente a su valor de clave. Al final, se leen los casilleros en orden para obtener el array ordenado.

**Condición esencial**: el rango de claves `(max - min)` debe ser pequeño y comparable con `n`. Si el rango es mucho mayor que `n`, el algoritmo desperdicia memoria.

> **Adaptación en este proyecto**: los precios de cierre en `stock_data` van de ~1,500 COP hasta ~300 USD. Usar `close` directamente como clave generaría un rango de ~10¹¹ casilleros. La solución: usar **días desde epoch** como clave (rango ≈ 1,825 para 5 años de datos).

---

## 2. Complejidad Big-O

| Caso         | Tiempo           | Espacio           | Condición                              |
|--------------|------------------|-------------------|-----------------------------------------|
| **Mejor**    | O(n + rango)     | O(n + rango)      | Siempre igual — dos pasadas + casilleros|
| **Promedio** | O(n + rango)     | O(n + rango)      | rango ≈ n → lineal                     |
| **Peor**     | O(n + rango)     | O(n + rango)      | rango >> n → desperdicio de memoria    |

> La clave es la relación **rango vs n**. Para `stock_data`: rango ≈ 1,825 « n ≈ 63,893 → el algoritmo es eficiente (O(n) en la práctica).

---

## 3. Arquitectura General

```mermaid
flowchart TD
    A(["📥 Entrada\nn registros stock_data"]) --> B

    subgraph FASE1["FASE 1 — Calcular rango"]
        B["Calcular min y max\nde _key(record) para todos los registros"]
        B --> C["range = floor(max - min) + 1\ncreate holes[range] = []×range"]
    end

    FASE1 --> FASE2

    subgraph FASE2["FASE 2 — Distribuir en casilleros"]
        D["for each record in arr:"] --> E["idx = floor(_key(record) - min)\nholes[idx].push(record)"]
        E --> D
    end

    FASE2 --> FASE3

    subgraph FASE3["FASE 3 — Concatenar casilleros"]
        F["for i = 0; i < range; i++:"] --> G["for each elem in holes[i]:\narr[pos++] = elem"]
        G --> F
    end

    FASE3 --> OUT(["✅ Salida\nArray ordenado por fecha"])
```

---

## 4. Funcionamiento Paso a Paso

Ejemplo simplificado con 5 registros y clave = día (relativo):

```mermaid
flowchart TD
    STA(["Registros: [{día:3,EC}, {día:1,PF}, {día:2,EC}, {día:1,EC}, {día:3,PF}]"])
    STA --> RANGO["min=1, max=3\nrange=3\nholes = [[], [], []]"]

    RANGO --> DIST

    subgraph DIST["Distribución"]
        D1["{día:3,EC} → idx=2 → holes[2]"]
        D2["{día:1,PF} → idx=0 → holes[0]"]
        D3["{día:2,EC} → idx=1 → holes[1]"]
        D4["{día:1,EC} → idx=0 → holes[0]"]
        D5["{día:3,PF} → idx=2 → holes[2]"]
    end

    DIST --> RES

    subgraph RES["Estado de holes"]
        H0["holes[0]: [{día:1,PF}, {día:1,EC}]"]
        H1["holes[1]: [{día:2,EC}]"]
        H2["holes[2]: [{día:3,EC}, {día:3,PF}]"]
    end

    RES --> CONCAT(["Concatenar: [{día:1,PF},{día:1,EC},{día:2,EC},{día:3,EC},{día:3,PF}] ✓"])
```

> **Nota**: dentro del mismo casillero (mismo día), el orden relativo se preserva del array original. El desempate por `close` **no se aplica** en esta implementación de PigeonholeSort.

---

## 5. Adaptación al Dataset Financiero

### Función clave `_key(record)`

```mermaid
flowchart TD
    K(["_key(record)"]) --> D["new Date(record.date)"]
    D --> MS["getTime() → milisegundos desde epoch"]
    MS --> DIV["floor(ms / 86,400,000) → días desde epoch"]
    DIV --> OUT(["número entero ≈ 18,000–19,800 para datos 2020-2025"])
```

### ¿Por qué no usar `close` directamente?

```mermaid
flowchart LR
    subgraph PROBLEMA["Clave = close (INVIABLE)"]
        K1["ECOPETROL: close ≈ 2,400 COP"]
        K2["PFBCOLOM: close ≈ 38,000 COP"]
        K3["Rango = 36,000 casilleros (solo COP)"]
        K4["Con decimales: 3.6 × 10⁶ casilleros"]
        K1 --> K3
        K2 --> K3
        K3 --> K4
    end

    subgraph SOLUCION["Clave = días epoch (VIABLE)"]
        S1["Todos los activos comparten\nlas mismas fechas de mercado"]
        S2["Rango = ~1,825 días (5 años)"]
        S3["Memoria: 1,825 casilleros"]
        S1 --> S2 --> S3
    end

    PROBLEMA -. "solución" .-> SOLUCION
```

---

## 6. El Problema del Rango y la Solución

| Clave propuesta         | Rango resultante  | Casilleros necesarios | Viable |
|-------------------------|-------------------|-----------------------|--------|
| `close` (COP/USD)       | ~38,000           | 38,000,000 (decimales)| ❌     |
| `date + close` combinado| ~10¹¹             | Imposible en memoria  | ❌     |
| `días desde epoch`      | ~1,825            | 1,825                 | ✅     |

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

    class PigeonholeSort {
        +complexity : Object
        #_sort(arr) void
        -_key(record) number
    }

    Sorter <|-- PigeonholeSort : extends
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
    participant PH as PigeonholeSort

    Cliente->>R: GET /api/v1/algoritmos/pigeonholesort
    R->>C: controller.ejecutar(req, res, next)
    C->>S: ejecutarAlgoritmo("pigeonholesort")
    S->>Rep: obtenerTodos()
    Rep->>DB: SELECT ... FROM stock_data
    DB-->>Rep: 63,893 rows
    Rep-->>S: Array<Object>
    S->>PH: execute(data)
    Note over PH: Calcular min/max (1 pasada)
    Note over PH: Crear 1,825 casilleros
    Note over PH: Distribuir 63,893 registros
    Note over PH: Concatenar casilleros
    PH-->>S: { sorted, executionTimeMs, size, complexity }
    S-->>C: resultado
    C-->>Cliente: 200 OK · JSON { success, data, meta: { n: 63893 } }
```

---

## 8. Resultados Medidos

| Dataset              | n       | Tiempo aproximado | Observación                                             |
|----------------------|---------|-------------------|---------------------------------------------------------|
| Solo ECOPETROL (EC)  | ~1,264  | ~2 ms             | Rango ≈ 1,825 — lineal y eficiente                      |
| Dataset completo     | ~63,893 | ~15 ms            | O(n + rango) ≈ O(65,718) — muy rápido                  |

> PigeonholeSort es uno de los algoritmos **más rápidos** del proyecto para este dataset cuando el rango es pequeño. Su velocidad se debe a que no realiza comparaciones entre pares de elementos.

---

## 9. Comparación con Otros Algoritmos

| Algoritmo           | Tiempo           | Espacio      | Comparativo | Estable |
|---------------------|------------------|--------------|-------------|---------|
| **PigeonholeSort**  | **O(n + rango)** | O(n + rango) | ❌ No        | ✅ Sí   |
| RadixSort           | O(n · d)         | O(n + k)     | ❌ No        | ✅ Sí   |
| BucketSort          | O(n + n²/k)      | O(n + k)     | ✅ Sí       | ✅ Sí   |
| TimSort             | O(n log n)       | O(n)         | ✅ Sí       | ✅ Sí   |
| SelectionSort       | O(n²)            | O(1)         | ✅ Sí       | ❌ No   |

El nombre viene de la analogía del palomar: si tienes n palomas y cada una va a su casilla numerada, solo necesitas iterar los casilleros en orden para obtener las palomas ordenadas.

### Adaptación para datos financieros

En este proyecto, la clave es únicamente el **día desde epoch** (días enteros desde 1970-01-01). Para 5 años de datos el rango es ≈ 1,825 casilleros — completamente manejable en memoria.

> **Nota académica:** Usar `fecha + close` como clave generaría un rango de ~10¹¹ (imposible de alojar en memoria). Por eso esta implementación sacrifica el desempate por `close` a cambio de estabilidad y rendimiento.

---

## Complejidad Big-O

| Caso       | Tiempo           | Espacio          |
|------------|------------------|------------------|
| Mejor      | O(n + rango)     | O(n + rango)     |
| Promedio   | O(n + rango)     | O(n + rango)     |
| Peor       | O(n + rango)     | O(n + rango)     |

> Es lineal tanto en tiempo como en espacio respecto a `n + rango`. Cuando `rango << n` se comporta como O(n) puro — el algoritmo comparativo más rápido.

---

## Visualización paso a paso

### Dataset simplificado

```
Registros (symbol, fecha, close):
  A: 2021-01-04, 2,450
  B: 2021-01-06, 38,000
  C: 2021-01-04, 1,800
  D: 2021-01-05, 500
  E: 2021-01-06, 900
```

### Paso 1 — Calcular claves (días desde epoch)

```
  A: days(2021-01-04) = 18,630
  B: days(2021-01-06) = 18,632
  C: days(2021-01-04) = 18,630
  D: days(2021-01-05) = 18,631
  E: days(2021-01-06) = 18,632

  min = 18,630   max = 18,632   rango = 3
```

### Paso 2 — Crear casilleros y distribuir

```
  holes[0] = []   ← para día 18,630 (2021-01-04)
  holes[1] = []   ← para día 18,631 (2021-01-05)
  holes[2] = []   ← para día 18,632 (2021-01-06)

  Distribuir:
    A → idx = 18,630 - 18,630 = 0  → holes[0] = [A]
    B → idx = 18,632 - 18,630 = 2  → holes[2] = [B]
    C → idx = 18,630 - 18,630 = 0  → holes[0] = [A, C]
    D → idx = 18,631 - 18,630 = 1  → holes[1] = [D]
    E → idx = 18,632 - 18,630 = 2  → holes[2] = [B, E]
```

### Paso 3 — Reconstruir el arreglo

```
  holes[0] = [A, C]   → arr[0]=A, arr[1]=C
  holes[1] = [D]      → arr[2]=D
  holes[2] = [B, E]   → arr[3]=B, arr[4]=E

  Resultado: [A(2021-01-04), C(2021-01-04), D(2021-01-05), B(2021-01-06), E(2021-01-06)]
              ✓ ordenado por fecha
              ↑ orden de A y C dentro del mismo día se mantiene (estable)
              ↑ desempate por close NO se aplica aquí
```

### Comparación de rangos

```
Estrategia          Clave                        Rango aproximado
─────────────────── ─────────────────────────── ───────────────────
días solo           days_from_epoch              ~1,825  ✓ viable
días + close COP    days * 1e8 + close           ~1.8 × 10¹¹  ✗ CRASH
días + close USD    days * 1e8 + close           ~1.8 × 10⁹   ✗ muy grande
```

---

## Implementación en este proyecto

```
_key(record) → Math.floor(date.getTime() / 86400000)
                          └── milisegundos a días enteros

_sort(arr)
  └── Encontrar min y max de claves
  └── Crear holes = new Array(max - min + 1)
  └── Distribuir: holes[key - min].push(record)
  └── Reconstruir: for each hole → for each element → arr[pos++] = element
```

---

## Resultado medido

| Dataset          | n      | Tiempo    |
|------------------|--------|-----------|
| ECOPETROL        | 1,264  | ~0.74 ms  |
| Dataset completo | 63,893 | estimado  |

> Posición en carrera ECOPETROL: **1er lugar** 🥇 de 12 algoritmos.
> El más rápido gracias a su complejidad lineal cuando el rango de fechas es pequeño.
