interface ChipsProps<T extends string> {
  options: readonly T[]
  value: T
  onChange: (v: T) => void
  label?: (v: T) => string
}
export function Chips<T extends string>({ options, value, onChange, label }: ChipsProps<T>) {
  return (
    <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-3" role="tablist">
      {options.map((o) => (
        <button
          key={o} role="tab" aria-selected={o === value} onClick={() => onChange(o)}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${o === value ? 'bg-ink text-canvas' : 'bg-surface-2 text-ink'}`}
        >
          {label ? label(o) : o}
        </button>
      ))}
    </div>
  )
}
