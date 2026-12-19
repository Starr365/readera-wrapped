import { useRef, type ReactNode } from 'react'
import { Button } from './Button'

interface Props {
  accept: string
  multiple?: boolean
  variant?: 'primary' | 'quiet'
  disabled?: boolean
  full?: boolean
  onFiles: (files: File[]) => void
  children: ReactNode
}
/** A button that opens the system file picker. */
export function FilePicker({ accept, multiple, variant = 'primary', disabled, full, onFiles, children }: Props) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <>
      <input ref={ref} type="file" hidden accept={accept} multiple={multiple}
        onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ''; if (f.length) onFiles(f) }} />
      <Button variant={variant} disabled={disabled} full={full} onClick={() => ref.current?.click()}>{children}</Button>
    </>
  )
}
