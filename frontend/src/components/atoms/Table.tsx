import type { ReactNode } from 'react'

// Cells of the admin tables: soft header row and hairline rows (Stitch design)
export function Th({ right = false, children }: { right?: boolean; children?: ReactNode }) {
  return (
    <th
      className={`whitespace-nowrap bg-surface-container px-4 py-3 text-label-md text-on-surface-muted ${right ? 'text-right' : 'text-left'}`}
    >
      {children}
    </th>
  )
}

export function Td({ className = '', children }: { className?: string; children?: ReactNode }) {
  return (
    <td className={`border-t border-outline-variant px-4 py-3.5 align-middle text-body-md ${className}`}>{children}</td>
  )
}
