import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import { Button } from '../atoms/Button'

interface SidePanelProps {
  title: string
  onClose: () => void
  children: ReactNode
}

// Panel that opens from the right with the admin forms; Escape or the dark background closes it
export function SidePanel({ title, onClose, children }: SidePanelProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <button type="button" aria-label="Close panel" className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative flex h-full w-full max-w-md flex-col border-l border-outline-variant bg-surface shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-outline-variant px-6 py-4">
          <h2 className="font-headline text-headline-sm">{title}</h2>
          <Button variant="ghost" size="sm" aria-label="Close" onClick={onClose}>
            <XMarkIcon className="h-5 w-5" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  )
}
