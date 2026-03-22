# HeapSort

## Descripción

HeapSort usa una estructura de datos llamada **Max-Heap** (montículo máximo). Primero construye el heap del arreglo, luego extrae repetidamente el elemento máximo (raíz del heap) y lo coloca al final del arreglo, reduciendo el tamaño del heap en cada extracción.

Garantiza O(n log n) en **todos los casos** (mejor, promedio y peor) con uso de memoria O(1), lo que lo hace predecible y eficiente en memoria.

---

## Complejidad Big-O

| Caso       | Tiempo         | Espacio |
|------------|----------------|---------|
| Mejor      | O(n log n)     | O(1)    |
| Promedio   | O(n log n)     | O(1)    |
| Peor       | O(n log n)     | O(1)    |

> Ventaja sobre QuickSort: **no tiene peor caso O(n²)**.  
> Desventaja: en la práctica es más lento que QuickSort por peor localidad de caché.

---

## Visualización paso a paso

```
Array inicial: [4, 10, 3, 5, 1]   (n = 5)
```

### Fase 1 — Construir Max-Heap (heapify bottom-up)

```
Como árbol binario (índices):
          4(0)
         /    \
       10(1)  3(2)
      /    \
    5(3)   1(4)

Heapify desde i = floor(5/2)-1 = 1, hasta i = 0:

  i=1: hijo izq=5(3), hijo der=1(4). mayor hijo=5(pos 3)
       compare(5, 10) < 0 → no swap
       Árbol sin cambios.

  i=0: hijo izq=10(1), hijo der=3(2). mayor hijo=10(pos 1)
       compare(10, 4) > 0 → SWAP(0, 1)
       → [10, 4, 3, 5, 1]
       Recursivo heapify en pos 1:
         hijo izq=5(3), hijo der=1(4). mayor hijo=5(pos 3)
         compare(5, 4) > 0 → SWAP(1, 3)
         → [10, 5, 3, 4, 1]

Max-Heap construido: [10, 5, 3, 4, 1]
          10(0)
         /    \
        5(1)  3(2)
       /    \
     4(3)   1(4)
```

### Fase 2 — Extraer máximos uno a uno

```
Paso 1: SWAP(0, 4) → [1, 5, 3, 4, 10]   (10 queda en su posición final)
        Heapify en [1, 5, 3, 4] (heap size=4):
        → [5, 4, 3, 1, |10]

Paso 2: SWAP(0, 3) → [1, 4, 3, 5, |10]
        Heapify en [1, 4, 3] (heap size=3):
        → [4, 1, 3, |5, 10]

Paso 3: SWAP(0, 2) → [3, 1, 4, |5, 10]
        Heapify en [3, 1] (heap size=2):
        → [3, 1, |4, 5, 10]

Paso 4: SWAP(0, 1) → [1, 3, |4, 5, 10]
        Heapify en [1] (heap size=1): nada

Final: [1, 3, 4, 5, 10]  ✓
```

### Diagrama del proceso completo

```
   Construir Heap          Extraer máximos
  ┌──────────────┐    ┌────────────────────┐
  │ heapify(n/2) │    │ for i = n-1 to 1:  │
  │ heapify(n/2-1│    │   swap(0, i)        │
  │ ...          │    │   heapify(i, 0)     │
  │ heapify(0)   │    └────────────────────┘
  └──────────────┘
  Costo: O(n)          Costo: O(n log n)
```

---

## Implementación en este proyecto

```
_sort(arr)
  ├── Fase 1: construir max-heap
  │     for i = floor(n/2)-1 downto 0:
  │       _heapify(arr, n, i)
  └── Fase 2: extraer máximos
        for i = n-1 downto 1:
          swap(arr, 0, i)
          _heapify(arr, i, 0)

_heapify(arr, n, i)
  largest = i
  left  = 2*i + 1
  right = 2*i + 2
  if left  < n && compare(arr[left],  arr[largest]) > 0: largest = left
  if right < n && compare(arr[right], arr[largest]) > 0: largest = right
  if largest ≠ i:
    swap(arr, i, largest)
    _heapify(arr, n, largest)   ← recursivo hacia abajo
```

**Criterio de ordenamiento** (heredado de `Sorter.compare()`):
1. `date` ASC (fecha de cotización)
2. `close` ASC (precio de cierre — desempate)

---

## Resultado medido

| Dataset          | n      | Tiempo    |
|------------------|--------|-----------|
| ECOPETROL        | 1,264  | ~5.56 ms  |
| Dataset completo | 63,893 | estimado  |

> Posición en carrera ECOPETROL: **7mo lugar** de 12 algoritmos.
> Garantía de O(n log n) en todos los casos — ideal cuando se requiere tiempo predecible.
