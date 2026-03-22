# BitonicSort

## Descripción

BitonicSort es un algoritmo de ordenamiento **paralelo por red de comparación** (sorting network). Trabaja construyendo secuencias *bitónicas* (que primero suben y luego bajan) y las fusiona repetidamente.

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
