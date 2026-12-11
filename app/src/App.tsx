import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Shell } from './components/Shell'
import { Entrance } from './pages/Entrance'
import { ParkLanding } from './pages/ParkLanding'
import { PieceView } from './pages/PieceView'
import { WingLanding } from './pages/WingLanding'
import { Museum404 } from './pages/Museum404'
import { LANDING_WINGS } from './data/wings'
import { hasPendingReturnState } from './lib/restore'

// Every navigation starts at the top — except a return to /park with saved
// gallery state, which ParkLanding restores exactly (Nadia §4.5).
function ScrollManager() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (pathname === '/park' && hasPendingReturnState('/park')) return
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export function MuseumRoutes() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Entrance />} />
          <Route path="park" element={<ParkLanding />} />
          <Route path="park/:slug" element={<PieceView />} />
          {LANDING_WINGS.map((wing) => (
            <Route key={wing.slug} path={wing.slug} element={<WingLanding wing={wing} />} />
          ))}
          <Route path="*" element={<Museum404 />} />
        </Route>
      </Routes>
    </>
  )
}
