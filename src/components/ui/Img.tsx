import { media } from '../../lib/media'

interface ShotProps {
  /** Path under public/media without width or extension, e.g. "quanta/overview". */
  src: string
  alt: string
  sizes: string
  className?: string
  eager?: boolean
}

/** A 16:10 product screenshot served as AVIF with a WebP fallback at 480w, 960w and 1440w. */
export function Shot({ src, alt, sizes, className = '', eager = false }: ShotProps) {
  const set = (ext: string) => [480, 960, 1440].map((w) => `${media(`${src}-${w}.${ext}`)} ${w}w`).join(', ')
  return (
    <picture>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <img
        src={media(`${src}-960.webp`)}
        srcSet={set('webp')}
        sizes={sizes}
        alt={alt}
        width={1440}
        height={900}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className={className}
      />
    </picture>
  )
}
