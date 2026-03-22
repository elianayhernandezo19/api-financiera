# TimSort

## Descripción

TimSort es un algoritmo **híbrido** que combina **Insertion Sort** (para subarreglos pequeños llamados *runs*) con **Merge Sort** (para fusionar los runs). Fue diseñado por Tim Peters en 2002 para Python y es el algoritmo de ordenamiento predeterminado en Python y Java (Arrays.sort para objetos).

Su ventaja principal es que aprovecha el orden parcial existente en datos reales, haciéndolo muy eficiente cuando los datos ya tienen cierta estructura.

---

## Complejidad Big-O

| Caso       | Tiempo         | Espacio |
|------------|----------------|---------|
| Mejor      | O(n)           | O(n)    |
| Promedio   | O(n log n)     | O(n)    |
| Peor       | O(n log n)     | O(n)    |

> El caso **O(n)** ocurre cuando el arreglo ya está ordenado (o casi ordenado): cada run se detecta como ya ordenado y no requiere comparaciones adicionales.

---

## Visualización paso a paso

Dado un arreglo de 8 fechas (simplificadas como números):

```
Array inicial: [5, 2, 8, 1, 9, 3, 7, 4]
                RUN = 4 (tamaño de run para este ejemplo)
```

### Paso 1 — InsertionSort en cada run

```
Run 1: [5, 2, 8, 1]  →  [1, 2, 5, 8]
Run 2: [9, 3, 7, 4]  →  [3, 4, 7, 9]
```

### Paso 2 — Merge de runs adyacentes

```
Ronda 1 (size = 4):
  Merge [1,2,5,8] + [3,4,7,9]
         ↓
  [1, 2, 3, 4, 5, 7, 8, 9]   ✓ Ordenado
```

### Con datos financieros (RUN = 32)

```
n = 63,893 registros
  ├── Run 0:    registros [0..31]    → InsertionSort
  ├── Run 1:    registros [32..63]   → InsertionSort
  ├── Run 2:    registros [64..95]   → InsertionSort
  │   ...
  └── Run 1997: registros [...]      → InsertionSort
         ↓
  Merge sucesivo de runs hasta un arreglo completo ordenado
```

### Proceso de Merge

```
Comparando cabezas de dos subarreglos ordenados:

  Izq: [2021-01-04/EC, 2021-01-05/EC, 2021-01-06/EC]
  Der: [2021-01-04/PF, 2021-01-05/PF, 2021-01-07/EC]

  Paso 1: compare(2021-01-04/EC, 2021-01-04/PF)
          → misma fecha → desempate por close
          → EC.close(2,450) < PF.close(38,000) → EC va primero

  Resultado parcial: [2021-01-04/EC, 2021-01-04/PF, ...]
```

---

## Implementación en este proyecto

```
execute(data)          ← herencia de Sorter.js
  └── _sort(arr)
        ├── Fase 1: InsertionSort en ventanas de RUN=32
        │     └── _insertionSort(arr, left, right)
        └── Fase 2: Merge sucesivo duplicando el tamaño
              └── _merge(arr, left, mid, right)
```

**Criterio de ordenamiento** (heredado de `Sorter.compare()`):
1. `date` ASC (fecha de cotización)
2. `close` ASC (precio de cierre — desempate)

---

## Resultado medido

| Dataset          | n      | Tiempo     |
|------------------|--------|------------|
| ECOPETROL        | 1,264  | ~5.27 ms   |
| Dataset completo | 63,893 | ~461 ms    |

> Posición en carrera ECOPETROL: **6to lugar** de 12 algoritmos.

---

## ¿Por qué usar TimSort?

- Datos reales frecuentemente tienen orden parcial (series temporales ya casi ordenadas por fecha)
- Estable: registros con igual `date` y `close` mantienen su orden relativo
- Balance óptimo entre uso de CPU y memoria
- Es el estándar en producción para ordenamiento de objetos
