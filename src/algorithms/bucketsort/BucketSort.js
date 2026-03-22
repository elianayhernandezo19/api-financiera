import { Sorter } from '../Sorter.js'

/**
 * BucketSort adaptado para datos financieros.
 *
 * Distribuye registros en buckets según su fecha y usa insertion sort
 * dentro de cada bucket para ordenar por close (desempate).
 */
export class BucketSort extends Sorter {
  get complexity() {
    return { best: 'O(n + k)', average: 'O(n + n²/k)', worst: 'O(n²)', space: 'O(n + k)' }
  }

  _key(record) {
    const d = new Date(record.date)
    const days = Math.floor(d.getTime() / 86400000)
    return days * 1e8 + (record.close ?? 0)
  }

  _sort(arr) {
    const n = arr.length
    if (n <= 1) return

    let min = this._key(arr[0])
    let max = this._key(arr[0])

    for (let i = 1; i < n; i++) {
      const k = this._key(arr[i])
      if (k < min) min = k
      if (k > max) max = k
    }

    const bucketCount = Math.max(Math.floor(Math.sqrt(n)), 1)
    const range = max - min + 1
    const buckets = new Array(bucketCount)

    for (let i = 0; i < bucketCount; i++) {
      buckets[i] = []
    }

    for (let i = 0; i < n; i++) {
      const normalized = (this._key(arr[i]) - min) / range
      const idx = Math.min(Math.floor(normalized * bucketCount), bucketCount - 1)
      buckets[idx].push(arr[i])
    }

    for (let i = 0; i < bucketCount; i++) {
      this._insertionSort(buckets[i])
    }

    let pos = 0
    for (let i = 0; i < bucketCount; i++) {
      for (let j = 0; j < buckets[i].length; j++) {
        arr[pos] = buckets[i][j]
        pos++
      }
    }
  }

  _insertionSort(bucket) {
    for (let i = 1; i < bucket.length; i++) {
      const key = bucket[i]
      let j = i - 1
      while (j >= 0 && this.compare(key, bucket[j]) < 0) {
        bucket[j + 1] = bucket[j]
        j--
      }
      bucket[j + 1] = key
    }
  }
}
