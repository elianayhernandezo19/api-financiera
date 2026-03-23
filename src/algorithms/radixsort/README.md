# RadixSort

> **Algoritmo no comparativo LSD** — ordena dígito a dígito  
> Complejidad: **O(n · d)** en todos los casos · Espacio: **O(n + k)**  
> Clave = días-epoch × 10⁸ + close · d = dígitos de la clave máxima · k = 10 (base decimal)

---

## Tabla de Contenidos

1. [¿Qué es RadixSort?](#1-qué-es-radixsort)
2. [Complejidad Big-O](#2-complejidad-big-o)
3. [Arquitectura General](#3-arquitectura-general)
4. [Counting Sort Estable por Dígito](#4-counting-sort-estable-por-dígito)
5. [Evolución de la Clave](#5-evolución-de-la-clave)
6. [Adaptación al Dataset Financiero](#6-adaptación-al-dataset-financiero)
7. [Cálculo de d — Número de Pasadas](#7-cálculo-de-d--número-de-pasadas)
8. [Implementación en el Proyecto](#8-implementación-en-el-proyecto)
9. [Resultados Medidos](#9-resultados-medidos)
10. [Comparación con Otros Algoritmos](#10-comparación-con-otros-algoritmos)

---

## 1. ¿Qué es RadixSort?

RadixSort es un algoritmo **no comparativo** que ordena procesando los valores numéricos **dígito a dígito**, desde el menos significativo (LSD — Least Significant Digit) hasta el más significativo. En cada pasada usa **Counting Sort estable** para ordenar por ese dígito, preservando el orden relativo de los elementos con el mismo dígito.

El resultado es que después de `d` pasadas (donde `d` es el número de dígitos de la clave máxima), el array está completamente ordenado.

**Requisito**: RadixSort necesita una **clave numérica entera** para funcionar. Esta implementación convierte cada registro `stock_data` a la clave: `floor(días_epoch × 10⁸ + round(close × 100))`, garantizando orden total `date ASC → close ASC`.

> RadixSort es uno de los algoritmos más rápidos del proyecto en teoría (O(n·d) lineal), pero en la práctica la construcción de la clave y las múltiples pasadas de conteo pueden hacerlo comparable con O(n log n) para datasets medianos.

---

## 2. Complejidad Big-O

| Caso         | Tiempo    | Espacio    | Notas                                            |
|--------------|-----------|------------|--------------------------------------------------|
| **Mejor**    | O(n · d)  | O(n + k)   | d = dígitos de la clave máxima, k = base (10)    |
| **Promedio** | O(n · d)  | O(n + k)   | Constante — no depende del orden inicial         |
| **Peor**     | O(n · d)  | O(n + k)   | d pasadas × O(n + k) counting sort cada vez      |

> Para `stock_data`: clave máxima ≈ 1.9 × 10¹² → d ≈ 13 dígitos decimales. Por tanto: O(n × 13) = O(13n) → **lineal en n** para este dataset.

---

## 3. Arquitectura General

```mermaid
flowchart TD
    A(["📥 Entrada\nn registros stock_data"]) --> B

    subgraph PREP["Preparación — normalización de claves"]
        B["Calcular _key(record) para cada registro"]
        B --> C["minKey = mínima clave\nkeys[i] = _key(arr[i]) - minKey\n← normalizar a no-negativo"]
        C --> D["maxKey = max(keys)\n← determinar número de dígitos"]
    end

    PREP --> LOOP

    subgraph LOOP["Bucle principal — while floor(maxKey / exp) > 0"]
        E["exp = 1 (unidades), 10, 100, 1000, ..."]
        E --> CS["Counting Sort por dígito\ndigit = floor(keys[i] / exp) % 10"]
        CS --> F["exp *= 10\n← siguiente posición de dígito"]
        F --> E
    end

    LOOP --> OUT(["✅ Array ordenado\ndate ASC → close ASC"])
```

---

## 4. Counting Sort Estable por Dígito

Cada pasada de RadixSort aplica un **Counting Sort estable** sobre un dígito específico (unidades, decenas, centenas...):

```mermaid
flowchart TD
    CS(["Counting Sort para exp=1 (dígito unidades)"]) --> C1

    subgraph FASE1["Fase 1 — Contar ocurrencias"]
        C1["count[0..9] = 0"]
        C1 --> C2["for i=0; i<n; i++:\ndigit = floor(keys[i]/exp) % 10\ncount[digit]++"]
    end

    FASE1 --> FASE2

    subgraph FASE2["Fase 2 — Acumulados (posiciones finales)"]
        C3["for i=1; i<10; i++:\ncount[i] += count[i-1]"]
        C3 --> NOTE["count[d] = número de elementos\ncon dígito ≤ d"]
    end

    FASE2 --> FASE3

    subgraph FASE3["Fase 3 — Construir output estable (derecha a izquierda)"]
        C4["for i=n-1; i>=0; i--:\ndigit = floor(keys[i]/exp) % 10\npos = count[digit] - 1\noutput[pos] = arr[i]\noutputKeys[pos] = keys[i]\ncount[digit]--"]
        C4 --> NOTE2["← recorrer de derecha a izquierda\ngarantiza ESTABILIDAD"]
    end

    FASE3 --> FASE4

    subgraph FASE4["Fase 4 — Copiar de vuelta"]
        C5["arr[i] = output[i]\nkeys[i] = outputKeys[i]"]
    end
```

### ¿Por qué de derecha a izquierda garantiza estabilidad?

```mermaid
flowchart LR
    subgraph EJ["Ejemplo: dígito unidades de [23, 13, 33]"]
        direction LR
        E1["23 → dígito 3, count[3]-1 = posición 2"]
        E2["13 → dígito 3, count[3]-1 = posición 1\n(23 ya ocupó posición 2)"]
        E3["33 → dígito 3, count[3]-1 = posición 0"]
        E1 --> NOTE["Orden relativo original preservado:\n33, 13, 23 en posiciones 0,1,2 ✓"]
    end
```

---

## 5. Evolución de la Clave

```mermaid
flowchart TD
    RAW(["Registro: {symbol:'EC', date:'2021-01-04', close:2450.00}"]) --> K1

    subgraph KEY["_key(record) = days × 10⁸ + round(close × 100)"]
        K1["days = floor(new Date('2021-01-04').getTime() / 86,400,000)"]
        K1 --> K2["days = floor(1,609,718,400,000 / 86,400,000) = 18,631"]
        K2 --> K3["round(close × 100) = round(2,450 × 100) = 245,000"]
        K3 --> K4["_key = 18,631 × 10⁸ + 245,000"]
        K4 --> K5["_key = 1,863,100,245,000"]
    end

    K5 --> NORM["keys[i] = _key - minKey\n← normalizar para Counting Sort"]
```

> El factor `× 10⁸` separa la parte de fecha (parte alta de la clave) de la parte de precio (parte baja), garantizando `date ASC → close ASC`.

---

## 6. Adaptación al Dataset Financiero

### Rangos de claves con datos reales

| Registro          | Clave (`_key`)            | Normalizada (≈minKey restado) |
|-------------------|---------------------------|-------------------------------|
| EC - 2020-01-02   | ~1,843,800,160,000        | 0 (mínimo)                    |
| PF - 2020-01-02   | ~1,843,800,3,800,000      | ~3,640,000                    |
| EC - 2024-12-31   | ~2,006,700,310,000        | ~162,900,150,000              |
| PF - 2024-12-31   | ~2,006,700,4,200,000      | ~162,900,4,040,000            |

### Verificación del orden total

```mermaid
flowchart LR
    A["EC 2021-01-04\nclave: 1,863,100,245,000"]
    B["PF 2021-01-04\nclave: 1,863,100,3,800,000"]
    C["EC 2021-01-05\nclave: 1,863,200,250,000"]

    A -. "< B (mismo día, close menor)" .-> B
    B -. "< C (fecha posterior)" .-> C

    NOTE["Orden correcto:\nEC-04 → PF-04 → EC-05 ✓"]
```

---

## 7. Cálculo de d — Número de Pasadas

```mermaid
flowchart TD
    MAX(["maxKey normalizada\n≈ 1.63 × 10¹¹"]) --> D1

    subgraph DIGITOS["Dígitos necesarios (base 10)"]
        D1["exp=1: floor(1.63×10¹¹ / 1) > 0 → pasada 1"]
        D2["exp=10: floor(1.63×10¹¹ / 10) > 0 → pasada 2"]
        D3["exp=100: → pasada 3"]
        DK["..."]
        D12["exp=10¹¹: floor(163/1) > 0 → pasada 12"]
        D13["exp=10¹²: floor(1.63×10¹¹ / 10¹²) = 0 → FIN"]
        D1 --> D2 --> D3 --> DK --> D12 --> D13
    end

    D13 --> TOTAL["Total: ~12 pasadas\nCada pasada: O(n + 10)\nTotal: O(12 × (n + 10)) ≈ O(n)"]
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

    class RadixSort {
        -base : 10
        +complexity : Object
        #_sort(arr) void
        -_key(record) number
    }

    Sorter <|-- RadixSort : extends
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
    participant RS as RadixSort

    Cliente->>R: GET /api/v1/algoritmos/radixsort
    R->>C: controller.ejecutar(req, res, next)
    C->>S: ejecutarAlgoritmo("radixsort")
    S->>Rep: obtenerTodos()
    Rep->>DB: SELECT ... FROM stock_data
    DB-->>Rep: 63,893 rows
    Rep-->>S: Array<Object>
    S->>RS: execute(data)
    Note over RS: Calcular _key() para 63,893 registros
    Note over RS: Normalizar claves (restar minKey)
    Note over RS: ~12 pasadas LSD Counting Sort
    Note over RS: 1 array auxiliar output[n]
    RS-->>S: { sorted, executionTimeMs, size, complexity }
    S-->>C: resultado
    C-->>Cliente: 200 OK · JSON { success, data, meta: { n: 63893 } }
```

---

## 9. Resultados Medidos

| Dataset              | n       | d (pasadas) | Tiempo aproximado | Observación                              |
|----------------------|---------|-------------|-------------------|--------------------------------------------|
| Solo ECOPETROL (EC)  | ~1,264  | ~12         | ~3 ms             | O(n·d) — rápido con n pequeño              |
| Dataset completo     | ~63,893 | ~12         | ~60 ms            | 12 × O(n + 10) ≈ O(n) efectivo             |

> RadixSort es uno de los algoritmos **más rápidos** del proyecto junto con PigeonholeSort. Su tiempo O(n·d) con d constante (~12) se comporta como O(n) en la práctica.

---

## 10. Comparación con Otros Algoritmos

| Algoritmo           | Tiempo       | Espacio    | Comparativo | Estable | Dependencia                  |
|---------------------|--------------|------------|-------------|---------|------------------------------|
| **RadixSort**       | **O(n · d)** | O(n + k)   | ❌ No        | ✅ Sí   | Requiere clave numérica entera|
| PigeonholeSort      | O(n + rango) | O(n + rango)| ❌ No       | ✅ Sí   | Requiere rango pequeño        |
| BucketSort          | O(n + n²/k)  | O(n + k)   | ✅ Sí        | ✅ Sí   | Requiere distribución uniforme|
| TimSort             | O(n log n)   | O(n)       | ✅ Sí        | ✅ Sí   | General — sin restricciones   |
| HeapSort            | O(n log n)   | O(1)       | ✅ Sí        | ❌ No   | General — sin restricciones   |

> **Conclusión**: RadixSort ofrece rendimiento casi lineal para este dataset cuando la clave numérica se construye correctamente. Su principal limitación es que requiere transformar objetos complejos (registros OHLCV) a claves enteras, lo que añade complejidad de implementación.

La clave usada combina días desde epoch y precio de cierre (`days * 1e8 + close * 100`), permitiendo ordenar por fecha primero y por close como desempate, procesando todos los dígitos en base 10.

---

## Complejidad Big-O

| Caso       | Tiempo         | Espacio   |
|------------|----------------|-----------|
| Mejor      | O(n · d)       | O(n + k)  |
| Promedio   | O(n · d)       | O(n + k)  |
| Peor       | O(n · d)       | O(n + k)  |

> `d` = número de dígitos de la clave máxima.  
> `k` = base (10 en esta implementación).  
> Para claves de 12 dígitos: d=12, lo que significa 12 pasadas sobre los n elementos.

---

## Visualización paso a paso

### Dataset simplificado (claves de 3 dígitos)

```
Claves originales: [170, 045, 075, 090, 802, 024, 002, 066]
```

### Pasada 1 — Ordenar por dígito de unidades (exp=1)

```
Claves:  170  045  075  090  802  024  002  066

Dígito:   0    5    5    0    2    4    2    6

Cuentas por dígito:
  0: 2  (170, 090)
  2: 2  (802, 002)
  4: 1  (024)
  5: 2  (045, 075)
  6: 1  (066)

Prefijos acumulados:
  0→2, 1→2, 2→4, 3→4, 4→5, 5→7, 6→8

Distribución estable (de derecha a izquierda):
  066 → pos count[6]-1=7  → output[7]=066
  002 → pos count[2]-1=3  → output[3]=002
  024 → pos count[4]-1=4  → output[4]=024
  802 → pos count[2]-1=2  → output[2]=802
  090 → pos count[0]-1=1  → output[1]=090
  075 → pos count[5]-1=6  → output[6]=075
  045 → pos count[5]-1=5  → output[5]=045
  170 → pos count[0]-1=0  → output[0]=170

Después de pasada 1: [170, 090, 802, 002, 024, 045, 075, 066]
```

### Pasada 2 — Ordenar por dígito de decenas (exp=10)

```
Dígito:   7    9    0    0    2    4    7    6

Después de pasada 2: [802, 002, 024, 045, 066, 170, 075, 090]
```

### Pasada 3 — Ordenar por dígito de centenas (exp=100)

```
Dígito:   1    0    0    0    0    1    0    0

Después de pasada 3: [002, 024, 045, 066, 075, 090, 170, 802]  ✓
```

### Diagrama de pasadas LSD

```
Claves:  [170, 045, 075, 090, 802, 024, 002, 066]

           ↓ Pasada 1 (unidades)
        [170, 090, 802, 002, 024, 045, 075, 066]

           ↓ Pasada 2 (decenas)
        [802, 002, 024, 045, 066, 170, 075, 090]

           ↓ Pasada 3 (centenas)
        [002, 024, 045, 066, 075, 090, 170, 802]  ✓
```

### Construcción de la clave en este proyecto

```
_key(record):
  days = floor(date.getTime() / 86400000)
           └── ejemplo: 2021-01-04 → 18,630 días
  key = days * 1e8 + round(close * 100)
           └── ejemplo: 18630 * 100,000,000 + round(2450 * 100)
                      = 1,863,000,000,000 + 245,000
                      = 1,863,000,245,000

Número de dígitos: ~13 dígitos → 13 pasadas Radix
```

---

## Implementación en este proyecto

```
_sort(arr)
  ├── Calcular minKey (para normalizar a cero)
  ├── Construir keys[] = [key(arr[i]) - minKey for each i]
  ├── maxKey = max(keys)
  └── for exp = 1; floor(maxKey/exp) > 0; exp *= 10:
        _countingSort(arr, keys, n, exp)

Por cada pasada (dígito):
  1. Contar frecuencias por dígito en base 10
  2. Acumular prefijos (para posicionamiento estable)
  3. Distribuir de derecha a izquierda (estable)
  4. Copiar output → arr, outputKeys → keys
```

---

## Resultado medido

| Dataset          | n      | Tiempo    |
|------------------|--------|-----------|
| ECOPETROL        | 1,264  | ~2.01 ms  |
| Dataset completo | 63,893 | estimado  |

> Posición en carrera ECOPETROL: **3er lugar** de 12 algoritmos.
> Muy rápido y estable — el único algoritmo no comparativo que respeta el criterio de desempate completo (fecha + close).  
> A diferencia de PigeonholeSort, RadixSort **sí aplica** el desempate por `close`.
