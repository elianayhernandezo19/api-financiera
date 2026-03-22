import { Sorter } from '../Sorter.js'

/**
 * RadixSort adaptado para datos financieros.
 *
 * Convierte cada registro a una clave entera (días-desde-epoch * factor + close)
 * y aplica LSD Radix Sort sobre esas claves, arrastrando los registros asociados.
 */
export class RadixSort extends Sorter {
  get complexity() {
    return { best: 'O(n · d)', average: 'O(n · d)', worst: 'O(n · d)', space: 'O(n + k)' }
  }

  _key(record) {
    const d = new Date(record.date)
    const days = Math.floor(d.getTime() / 86400000)
    return days * 1e8 + Math.round((record.close ?? 0) * 100)
  }

  _sort(arr) {
    const n = arr.length
    if (n <= 1) return

    let minKey = this._key(arr[0])
    for (let i = 1; i < n; i++) {
      const k = this._key(arr[i])
      if (k < minKey) minKey = k
    }

    const keys = new Array(n)
    for (let i = 0; i < n; i++) {
      keys[i] = Math.floor(this._key(arr[i]) - minKey)
    }

    let maxKey = keys[0]
    for (let i = 1; i < n; i++) {
      if (keys[i] > maxKey) maxKey = keys[i]
    }

    const base = 10
    let exp = 1

    const output = new Array(n)
    const outputKeys = new Array(n)

    while (Math.floor(maxKey / exp) > 0) {
      const count = new Array(base).fill(0)

      for (let i = 0; i < n; i++) {
        const digit = Math.floor(keys[i] / exp) % base
        count[digit]++
      }

      for (let i = 1; i < base; i++) {
        count[i] += count[i - 1]
      }

      for (let i = n - 1; i >= 0; i--) {
        const digit = Math.floor(keys[i] / exp) % base
        const pos = count[digit] - 1
        output[pos] = arr[i]
        outputKeys[pos] = keys[i]
        count[digit]--
      }

      for (let i = 0; i < n; i++) {
        arr[i] = output[i]
        keys[i] = outputKeys[i]
      }

      exp *= base
    }
  }
}
