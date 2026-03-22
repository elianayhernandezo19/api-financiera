import { Sorter } from '../Sorter.js'

export class CombSort extends Sorter {
  get complexity() {
    return { best: 'O(n log n)', average: 'O(n² / 2^p)', worst: 'O(n²)', space: 'O(1)' }
  }

  _sort(arr) {
    const n = arr.length
    let gap = n
    const shrink = 1.3
    let sorted = false

    while (!sorted) {
      gap = Math.floor(gap / shrink)
      if (gap <= 1) {
        gap = 1
        sorted = true
      }

      for (let i = 0; i + gap < n; i++) {
        if (this.compare(arr[i], arr[i + gap]) > 0) {
          this.swap(arr, i, i + gap)
          sorted = false
        }
      }
    }
  }
}
