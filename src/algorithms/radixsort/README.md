# RadixSort

## Descripción

RadixSort es un algoritmo **no comparativo** que ordena procesando los dígitos de los valores de clave uno a uno, desde el menos significativo (LSD) hasta el más significativo. Usa **conteo estable** (Counting Sort) en cada pasada de dígitos.

La clave usada combina días desde epoch y precio de cierre (`days * 1e8 + close * 100`), permitiendo ordenar por fecha primero y por close como desempate, procesando todos los dígitos en base 10.

---

## Complejidad Big-O

| Caso       | Tiempo         | Espacio   |
|------------|----------------|-----------|
| Mejor      | O(n · d)       | O(n + k)  |
| Promedio   | O(n · d)       | O(n + k)  |
| Peor       | O(n · d)       | O(n + k)  |

> `d` = número de dígitos de la clave máxima.  
> `k` = base (10 en esta implementación).  
> Para claves de 12 dígitos: d=12, lo que significa 12 pasadas sobre los n elementos.

---

## Visualización paso a paso

### Dataset simplificado (claves de 3 dígitos)

```
Claves originales: [170, 045, 075, 090, 802, 024, 002, 066]
```

### Pasada 1 — Ordenar por dígito de unidades (exp=1)

```
Claves:  170  045  075  090  802  024  002  066

Dígito:   0    5    5    0    2    4    2    6

Cuentas por dígito:
  0: 2  (170, 090)
  2: 2  (802, 002)
  4: 1  (024)
  5: 2  (045, 075)
  6: 1  (066)

Prefijos acumulados:
  0→2, 1→2, 2→4, 3→4, 4→5, 5→7, 6→8

Distribución estable (de derecha a izquierda):
  066 → pos count[6]-1=7  → output[7]=066
  002 → pos count[2]-1=3  → output[3]=002
  024 → pos count[4]-1=4  → output[4]=024
  802 → pos count[2]-1=2  → output[2]=802
  090 → pos count[0]-1=1  → output[1]=090
  075 → pos count[5]-1=6  → output[6]=075
  045 → pos count[5]-1=5  → output[5]=045
  170 → pos count[0]-1=0  → output[0]=170

Después de pasada 1: [170, 090, 802, 002, 024, 045, 075, 066]
```

### Pasada 2 — Ordenar por dígito de decenas (exp=10)

```
Dígito:   7    9    0    0    2    4    7    6

Después de pasada 2: [802, 002, 024, 045, 066, 170, 075, 090]
```

### Pasada 3 — Ordenar por dígito de centenas (exp=100)

```
Dígito:   1    0    0    0    0    1    0    0

Después de pasada 3: [002, 024, 045, 066, 075, 090, 170, 802]  ✓
```

### Diagrama de pasadas LSD

```
Claves:  [170, 045, 075, 090, 802, 024, 002, 066]

           ↓ Pasada 1 (unidades)
        [170, 090, 802, 002, 024, 045, 075, 066]

           ↓ Pasada 2 (decenas)
        [802, 002, 024, 045, 066, 170, 075, 090]

           ↓ Pasada 3 (centenas)
        [002, 024, 045, 066, 075, 090, 170, 802]  ✓
```

### Construcción de la clave en este proyecto

```
_key(record):
  days = floor(date.getTime() / 86400000)
           └── ejemplo: 2021-01-04 → 18,630 días
  key = days * 1e8 + round(close * 100)
           └── ejemplo: 18630 * 100,000,000 + round(2450 * 100)
                      = 1,863,000,000,000 + 245,000
                      = 1,863,000,245,000

Número de dígitos: ~13 dígitos → 13 pasadas Radix
```

---

## Implementación en este proyecto

```
_sort(arr)
  ├── Calcular minKey (para normalizar a cero)
  ├── Construir keys[] = [key(arr[i]) - minKey for each i]
  ├── maxKey = max(keys)
  └── for exp = 1; floor(maxKey/exp) > 0; exp *= 10:
        _countingSort(arr, keys, n, exp)

Por cada pasada (dígito):
  1. Contar frecuencias por dígito en base 10
  2. Acumular prefijos (para posicionamiento estable)
  3. Distribuir de derecha a izquierda (estable)
  4. Copiar output → arr, outputKeys → keys
```

---

## Resultado medido

| Dataset          | n      | Tiempo    |
|------------------|--------|-----------|
| ECOPETROL        | 1,264  | ~2.01 ms  |
| Dataset completo | 63,893 | estimado  |

> Posición en carrera ECOPETROL: **3er lugar** de 12 algoritmos.
> Muy rápido y estable — el único algoritmo no comparativo que respeta el criterio de desempate completo (fecha + close).  
> A diferencia de PigeonholeSort, RadixSort **sí aplica** el desempate por `close`.
