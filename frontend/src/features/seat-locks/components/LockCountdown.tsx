import { ClockIcon } from '@heroicons/react/24/outline'

// 600 -> "10:00", 75 -> "1:15"
function formatSeconds(total: number): string {
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

// US-04: time left on the 10 minute hold; amber during the last 2 minutes (Stitch design)
export function LockCountdown({ seconds }: { seconds: number }) {
  const low = seconds <= 120
  return (
    <div
      className={`flex items-center gap-3 rounded-md border px-4 py-3 ${
        low
          ? 'border-warning/60 bg-warning-container text-on-warning-container'
          : 'border-outline-variant bg-surface-container'
      }`}
    >
      <ClockIcon className={`h-5 w-5 ${low ? 'text-warning' : 'text-secondary'}`} />
      <span className="text-body-md">Your seats are held for</span>
      <span role="timer" className={`font-mono text-mono-lg tabular-nums ${low ? 'text-warning' : 'text-secondary'}`}>
        {formatSeconds(seconds)}
      </span>
    </div>
  )
}