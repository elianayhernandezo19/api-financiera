import { Sorter } from '../Sorter.js'

export class HeapSort extends Sorter {
  get complexity() {
    return { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)' }
  }

  _sort(arr) {
    const n = arr.length

    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      this._heapify(arr, n, i)
    }

    for (let i = n - 1; i > 0; i--) {
      this.swap(arr, 0, i)
      this._heapify(arr, i, 0)
    }
  }

  _heapify(arr, n, i) {
    let largest = i
    const left = 2 * i + 1
    const right = 2 * i + 2

    if (left < n && this.compare(arr[left], arr[largest]) > 0) {
      largest = left
    }

    if (right < n && this.compare(arr[right], arr[largest]) > 0) {
      largest = right
    }

    if (largest !== i) {
      this.swap(arr, i, largest)
      this._heapify(arr, n, largest)
    }
  }
}
