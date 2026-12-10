import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { parkGroupId, parkGroups, parkOrder } from '../data/catalog'
import { nextWing, requireWing } from '../data/wings'
import { useDocumentTitle } from '../lib/title'
import { restoreReturnState } from '../lib/restore'
import { ExhibitCard } from '../components/ExhibitCard'
import { WingMarker } from '../components/WingMarker'

// Nadia §3.2 + Mina §4.2: The Park wing gallery — wing head with live count,
// group jumps, grouped grid, end matter with the next-wing exit. Seven
// exhibits need no Show more; the Park ships no other controls (Nadia §3.2).
export function ParkLanding() {
  useDocumentTitle('The Park')
  useEffect(() => {
    restoreReturnState('/park')
  }, [])
  const park = requireWing('park')
  const following = nextWing('park')
  const groups = parkGroups()
  const order = parkOrder()
  return (
    <div className="wing">
      <div className="wing-head">
        <p className="wing-eyebrow">
          <WingMarker wing={park} size={24} />{' '}
          <span className="t-caps t-num" data-testid="wing-count" aria-live="polite">
            {order.length} pieces
          </span>
        </p>
        <h1 className="t-h1">{park.name}</h1>
        <p className="t-lede">{park.intro}</p>
        <ul className="group-jumps">
          {groups.map((group) => (
            <li key={group.name}>
              <a className="jump-chip" href={`#${parkGroupId(group.name)}`}>
                {group.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
      {groups.map((group) => {
        const id = parkGroupId(group.name)
        return (
          <section key={group.name} id={id} aria-labelledby={`${id}-heading`}>
            <h2 className="t-h2 group-heading" id={`${id}-heading`}>
              {group.name}
            </h2>
            <div className="results-grid">
              {group.exhibits.map((exhibit) => (
                <ExhibitCard key={exhibit.slug} exhibit={exhibit} />
              ))}
            </div>
          </section>
        )
      })}
      <p className="end-line t-caption t-num">That's the whole wing — {order.length} pieces.</p>
      <hr className="gold-rule" />
      <Link className="next-wing" to={following.route}>
        <WingMarker wing={following} size={16} /> Next room: {following.name}
      </Link>
    </div>
  )
}
