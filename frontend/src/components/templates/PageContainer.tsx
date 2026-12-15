import type { ReactNode } from 'react'

// Width and spacing of a normal page
export function PageContainer({ narrow = false, children }: { narrow?: boolean; children: ReactNode }) {
  return (
    <div
      className={`mx-auto flex w-full flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 ${narrow ? 'max-w-3xl' : 'max-w-7xl'}`}
    >
      {children}
    </div>
  )
}
