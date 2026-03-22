# CombSort

## Descripción

CombSort es una mejora de **Bubble Sort** que elimina su principal debilidad: las *tortugas* (elementos pequeños al final del arreglo que tardan muchas iteraciones en llegar al frente). Para lograrlo, en lugar de comparar siempre elementos adyacentes (gap=1), comienza con un gap grande y lo reduce progresivamente usando un factor de reducción de **1.3**.

Cuando el gap llega a 1, el algoritmo se comporta como Bubble Sort pero en ese punto el arreglo ya está casi ordenado, lo que resulta en muy pocas pasadas finales.

---

## Complejidad Big-O

| Caso       | Tiempo         | Espacio |
|------------|----------------|---------|
| Mejor      | O(n log n)     | O(1)    |
| Promedio   | O(n² / 2^p)    | O(1)    |
| Peor       | O(n²)          | O(1)    |

> `p` representa el número de incrementos (pasadas). El factor 1/2^p viene de que el gap se reduce por 1.3 en cada pasada. En la práctica se comporta mucho mejor que O(n²) puro.

---

## Visualización paso a paso

```
Array inicial: [8, 4, 1, 7, 2, 6, 3, 5]   (n = 8)
```

### Iteración 1 — gap = floor(8 / 1.3) = 6

```
Indices:   0   1   2   3   4   5   6   7
Valores:  [8]  4   1   7   2   6  [3]  5

  pos 0 vs 6: compare(8, 3) > 0  → SWAP  → [3, 4, 1, 7, 2, 6, 8, 5]
  pos 1 vs 7: compare(4, 5) < 0  → ok

Estado: [3, 4, 1, 7, 2, 6, 8, 5]
```

### Iteración 2 — gap = floor(6 / 1.3) = 4

```
Indices:   0   1   2   3   4   5   6   7
Valores:  [3]  4  [1]  7  [2]  6  [8]  5   (marcados: pos y pos+gap)

  pos 0 vs 4: compare(3, 2) > 0  → SWAP  → [2, 4, 1, 7, 3, 6, 8, 5]
  pos 1 vs 5: compare(4, 6) < 0  → ok
  pos 2 vs 6: compare(1, 8) < 0  → ok
  pos 3 vs 7: compare(7, 5) > 0  → SWAP  → [2, 4, 1, 5, 3, 6, 8, 7]

Estado: [2, 4, 1, 5, 3, 6, 8, 7]
```

### Iteración 3 — gap = floor(4 / 1.3) = 3

```
  pos 0 vs 3: compare(2, 5) < 0  → ok
  pos 1 vs 4: compare(4, 3) > 0  → SWAP  → [2, 3, 1, 5, 4, 6, 8, 7]
  pos 2 vs 5: compare(1, 6) < 0  → ok
  pos 3 vs 6: compare(5, 8) < 0  → ok
  pos 4 vs 7: compare(4, 7) < 0  → ok
```

### Iteraciones siguientes — gap = 2, 1 (Bubble Sort final)

```
gap=2: [1, 3, 2, 5, 4, 6, 7, 8] → ...
gap=1: [1, 2, 3, 4, 5, 6, 7, 8]  ✓ Ordenado
```

### Evolución del gap

```
n=8:  gap 8 → 6 → 4 → 3 → 2 → 1
           ↓   ↓   ↓   ↓   ↓   ↓
         swap swap ok  ok swap  ✓

Factor de reducción 1.3 es empírico:
  1.0 → Bubble Sort (n² comparaciones)
  1.3 → Óptimo experimental
  2.0 → Shell Sort básico
```

---

## Implementación en este proyecto

```
_sort(arr)
  ├── gap inicial = n
  ├── shrink = 1.3
  └── while !sorted:
        gap = floor(gap / 1.3)
        if gap <= 1: gap = 1, sorted = true
        for i in [0, n-gap):
          if compare(arr[i], arr[i+gap]) > 0:
            swap(arr, i, i+gap)
            sorted = false
```

**Criterio de ordenamiento** (heredado de `Sorter.compare()`):
1. `date` ASC (fecha de cotización)
2. `close` ASC (precio de cierre — desempate)

---

## Resultado medido

| Dataset          | n      | Tiempo     |
|------------------|--------|------------|
| ECOPETROL        | 1,264  | ~6.78 ms   |
| Dataset completo | 63,893 | estimado   |

> Posición en carrera ECOPETROL: **8vo lugar** de 12 algoritmos.
> Usa solo O(1) de memoria extra — muy eficiente en uso de espacio.
