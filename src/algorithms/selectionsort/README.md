# SelectionSort

## Descripción

SelectionSort divide el arreglo en dos partes: una **ordenada** (izquierda) y una **no ordenada** (derecha). En cada iteración busca el **elemento mínimo** de la parte no ordenada y lo intercambia con el primer elemento de esa parte, expandiendo así la región ordenada.

Es simple de implementar pero ineficiente para grandes conjuntos de datos: siempre realiza exactamente n²/2 comparaciones sin importar el estado inicial del arreglo.

---

## Complejidad Big-O

| Caso       | Tiempo    | Espacio |
|------------|-----------|---------|
| Mejor      | O(n²)     | O(1)    |
| Promedio   | O(n²)     | O(1)    |
| Peor       | O(n²)     | O(1)    |

> **Nota:** A diferencia de Bubble Sort, SelectionSort hace **n-1 swaps** en total (uno por iteración), lo que lo hace ventajoso cuando el costo de escritura/swap es muy alto en comparación al de lectura.

---

## Visualización paso a paso

```
Array inicial: [5, 2, 8, 1, 9, 3]
               ✗ = no ordenado   ✓ = ya ordenado
```

### Iteración 1 — buscar mínimo en [0..5]

```
[5, 2, 8, 1, 9, 3]
         ↑
    mínimo = 1 (pos 3)
    SWAP pos 0 ↔ pos 3

→ [1 | 2, 8, 5, 9, 3]
    ✓   ✗ ✗ ✗ ✗ ✗
```

### Iteración 2 — buscar mínimo en [1..5]

```
[1 | 2, 8, 5, 9, 3]
     ↑
mínimo = 2 (pos 1)
SWAP pos 1 ↔ pos 1 (no-op)

→ [1, 2 | 8, 5, 9, 3]
   ✓  ✓   ✗ ✗ ✗ ✗
```

### Iteración 3 — buscar mínimo en [2..5]

```
[1, 2 | 8, 5, 9, 3]
                ↑
          mínimo = 3 (pos 5)
          SWAP pos 2 ↔ pos 5

→ [1, 2, 3 | 5, 9, 8]
   ✓  ✓  ✓   ✗ ✗ ✗
```

### Iteraciones 4, 5 — completar

```
Iter 4: mínimo=5 en pos 3 → no-op → [1, 2, 3, 5 | 9, 8]
Iter 5: mínimo=8 en pos 5 → SWAP 4↔5 → [1, 2, 3, 5, 8 | 9]

Final: [1, 2, 3, 5, 8, 9]  ✓
```

### Comparaciones por iteración

```
Iteración:   1   2   3   4   5   Total
             5   4   3   2   1 = n(n-1)/2 = 15
                                 Siempre O(n²)
```

### Con datos financieros

```
n = 63,893 registros
Total de comparaciones = 63,893 × 63,892 / 2 ≈ 2,040,000,000
                                               ↑
                              ~2 mil millones de comparaciones
                              → Es el algoritmo MÁS LENTO
```

---

## Implementación en este proyecto

```
_sort(arr)
  for i = 0 to n-2:
    minIdx = i
    for j = i+1 to n-1:
      if compare(arr[j], arr[minIdx]) < 0:
        minIdx = j
    if minIdx ≠ i:
      swap(arr, i, minIdx)
```

**Criterio de ordenamiento** (heredado de `Sorter.compare()`):
1. `date` ASC (fecha de cotización)
2. `close` ASC (precio de cierre — desempate)

---

## Resultado medido

| Dataset          | n      | Tiempo      |
|------------------|--------|-------------|
| ECOPETROL        | 1,264  | ~211.58 ms  |
| Dataset completo | 63,893 | > 10 min    |

> Posición en carrera ECOPETROL: **12mo lugar (último)** de 12 algoritmos. 🐌
> Es el más lento por su complejidad O(n²) invariable.
> Ventaja: solo **n-1 swaps** totales (útil en teoría cuando los swaps son costosos).
