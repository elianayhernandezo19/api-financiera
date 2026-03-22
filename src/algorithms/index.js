import { TimSort } from './TimSort.js'
import { CombSort } from './CombSort.js'
import { SelectionSort } from './SelectionSort.js'
import { TreeSort } from './TreeSort.js'
import { PigeonholeSort } from './PigeonholeSort.js'
import { BucketSort } from './BucketSort.js'
import { QuickSort } from './QuickSort.js'
import { HeapSort } from './HeapSort.js'
import { BitonicSort } from './BitonicSort.js'
import { GnomeSort } from './GnomeSort.js'
import { BinaryInsertionSort } from './BinaryInsertionSort.js'
import { RadixSort } from './RadixSort.js'

/**
 * Registro central de algoritmos.
 * Mapea un slug (URL-friendly) → instancia de Sorter.
 *
 * Para agregar un nuevo algoritmo basta con:
 *   1. Crear la clase en /src/algorithms/
 *   2. Importarla aquí y agregarla al Map.
 */
export const algorithmRegistry = new Map([
  ['timsort',             new TimSort()],
  ['combsort',            new CombSort()],
  ['selectionsort',       new SelectionSort()],
  ['treesort',            new TreeSort()],
  ['pigeonholesort',      new PigeonholeSort()],
  ['bucketsort',          new BucketSort()],
  ['quicksort',           new QuickSort()],
  ['heapsort',            new HeapSort()],
  ['bitonicsort',         new BitonicSort()],
  ['gnomesort',           new GnomeSort()],
  ['binaryinsertionsort', new BinaryInsertionSort()],
  ['radixsort',           new RadixSort()],
])

export { Sorter } from './Sorter.js'
