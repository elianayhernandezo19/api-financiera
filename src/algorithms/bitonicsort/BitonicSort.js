import { Sorter } from '../Sorter.js'

/**
 * BitonicSort — Requiere que el tamaño sea potencia de 2.
 * Se rellena con sentinelas y luego se recorta al tamaño original.
 */
export class BitonicSort extends Sorter {
  get complexity() {
    return { best: 'O(n log² n)', average: 'O(n log² n)', worst: 'O(n log² n)', space: 'O(1)' }
  }

  _sort(arr) {
    const originalLen = arr.length
    if (originalLen <= 1) return

    const nextPow2 = this._nextPowerOf2(originalLen)

    const sentinel = {
      date: '9999-12-31',
      close: Number.MAX_SAFE_INTEGER,
      open: 0,
      high: 0,
      low: 0,
      volume: 0,
      symbol: '__SENTINEL__',
    }

    while (arr.length < nextPow2) {
      arr.push({ ...sentinel })
    }

    this._bitonicSort(arr, 0, arr.length, true)

    arr.length = originalLen
  }

  _nextPowerOf2(n) {
    let p = 1
    while (p < n) {
      p *= 2
    }
    return p
  }

  _bitonicSort(arr, low, count, ascending) {
    if (count <= 1) return

    const half = Math.floor(count / 2)
    this._bitonicSort(arr, low, half, true)
    this._bitonicSort(arr, low + half, half, false)
    this._bitonicMerge(arr, low, count, ascending)
  }

  _bitonicMerge(arr, low, count, ascending) {
    if (count <= 1) return

    const half = Math.floor(count / 2)

    for (let i = low; i < low + half; i++) {
      const cmp = this.compare(arr[i], arr[i + half])
      if ((ascending && cmp > 0) || (!ascending && cmp < 0)) {
        this.swap(arr, i, i + half)
      }
    }

    this._bitonicMerge(arr, low, half, ascending)
    this._bitonicMerge(arr, low + half, half, ascending)
  }
}
