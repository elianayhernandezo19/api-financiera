# PigeonholeSort

## Descripción

PigeonholeSort (ordenamiento por palomares) es un algoritmo de distribución que funciona asignando cada elemento a un **casillero (hole)** según su valor de clave. Requiere que el rango de claves sea pequeño y conocido.

El nombre viene de la analogía del palomar: si tienes n palomas y cada una va a su casilla numerada, solo necesitas iterar los casilleros en orden para obtener las palomas ordenadas.

### Adaptación para datos financieros

En este proyecto, la clave es únicamente el **día desde epoch** (días enteros desde 1970-01-01). Para 5 años de datos el rango es ≈ 1,825 casilleros — completamente manejable en memoria.

> **Nota académica:** Usar `fecha + close` como clave generaría un rango de ~10¹¹ (imposible de alojar en memoria). Por eso esta implementación sacrifica el desempate por `close` a cambio de estabilidad y rendimiento.

---

## Complejidad Big-O

| Caso       | Tiempo           | Espacio          |
|------------|------------------|------------------|
| Mejor      | O(n + rango)     | O(n + rango)     |
| Promedio   | O(n + rango)     | O(n + rango)     |
| Peor       | O(n + rango)     | O(n + rango)     |

> Es lineal tanto en tiempo como en espacio respecto a `n + rango`. Cuando `rango << n` se comporta como O(n) puro — el algoritmo comparativo más rápido.

---

## Visualización paso a paso

### Dataset simplificado

```
Registros (symbol, fecha, close):
  A: 2021-01-04, 2,450
  B: 2021-01-06, 38,000
  C: 2021-01-04, 1,800
  D: 2021-01-05, 500
  E: 2021-01-06, 900
```

### Paso 1 — Calcular claves (días desde epoch)

```
  A: days(2021-01-04) = 18,630
  B: days(2021-01-06) = 18,632
  C: days(2021-01-04) = 18,630
  D: days(2021-01-05) = 18,631
  E: days(2021-01-06) = 18,632

  min = 18,630   max = 18,632   rango = 3
```

### Paso 2 — Crear casilleros y distribuir

```
  holes[0] = []   ← para día 18,630 (2021-01-04)
  holes[1] = []   ← para día 18,631 (2021-01-05)
  holes[2] = []   ← para día 18,632 (2021-01-06)

  Distribuir:
    A → idx = 18,630 - 18,630 = 0  → holes[0] = [A]
    B → idx = 18,632 - 18,630 = 2  → holes[2] = [B]
    C → idx = 18,630 - 18,630 = 0  → holes[0] = [A, C]
    D → idx = 18,631 - 18,630 = 1  → holes[1] = [D]
    E → idx = 18,632 - 18,630 = 2  → holes[2] = [B, E]
```

### Paso 3 — Reconstruir el arreglo

```
  holes[0] = [A, C]   → arr[0]=A, arr[1]=C
  holes[1] = [D]      → arr[2]=D
  holes[2] = [B, E]   → arr[3]=B, arr[4]=E

  Resultado: [A(2021-01-04), C(2021-01-04), D(2021-01-05), B(2021-01-06), E(2021-01-06)]
              ✓ ordenado por fecha
              ↑ orden de A y C dentro del mismo día se mantiene (estable)
              ↑ desempate por close NO se aplica aquí
```

### Comparación de rangos

```
Estrategia          Clave                        Rango aproximado
─────────────────── ─────────────────────────── ───────────────────
días solo           days_from_epoch              ~1,825  ✓ viable
días + close COP    days * 1e8 + close           ~1.8 × 10¹¹  ✗ CRASH
días + close USD    days * 1e8 + close           ~1.8 × 10⁹   ✗ muy grande
```

---

## Implementación en este proyecto

```
_key(record) → Math.floor(date.getTime() / 86400000)
                          └── milisegundos a días enteros

_sort(arr)
  └── Encontrar min y max de claves
  └── Crear holes = new Array(max - min + 1)
  └── Distribuir: holes[key - min].push(record)
  └── Reconstruir: for each hole → for each element → arr[pos++] = element
```

---

## Resultado medido

| Dataset          | n      | Tiempo    |
|------------------|--------|-----------|
| ECOPETROL        | 1,264  | ~0.74 ms  |
| Dataset completo | 63,893 | estimado  |

> Posición en carrera ECOPETROL: **1er lugar** 🥇 de 12 algoritmos.
> El más rápido gracias a su complejidad lineal cuando el rango de fechas es pequeño.
