export type EditorValue = string | number

export interface EditorProps {
  value: EditorValue
  commit: (next: EditorValue) => void
  cancel: () => void
}
