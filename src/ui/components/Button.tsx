import type { ButtonHTMLAttributes } from 'react'

const VARIANTS = {
  primary: 'bg-accent text-accent-ink',
  quiet: 'bg-surface-2 text-ink',
  danger: 'bg-surface-2 text-danger',
}
interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS
  small?: boolean
  full?: boolean
}
export function Button({ variant = 'primary', small, full, className = '', ...rest }: Props) {
  return (
    <button
      {...rest}
      className={`rounded-xl font-bold transition-transform active:scale-[0.97] disabled:opacity-50 ${small ? 'px-3.5 py-2 text-sm' : 'px-5 py-3 text-[15px]'} ${full ? 'w-full' : ''} ${VARIANTS[variant]} ${className}`}
    />
  )
}
