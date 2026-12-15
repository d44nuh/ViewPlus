import { Link } from 'react-router-dom'

const SIZES = { sm: 'text-body-md', md: 'text-headline-md', lg: 'text-headline-lg' }

// "View" + the red "Plus" tag, as in the Stitch design
export function Brand({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-1 font-headline font-semibold tracking-tight ${SIZES[size]}`}>
      <span>View</span>
      <span className="rounded-sm bg-primary px-1.5 py-0.5 text-on-primary">Plus</span>
    </Link>
  )
}
