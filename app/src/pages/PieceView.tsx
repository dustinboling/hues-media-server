import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  exhibitFileType,
  isPainting,
  neighborsAround,
  parkOrder,
  type Exhibit,
} from '../data/catalog'
import { requireWing } from '../data/wings'
import { exhibitTransform, mediaUrl, responsiveImage } from '../lib/media'
import { copyText } from '../lib/clipboard'
import { useDocumentTitle } from '../lib/title'
import { PieceStage } from '../components/PieceStage'
import { WingMarker } from '../components/WingMarker'
import { Museum404 } from './Museum404'

function PieceActions({
  pageHref,
  fileHref,
  title,
}: {
  pageHref: string
  fileHref: string
  title: string
}) {
  const [copied, setCopied] = useState<'page' | 'media' | null>(null)
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator

  const copy = async (kind: 'page' | 'media') => {
    const ok = await copyText(kind === 'page' ? pageHref : fileHref)
    if (!ok) return
    setCopied(kind)
    window.setTimeout(() => setCopied(null), 2000)
  }

  return (
    <>
      <div className="actions">
        <a className="button button--secondary" href={fileHref}>
          View full size
        </a>
        <button type="button" className="button-quiet" onClick={() => void copy('page')}>
          {copied === 'page' ? 'Page link copied' : 'Copy page link'}
        </button>
        <button type="button" className="button-quiet" onClick={() => void copy('media')}>
          {copied === 'media' ? 'Media link copied' : 'Copy media link'}
        </button>
        {canShare && (
          <button
            type="button"
            className="button-quiet"
            onClick={() => {
              void navigator.share({ title, url: pageHref }).catch(() => {})
            }}
          >
            Share
          </button>
        )}
      </div>
      <p className="visually-hidden" aria-live="polite">
        {copied === 'page' ? 'Page link copied' : copied === 'media' ? 'Media link copied' : ''}
      </p>
    </>
  )
}

function MoreFromRail({ order, index, wingName }: { order: Exhibit[]; index: number; wingName: string }) {
  return (
    <section data-testid="more-from-rail" className="more-from" aria-label={`More from ${wingName}`}>
      <h2 className="t-h2">More from {wingName}</h2>
      <div className="more-from-grid">
        {neighborsAround(order, index).map((other) => {
          const { src } = responsiveImage(other.mediaKey, undefined, 320, exhibitTransform(isPainting(other)))
          return (
            <Link key={other.slug} to={`/park/${other.slug}`} className="more-from-card">
              <img src={src} alt="" loading="lazy" />
              <span className="t-body-sm">{other.title}</span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

// Nadia §4.1 + Mina §4.8: the single-piece view. Photographs hang whole-frame
// on the deep-2 stage with the gold keyline (FE-1's binding condition);
// paintings hang whole on the paper-0 mat stage with fit=pad. Title, captions,
// details, and actions stay below the stage on paper — never over the image.
export function PieceView() {
  const { slug = '' } = useParams()
  const order = parkOrder()
  const index = order.findIndex((e) => e.slug === slug)
  const exhibit = index === -1 ? undefined : order[index]
  useDocumentTitle(exhibit ? exhibit.title : "This room doesn't exist")
  const [failed, setFailed] = useState(false)

  if (!exhibit) return <Museum404 />

  const park = requireWing('park')
  const painting = isPainting(exhibit)
  const { src, srcSet } = responsiveImage(exhibit.mediaKey, exhibit.nativeWidth, 1920, exhibitTransform(painting))
  const fileHref = mediaUrl(exhibit.mediaKey)
  const pageHref = typeof window === 'undefined' ? `/park/${exhibit.slug}` : window.location.href
  const prev = order[index - 1]
  const next = order[index + 1]

  return (
    <div className="piece">
      <Link className="back-pill" to="/park">
        Back to The Park
      </Link>
      <div className="piece-grid">
        <PieceStage painting={painting} failed={failed} fileHref={fileHref}>
          <img
            src={src}
            srcSet={srcSet}
            sizes="(max-width: 1279px) 100vw, 66vw"
            alt={exhibit.altText ?? ''}
            width={exhibit.nativeWidth}
            height={exhibit.nativeHeight}
            onError={() => setFailed(true)}
          />
        </PieceStage>
        <div className="piece-rail">
          <p className="piece-eyebrow">
            <WingMarker wing={park} size={16} /> <span className="t-caps">{park.name}</span>
          </p>
          <h1 className="t-h1">{exhibit.title}</h1>
          {exhibit.captionShort && <p className="t-body">{exhibit.captionShort}</p>}
          {exhibit.captionLong && <p className="t-body-serif">{exhibit.captionLong}</p>}
          <dl className="details">
            {exhibit.group && (
              <div className="details-row">
                <dt className="t-label">Subject</dt>
                <dd className="t-body-sm">{exhibit.group}</dd>
              </div>
            )}
            {exhibit.whereUsed && (
              <div className="details-row">
                <dt className="t-label">Appears on</dt>
                <dd className="t-body-sm">{exhibit.whereUsed}</dd>
              </div>
            )}
            <div className="details-row">
              <dt className="t-label">File type</dt>
              <dd className="t-body-sm">{exhibitFileType(exhibit)}</dd>
            </div>
          </dl>
          <PieceActions pageHref={pageHref} fileHref={fileHref} title={exhibit.title} />
        </div>
      </div>
      <nav className="prev-next" aria-label="Previous and next pieces">
        {prev ? (
          <Link to={`/park/${prev.slug}`} data-testid="piece-prev" className="prev-next-button">
            Previous: {prev.title}
          </Link>
        ) : (
          <Link to="/park" data-testid="piece-prev" className="prev-next-button">
            Back to The Park
          </Link>
        )}
        {next ? (
          <Link to={`/park/${next.slug}`} data-testid="piece-next" className="prev-next-button">
            Next: {next.title}
          </Link>
        ) : (
          <Link to="/park" data-testid="piece-next" className="prev-next-button">
            Back to The Park
          </Link>
        )}
      </nav>
      <MoreFromRail order={order} index={index} wingName={park.name} />
      <Link className="back-pill" to="/park">
        Back to The Park
      </Link>
    </div>
  )
}
