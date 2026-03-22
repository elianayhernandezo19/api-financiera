# BinaryInsertionSort

## Descripción

BinaryInsertionSort es una mejora de **Insertion Sort** clásico que usa **búsqueda binaria** para encontrar la posición de inserción correcta. En lugar de comparar hacia atrás elemento por elemento (O(n) comparaciones por inserción), usa búsqueda binaria para encontrar la posición en O(log n) comparaciones.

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
