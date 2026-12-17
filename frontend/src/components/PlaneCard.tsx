import { cardImage } from '../planechase/cards'

// Images are 672×936 with the card lying on its side (text reading bottom to top):
// turned a quarter clockwise, they fill a landscape box of the same proportions.
const RATIO = 672 / 936

/** A planar card shown landscape, as it lies on the table. Fills its parent's width. */
export function PlaneCard({ id, alt, className = '' }: { id: string; alt: string; className?: string }) {
  return (
    <div className={`relative w-full overflow-hidden rounded-[3.5%/5%] ${className}`} style={{ aspectRatio: `${1 / RATIO}` }}>
      <img
        src={cardImage(id)}
        alt={alt}
        className="absolute top-1/2 left-1/2 max-w-none"
        style={{ width: `${RATIO * 100}%`, height: `${100 / RATIO}%`, transform: 'translate(-50%, -50%) rotate(90deg)' }}
      />
    </div>
  )
}
