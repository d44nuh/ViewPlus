import type { ReactNode } from 'react'

// Horizontal slides with scroll snap (swipe on phones, scroll or keyboard on desktop)
export function Carousel({ label, children }: { label: string; children: ReactNode[] }) {
  if (children.length === 0) return null

  return (
    <section
      aria-label={label}
      tabIndex={children.length > 1 ? 0 : undefined}
      className="flex snap-x snap-mandatory overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary"
    >
      {children.map((child, index) => (
        <div key={index} className="w-full shrink-0 snap-start snap-always">
          {child}
        </div>
      ))}
    </section>
  )
}
