# BucketSort

## Descripción

BucketSort distribuye los elementos en **cubetas (buckets)** según su rango de valores. Cada cubeta se ordena individualmente (con InsertionSort en esta implementación), y luego las cubetas se concatenan para obtener el resultado final.

Es eficiente cuando los datos se distribuyen de forma uniforme. La clave usada aquí combina fecha y precio de cierre para respetar el criterio primario (fecha) y el de desempate (close).

---

## Complejidad Big-O

| Caso       | Tiempo            | Espacio    |
|------------|-------------------|------------|
| Mejor      | O(n + k)          | O(n + k)   |
| Promedio   | O(n + n²/k)       | O(n + k)   |
| Peor       | O(n²)             | O(n + k)   |

> `k` = número de buckets = `floor(√n)`.  
> El caso promedio O(n + n²/k) coincide con O(n) cuando k = n (un bucket por elemento).  
> El peor caso ocurre si todos los elementos caen en el mismo bucket (degeneración a InsertionSort sobre n elementos).

---

## Visualización paso a paso

### Dataset simplificado (8 registros)

```
Registros (clave = días*1e8 + close):
  A: key = 186.3000 (2021-01-04, close=0.0000)
  B: key = 186.3038 (2021-01-04, close=38.0000)
  C: key = 186.3025 (2021-01-04, close=25.0000)
  D: key = 186.4500 (2021-01-05, close=500.0000)
  E: key = 186.4100 (2021-01-05, close=100.0000)
  F: key = 186.5000 (2021-01-06, close=0.0000)
  G: key = 186.5900 (2021-01-06, close=900.0000)
  H: key = 186.4050 (2021-01-05, close=50.0000)

  n = 8   →   bucketCount = floor(√8) = 2
  min = 186.3000   max = 186.5900   range = 0.2900
```

### Paso 1 — Distribución en buckets

```
normalized = (key - min) / range
idx = min(floor(normalized * 2), 1)  ← bucketCount=2

  A: (186.3000 - 186.3000) / 0.29 = 0.000 → bucket 0
  B: (186.3038 - 186.3000) / 0.29 = 0.131 → bucket 0
  C: (186.3025 - 186.3000) / 0.29 = 0.086 → bucket 0
  D: (186.4500 - 186.3000) / 0.29 = 0.517 → bucket 1
  E: (186.4100 - 186.3000) / 0.29 = 0.379 → bucket 0
  F: (186.5000 - 186.3000) / 0.29 = 0.690 → bucket 1
  G: (186.5900 - 186.3000) / 0.29 = 1.000 → bucket 1
  H: (186.4050 - 186.3000) / 0.29 = 0.362 → bucket 0

  bucket[0] = [A, B, C, E, H]
  bucket[1] = [D, F, G]
```

### Paso 2 — InsertionSort por bucket

```
  bucket[0] = [A, B, C, E, H]  →  InsertionSort  →  [A, C, B, H, E]
                                   ↑ por comparador date ASC → close ASC

  bucket[1] = [D, F, G]         →  InsertionSort  →  [F, D, G]
              (todos en días distintos → ya casi ordenados)
```

### Paso 3 — Concatenar

```
  Resultado: [A, C, B, H, E, F, D, G]
              ↑ ordenado por fecha ASC → close ASC ✓
```

### Escalamiento con buckets

```
n = 1,264  →  bucketCount = floor(√1264) ≈ 35
n = 63,893 →  bucketCount = floor(√63893) ≈ 252

Con distribución uniforme: ≈ n/k elementos por bucket
  n=63,893, k=252 → ~254 elementos/bucket → InsertionSort rápido
```

---

## Implementación en este proyecto

```
_key(record) → days * 1e8 + close   ← combina fecha y precio

_sort(arr)
  ├── Encontrar min y max de claves
  ├── bucketCount = floor(√n)
  ├── Crear buckets vacíos
  ├── Distribuir por normalización
  ├── for each bucket → _insertionSort(bucket)
  └── Reconstruir arr concatenando buckets

_insertionSort(bucket)  ← InsertionSort estándar con compare()
```

---

## Resultado medido

| Dataset          | n      | Tiempo    |
|------------------|--------|-----------|
| ECOPETROL        | 1,264  | ~1.70 ms  |
| Dataset completo | 63,893 | estimado  |

> Posición en carrera ECOPETROL: **2do lugar** de 12 algoritmos.
> Segundo más rápido gracias a la distribución eficiente por rangos de fecha.
