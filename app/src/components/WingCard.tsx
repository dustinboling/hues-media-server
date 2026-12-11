import { Link } from 'react-router-dom'
import { exhibitsInWing } from '../data/catalog'
import { type Wing } from '../data/wings'
import { entryTransform, responsiveImage } from '../lib/media'
import { WingMarker } from './WingMarker'

// Entrance directory cell: lead image, live/hung status, name, scent.
export function WingCard({ wing }: { wing: Wing }) {
  const parkCount = exhibitsInWing('park').length
  const { src, srcSet } = responsiveImage(wing.entry.mediaKey, undefined, 1024, entryTransform(wing.entry.kind))
  return (
    <Link to={wing.route} className={`wing-card wing-card--${wing.slug}`} data-testid={`wing-card-${wing.slug}`}>
      <span className="wing-card-media">
        <img
          src={src}
          srcSet={srcSet}
          sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 25vw"
          alt={wing.entry.alt}
          loading={wing.slug === 'dahlias' ? 'eager' : 'lazy'}
          style={{ objectPosition: wing.entry.cropFocus ?? '50% 50%' }}
        />
      </span>
      <span className="wing-card-eyebrow">
        <WingMarker wing={wing} size={24} />
        <span className="t-caps">{wing.slug === 'park' ? `${parkCount} pieces` : 'Being hung'}</span>
      </span>
      <span className="wing-card-title t-title">{wing.name}</span>
      <span className="wing-card-scent t-body-sm">{wing.scent}</span>
    </Link>
  )
}
