import { Sorter } from '../Sorter.js'

export class QuickSort extends Sorter {
  get complexity() {
    return { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)' }
  }

  _sort(arr) {
    this._quickSort(arr, 0, arr.length - 1)
  }

  _quickSort(arr, low, high) {
    if (low < high) {
      const pi = this._partition(arr, low, high)
      this._quickSort(arr, low, pi - 1)
      this._quickSort(arr, pi + 1, high)
    }
  }

  _partition(arr, low, high) {
    const pivot = arr[high]
    let i = low - 1

    for (let j = low; j < high; j++) {
      if (this.compare(arr[j], pivot) <= 0) {
        i++
        this.swap(arr, i, j)
      }
    }

    this.swap(arr, i + 1, high)
    return i + 1
  }
}
