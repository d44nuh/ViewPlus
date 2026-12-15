type PosterProps = {
  title: string
  url: string | null
  // Size of the initial when there is no image (small thumbnails use a smaller one)
  initialSize?: string
}

// Movie poster (2:3); without an image it shows the initial over a dark red gradient
export function Poster({ title, url, initialSize = 'text-[5rem]' }: PosterProps) {
  if (url) {
    return <img className="aspect-[2/3] w-full object-cover" src={url} alt={`Poster of ${title}`} loading="lazy" />
  }
  return (
    <div
      aria-hidden="true"
      className={`flex aspect-[2/3] w-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#4a090d,#1a1a22_70%)] font-headline font-bold text-on-primary-container/70 ${initialSize}`}
    >
      {title.charAt(0)}
    </div>
  )
}
