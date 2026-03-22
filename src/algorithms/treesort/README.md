# TreeSort

## Descripción

TreeSort construye un **Árbol Binario de Búsqueda (BST)** insertando todos los elementos del arreglo, luego lo recorre en **in-order** (izquierda → raíz → derecha) para extraer los elementos ya ordenados.

La eficiencia depende del balance del árbol: si los datos llegan en orden aleatorio el árbol tiende a estar balanceado (O(n log n)); si llegan en orden o casi orden, degenera en una lista enlazada (O(n²)).

---

## Complejidad Big-O

| Caso       | Tiempo         | Espacio |
|------------|----------------|---------|
| Mejor      | O(n log n)     | O(n)    |
| Promedio   | O(n log n)     | O(n)    |
| Peor       | O(n²)          | O(n)    |

> El peor caso ocurre cuando los datos ya están ordenados: cada nueva inserción va siempre a la rama derecha, generando un árbol degenerado (como una lista enlazada de profundidad n).

---

## Visualización paso a paso

### Construcción del BST

Insertando los valores `[5, 2, 8, 1, 9, 3]`:

```
Insertar 5:
       5

Insertar 2 (2 < 5 → izquierda):
       5
      /
     2

Insertar 8 (8 > 5 → derecha):
       5
      / \
     2   8

Insertar 1 (1 < 5 → izq; 1 < 2 → izq):
       5
      / \
     2   8
    /
   1

Insertar 9 (9 > 5 → der; 9 > 8 → der):
       5
      / \
     2   8
    /     \
   1       9

Insertar 3 (3 < 5 → izq; 3 > 2 → der):
       5
      / \
     2   8
    / \   \
   1   3   9
```

### Recorrido In-Order

```
In-Order: izquierda → raíz → derecha

  Visitar subárbol izquierdo de 5:
    Visitar subárbol izquierdo de 2:
      Visitar 1 → output: [1]
    Visitar 2   → output: [1, 2]
    Visitar subárbol derecho de 2:
      Visitar 3 → output: [1, 2, 3]
  Visitar 5     → output: [1, 2, 3, 5]
  Visitar subárbol derecho de 5:
    Visitar 8   → output: [1, 2, 3, 5, 8]
    Visitar 9   → output: [1, 2, 3, 5, 8, 9]

Resultado: [1, 2, 3, 5, 8, 9]  ✓
```

### Árbol degenerado (peor caso)

```
Datos en orden ascendente: [1, 2, 3, 4, 5]
  → cada nodo solo tiene hijo derecho
  → profundidad = n = 5 (en lugar de log₂5 ≈ 2.3)

      1
       \
        2
         \
          3
           \
            4
             \
              5

Inserciones: O(n²)  ←  el peor caso
```

### Con datos financieros

```
Los datos de la BD se consultan SIN ORDER BY:
→ orden de inserción aleatorio (según el motor de BD)
→ árbol aproximadamente balanceado
→ complejidad en la práctica: O(n log n)

Para n = 1,264 (ECOPETROL):
  log₂(1264) ≈ 10.3
  Operaciones ≈ 1,264 × 10.3 ≈ 13,000
```

---

## Implementación en este proyecto

```
_sort(arr)
  └── Construir BST
        root = null
        for each record in arr:
          root = _insert(root, record)

  └── Recorrer In-Order
        _inOrder(root, arr, { index: 0 })

_insert(node, data)
  if node === null → crear nodo hoja
  if compare(data, node.data) <= 0 → ir a izquierda
  else → ir a derecha

_inOrder(node, arr, ref)
  _inOrder(node.left,  arr, ref)   ← subárbol menor
  arr[ref.index++] = node.data     ← escribir de vuelta
  _inOrder(node.right, arr, ref)   ← subárbol mayor
```

**Criterio de ordenamiento** (heredado de `Sorter.compare()`):
1. `date` ASC (fecha de cotización)
2. `close` ASC (precio de cierre — desempate)

---

## Resultado medido

| Dataset          | n      | Tiempo     |
|------------------|--------|------------|
| ECOPETROL        | 1,264  | ~9.66 ms   |
| Dataset completo | 63,893 | estimado   |

> Posición en carrera ECOPETROL: **9no lugar** de 12 algoritmos.
> Consume O(n) de memoria para almacenar los nodos del árbol.
> **Advertencia**: para datos financieros pre-ordenados podría degenerar a O(n²).
