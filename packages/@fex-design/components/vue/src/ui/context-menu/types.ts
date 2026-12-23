import type { StyleValue } from 'vue'
import type { MenuClassNames, MenuStyles } from '@fex-design/vue/ui/menu'

export type ContextMenuClassNames = MenuClassNames & { content?: string }
export type ContextMenuStyles = MenuStyles & { content?: StyleValue }
