import type { ComponentProps } from 'react'
import { buttonClass } from './buttonClass'
import type { ButtonSize, ButtonVariant } from './buttonClass'

type ButtonProps = Pick<ComponentProps<'button'>, 'children' | 'disabled' | 'onClick' | 'title' | 'aria-label'> & {
  variant?: ButtonVariant
  size?: ButtonSize
  type?: 'button' | 'submit'
  className?: string
}

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...props}>
      {children}
    </button>
  )
}
