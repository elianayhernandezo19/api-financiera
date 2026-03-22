# GnomeSort

## Descripción

GnomeSort (ordenamiento del gnomo) es un algoritmo simple que funciona como un gnomo de jardín ordenando macetas: avanza cuando el elemento actual está en el lugar correcto, y retrocede intercambiando cuando no lo está.

Es conceptualmente similar a **Insertion Sort** pero en lugar de buscar la posición correcta hacia atrás con un puntero separado, simplemente hace swap y retrocede un paso, lo que genera más operaciones de escritura.

El nombre fue sugerido por Dick Grune: "This is how a garden gnome sorts a line of flower pots."

---

## Complejidad Big-O

| Caso       | Tiempo    | Espacio |
|------------|-----------|---------|
| Mejor      | O(n)      | O(1)    |
| Promedio   | O(n²)     | O(1)    |
| Peor       | O(n²)     | O(1)    |

> El mejor caso O(n) ocurre cuando el arreglo ya está ordenado: el gnomo siempre avanza sin necesidad de retroceder.

---

## Visualización paso a paso

```
Array inicial: [5, 2, 8, 1, 3]
Gnomo en posición i=0
```

```
Estado inicial: [5, 2, 8, 1, 3]   i=0

i=0: inicio → avanzar          → i=1
     [ 5,  2, 8, 1, 3]

i=1: compare(2, 5) < 0 → SWAP(1,0) → i=0
     [ 2,  5, 8, 1, 3]

i=0: inicio → avanzar          → i=1
     [ 2,  5, 8, 1, 3]

i=1: compare(5, 2) ≥ 0 → avanzar → i=2
     [ 2,  5, 8, 1, 3]

i=2: compare(8, 5) ≥ 0 → avanzar → i=3
     [ 2,  5, 8, 1, 3]

i=3: compare(1, 8) < 0 → SWAP(3,2) → i=2
     [ 2,  5, 1, 8, 3]

i=2: compare(1, 5) < 0 → SWAP(2,1) → i=1
     [ 2,  1, 5, 8, 3]

i=1: compare(1, 2) < 0 → SWAP(1,0) → i=0
     [ 1,  2, 5, 8, 3]

i=0: inicio → avanzar          → i=1
     [ 1,  2, 5, 8, 3]

i=1: compare(2, 1) ≥ 0 → avanzar → i=2
i=2: compare(5, 2) ≥ 0 → avanzar → i=3
i=3: compare(8, 5) ≥ 0 → avanzar → i=4

i=4: compare(3, 8) < 0 → SWAP(4,3) → i=3
     [ 1,  2, 5, 3, 8]

i=3: compare(3, 5) < 0 → SWAP(3,2) → i=2
     [ 1,  2, 3, 5, 8]

i=2: compare(3, 2) ≥ 0 → avanzar → i=3
i=3: compare(5, 3) ≥ 0 → avanzar → i=4
i=4: compare(8, 5) ≥ 0 → avanzar → i=5

i=5: i >= n → terminado ✓

Resultado: [1, 2, 3, 5, 8]  ✓
```

### Patrón de movimiento del gnomo

```
Posición del gnomo a lo largo del tiempo:
  0→1→0→1→2→3→2→1→0→1→2→3→4→3→2→3→4→5

Pasos totales: 18 para n=5
      vs Insertion Sort: ~10 pasos para n=5
→ GnomeSort hace más pasos pero usa menos código
```

---

## Implementación en este proyecto

```
_sort(arr)
  i = 0
  while i < n:
    if i === 0 || compare(arr[i], arr[i-1]) >= 0:
      i++          ← avanzar (posición correcta)
    else:
      swap(arr, i, i-1)
      i--          ← retroceder (necesita reubicar)
```

**Criterio de ordenamiento** (heredado de `Sorter.compare()`):
1. `date` ASC (fecha de cotización)
2. `close` ASC (precio de cierre — desempate)

---

## Resultado medido

| Dataset          | n      | Tiempo      |
|------------------|--------|-------------|
| ECOPETROL        | 1,264  | ~182.74 ms  |
| Dataset completo | 63,893 | > 10 min    |

> Posición en carrera ECOPETROL: **11mo lugar** de 12 algoritmos.
> Segundo más lento — los datos financieros con ordenamiento parcial aún requieren muchos retrocesos.
> Su ventaja es la extrema simplicidad del código: solo 7 líneas de lógica.
