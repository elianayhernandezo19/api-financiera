import { TimSort } from './timsort/TimSort.js'
import { CombSort } from './combsort/CombSort.js'
import { SelectionSort } from './selectionsort/SelectionSort.js'
import { TreeSort } from './treesort/TreeSort.js'
import { PigeonholeSort } from './pigeonholesort/PigeonholeSort.js'
import { BucketSort } from './bucketsort/BucketSort.js'
import { QuickSort } from './quicksort/QuickSort.js'
import { HeapSort } from './heapsort/HeapSort.js'
import { BitonicSort } from './bitonicsort/BitonicSort.js'
import { GnomeSort } from './gnomesort/GnomeSort.js'
import { BinaryInsertionSort } from './binaryinsertionsort/BinaryInsertionSort.js'
import { RadixSort } from './radixsort/RadixSort.js'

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
