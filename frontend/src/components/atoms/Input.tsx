import type { ComponentProps } from 'react'

const INPUT =
  'h-11 w-full rounded-sm border border-outline bg-surface-container px-3.5 text-body-lg text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none'

// Text field with the Stitch style
export function Input({ className = '', ...props }: ComponentProps<'input'>) {
  return <input className={`${INPUT} ${className}`} {...props} />
}

export function Select({ className = '', ...props }: ComponentProps<'select'>) {
  return <select className={`${INPUT} ${className}`} {...props} />
}

export function TextArea({ className = '', ...props }: ComponentProps<'textarea'>) {
  return <textarea className={`${INPUT} h-auto py-2.5 ${className}`} {...props} />
}
