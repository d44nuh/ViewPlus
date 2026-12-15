export function Spinner({ label }: { label: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-8 text-body-md text-on-surface-muted">
      <span
        aria-hidden="true"
        className="h-6 w-6 rounded-full border-2 border-outline-variant border-t-primary motion-safe:animate-spin"
      />
      {label}
    </div>
  )
}
