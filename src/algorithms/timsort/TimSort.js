import { Sorter } from '../Sorter.js'

export class TimSort extends Sorter {
  get complexity() {
    return { best: 'O(n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' }
  }

  _sort(arr) {
    const n = arr.length
    const RUN = 32

    for (let i = 0; i < n; i += RUN) {
      this._insertionSort(arr, i, Math.min(i + RUN - 1, n - 1))
    }

    for (let size = RUN; size < n; size *= 2) {
      for (let left = 0; left < n; left += 2 * size) {
        const mid = Math.min(left + size - 1, n - 1)
        const right = Math.min(left + 2 * size - 1, n - 1)
        if (mid < right) {
          this._merge(arr, left, mid, right)
        }
      }
    }
  }

  _insertionSort(arr, left, right) {
    for (let i = left + 1; i <= right; i++) {
      const key = arr[i]
      let j = i - 1
      while (j >= left && this.compare(key, arr[j]) < 0) {
        arr[j + 1] = arr[j]
        j--
      }
      arr[j + 1] = key
    }
  }

  _merge(arr, left, mid, right) {
    const leftArr = arr.slice(left, mid + 1)
    const rightArr = arr.slice(mid + 1, right + 1)

    let i = 0
    let j = 0
    let k = left

    while (i < leftArr.length && j < rightArr.length) {
      if (this.compare(leftArr[i], rightArr[j]) <= 0) {
        arr[k] = leftArr[i]
        i++
      } else {
        arr[k] = rightArr[j]
        j++
      }
      k++
    }

    while (i < leftArr.length) {
      arr[k] = leftArr[i]
      i++
      k++
    }

    while (j < rightArr.length) {
      arr[k] = rightArr[j]
      j++
      k++
    }
  }
}
