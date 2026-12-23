import { cn } from '@fex-design/utils'
import type { TableClassNames, TableSemanticPart } from './table-types'

export function partClass(
  part: TableSemanticPart,
  base: string | undefined,
  classNames?: TableClassNames,
) {
  return cn(base, classNames?.[part])
}
