# QuickSort

## Descripción

QuickSort es un algoritmo **divide y vencerás** que selecciona un elemento **pivote**, particiona el arreglo en elementos ≤ pivote (izquierda) y > pivote (derecha), y luego ordena recursivamente cada partición.

Es uno de los algoritmos más usados en la práctica por su excelente rendimiento promedio y su uso de memoria in-place. Esta implementación usa el **último elemento como pivote** (estrategia de Lomuto).

---

## Complejidad Big-O

| Caso       | Tiempo         | Espacio     |
|------------|----------------|-------------|
| Mejor      | O(n log n)     | O(log n)    |
| Promedio   | O(n log n)     | O(log n)    |
| Peor       | O(n²)          | O(n)        |

> El peor caso ocurre cuando el pivote siempre es el máximo o mínimo (datos ya ordenados con pivote en extremo).  
> El espacio O(log n) es para la **pila de recursión** (in-place sin memoria extra para datos).

---

## Visualización paso a paso

```
Array inicial: [5, 2, 8, 1, 9, 3]
                                ↑ pivote = 3 (último elemento)
```

### Partición de [5, 2, 8, 1, 9, 3]

```
pivote = 3   i = -1

j=0: arr[0]=5 vs pivote=3  →  compare(5,3)>0  →  NO mover
j=1: arr[1]=2 vs pivote=3  →  compare(2,3)<0  →  i=0, SWAP(0,1) → [2, 5, 8, 1, 9, 3]
j=2: arr[2]=8 vs pivote=3  →  compare(8,3)>0  →  NO mover
j=3: arr[3]=1 vs pivote=3  →  compare(1,3)<0  →  i=1, SWAP(1,3) → [2, 1, 8, 5, 9, 3]
j=4: arr[4]=9 vs pivote=3  →  compare(9,3)>0  →  NO mover

Colocar pivote: SWAP(i+1=2, high=5) → [2, 1, 3, 5, 9, 8]
                                            ↑
                             pivote=3 en posición final = 2
```

### División recursiva

```
[2, 1, 3, 5, 9, 8]
       ↑
     pivote en pos 2

Llamadas recursivas:
  quickSort([2, 1],  low=0, high=1)  ← elementos menores a 3
  quickSort([5, 9, 8], low=3, high=5) ← elementos mayores a 3
```

### Árbol de recursión

```
                [5, 2, 8, 1, 9, 3]
                        |
              pivote=3, pos=2
             /                   \
        [2, 1]                 [5, 9, 8]
       pivote=1                 pivote=8
      /       \                /        \
    []        [2]          [5]          [9]
                          pivote=5    pivote=9
                         /     \      /    \
                        []    []    []    []

Resultado final: [1, 2, 3, 5, 8, 9]  ✓
```

### Con datos financieros

```
n = 1,264 (ECOPETROL)
Profundidad promedio del árbol: log₂(1264) ≈ 10.3 niveles
Comparaciones promedio: 1,264 × 10.3 ≈ 13,000

Garantía importante:
  Los datos vienen de BD sin ORDER BY → orden "aleatorio"
  → riesgo de peor caso muy bajo en la práctica
```

---

## Implementación en este proyecto

```
_sort(arr)
  └── _quickSort(arr, 0, arr.length - 1)

_quickSort(arr, low, high)
  if low < high:
    pi = _partition(arr, low, high)
    _quickSort(arr, low, pi - 1)
    _quickSort(arr, pi + 1, high)

_partition(arr, low, high)
  pivot = arr[high]   ← Lomuto: último elemento
  i = low - 1
  for j = low to high-1:
    if compare(arr[j], pivot) <= 0:
      i++
      swap(arr, i, j)
  swap(arr, i+1, high)
  return i + 1
```

**Criterio de ordenamiento** (heredado de `Sorter.compare()`):
1. `date` ASC (fecha de cotización)
2. `close` ASC (precio de cierre — desempate)

---

## Resultado medido

| Dataset          | n      | Tiempo    |
|------------------|--------|-----------|
| ECOPETROL        | 1,264  | ~3.94 ms  |
| Dataset completo | 63,893 | estimado  |

> Posición en carrera ECOPETROL: **4to lugar** de 12 algoritmos.
> Excelente balance entre velocidad y uso de memoria (O(log n) de pila de recursión).
