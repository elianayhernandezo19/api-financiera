import { Sorter } from '../Sorter.js'

export class TreeSort extends Sorter {
  get complexity() {
    return { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(n)' }
  }

  _sort(arr) {
    if (arr.length === 0) return

    let root = null

    for (let i = 0; i < arr.length; i++) {
      root = this._insert(root, arr[i])
    }

    let index = 0
    this._inOrder(root, arr, { index })
  }

  _createNode(data) {
    return { data, left: null, right: null }
  }

  _insert(node, data) {
    if (node === null) {
      return this._createNode(data)
    }

    if (this.compare(data, node.data) <= 0) {
      node.left = this._insert(node.left, data)
    } else {
      node.right = this._insert(node.right, data)
    }

    return node
  }

  _inOrder(node, arr, ref) {
    if (node === null) return

    this._inOrder(node.left, arr, ref)
    arr[ref.index] = node.data
    ref.index++
    this._inOrder(node.right, arr, ref)
  }
}
