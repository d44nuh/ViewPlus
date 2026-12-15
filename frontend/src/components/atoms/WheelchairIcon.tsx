// Heroicons has no wheelchair icon, so this small one is drawn here (same 24 x 24 outline style)
export function WheelchairIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      aria-hidden="true"
      className={className}
    >
      <circle cx="11" cy="4" r="1.8" />
      <path d="M11 7v6h5l2.5 5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 10.2a5.5 5.5 0 1 0 7.6 6.8" strokeLinecap="round" />
    </svg>
  )
}
