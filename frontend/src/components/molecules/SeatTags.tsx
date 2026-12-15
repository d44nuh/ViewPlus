// Seat labels as small tags (A5 B6 …)
export function SeatTags({ seats }: { seats: string[] }) {
  return (
    <div className="flex flex-wrap justify-end gap-2">
      {seats.map((seat) => (
        <span
          key={seat}
          className="rounded-sm border border-outline bg-surface-container px-2.5 py-1 font-mono text-label-md"
        >
          {seat}
        </span>
      ))}
    </div>
  )
}
