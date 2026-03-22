import { Sorter } from '../Sorter.js'

export class SelectionSort extends Sorter {
  get complexity() {
    return { best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' }
  }

  _sort(arr) {
    const n = arr.length

    for (let i = 0; i < n - 1; i++) {
      let minIdx = i

      for (let j = i + 1; j < n; j++) {
        if (this.compare(arr[j], arr[minIdx]) < 0) {
          minIdx = j
        }
      }

      if (minIdx !== i) {
        this.swap(arr, i, minIdx)
      }
    }
  }
}
