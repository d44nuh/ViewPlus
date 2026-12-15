// Classes of the Stitch buttons, shared by <Button> and <ButtonLink>
export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  secondary: 'border border-outline bg-surface-container text-on-surface hover:bg-surface-container-high',
  ghost: 'text-on-surface-muted hover:bg-surface-container hover:text-on-surface',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3',
  md: 'h-11 px-5',
  lg: 'h-12 px-6',
}

export function buttonClass(variant: ButtonVariant, size: ButtonSize, className = '') {
  return `inline-flex items-center justify-center gap-2 rounded-sm text-label-lg transition-colors duration-[120ms] disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`
}
