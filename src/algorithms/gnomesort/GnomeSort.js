import { Sorter } from '../Sorter.js'

export class GnomeSort extends Sorter {
  get complexity() {
    return { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' }
  }

  _sort(arr) {
    const n = arr.length
    let i = 0

    while (i < n) {
      if (i === 0 || this.compare(arr[i], arr[i - 1]) >= 0) {
        i++
      } else {
        this.swap(arr, i, i - 1)
        i--
      }
    }
  }
}
