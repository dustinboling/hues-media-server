import { useEffect } from 'react'
import { WINGS } from '../data/wings'
import { MUSEUM_NAME, useDocumentTitle } from '../lib/title'
import { HuesExitLink } from '../components/HuesExitLink'
import { WingCard } from '../components/WingCard'

const ENTERED_KEY = 'museum:entered'

// Mina §6: the entrance settles once, on first load only — never on return
// navigation. Missing storage simply replays the settle animation.
function useEntranceSettle(): void {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(ENTERED_KEY)) {
        document.getElementById('root')?.classList.add('is-return')
      } else {
        sessionStorage.setItem(ENTERED_KEY, '1')
      }
    } catch {
      // No storage: the settle animation simply replays. Harmless.
    }
  }, [])
}

// Nadia §3.1 / Mina §4.1 / Wren §1: the entrance. Title block, wing directory,
// About strip. Search, highlights, and the scale line arrive with the full
// catalog in later slices — they are omitted, not faked.
export function Entrance() {
  useDocumentTitle(MUSEUM_NAME)
  useEntranceSettle()
  return (
    <div className="entrance">
      <div className="title-block">
        <p className="eyebrow t-caps">HUES FLORAL PARK</p>
        <h1 className="t-display t-display--xl">The Media Museum</h1>
        <p className="t-lede">
          Every photograph, painting and song the Hues websites run on — the actual files, hung in five rooms so we
          can find them, look at them properly, and use them again.
        </p>
      </div>
      <h2 className="t-h2">The five rooms</h2>
      <div className="wing-grid">
        {WINGS.map((wing) => (
          <WingCard key={wing.slug} wing={wing} />
        ))}
      </div>
      <section className="about-card" data-testid="about-strip" aria-label="About this museum">
        <p className="t-lede">
          This is Hues Floral Park's media library: the same photographs, paintings and recordings the websites use,
          kept at the address they already live at. It is hung for the people who make Hues — find a file, see it at
          full size, copy its link, use it again. Nothing here is a stand-in: every piece is the real file the
          websites run on, shown at a size for looking — the file itself is one tap away.
        </p>
        <HuesExitLink className="button button--secondary" />
      </section>
    </div>
  )
}
