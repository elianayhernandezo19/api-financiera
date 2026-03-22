import { Sorter } from '../Sorter.js'

export class BinaryInsertionSort extends Sorter {
  get complexity() {
    return { best: 'O(n log n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' }
  }

  _sort(arr) {
    const n = arr.length

    for (let i = 1; i < n; i++) {
      const key = arr[i]
      const insertPos = this._binarySearch(arr, key, 0, i - 1)

      for (let j = i - 1; j >= insertPos; j--) {
        arr[j + 1] = arr[j]
      }

      arr[insertPos] = key
    }
  }

  _binarySearch(arr, key, low, high) {
    while (low <= high) {
      const mid = Math.floor((low + high) / 2)

      if (this.compare(key, arr[mid]) < 0) {
        high = mid - 1
      } else {
        low = mid + 1
      }
    }

    return low
  }
}
