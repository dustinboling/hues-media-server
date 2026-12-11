// media.hues.flowers — serves the hues-media R2 bucket (images under
// hues/<...>, audio under music/tracks/<file>) and hosts The Media Museum,
// the team's media-library SPA, on the museum's app routes.
//
// Routing contract: Nadia §2.3 (R-1…R-9), evaluated top-down. Order matters:
// a real media key always wins (R-1); only paths that miss every media rule
// reach the SPA shell (R-4/R-6/R-9). Media behaviour — R2 key mapping, byte
// ranges, immutable caching, CORS, the /cdn-cgi/image/ fallback — is an
// INVARIANT: this file must not change how any existing media URL responds.
import { SHELL_HTML } from './shell'
import { isMediaShaped, serveMediaObject, unwrapCdnCgiImageKey } from './media'

interface Env {
  MEDIA: R2Bucket
}

// The SPA shell is a build artefact, not content-addressed: short cache,
// never the immutable media cache (Nadia R-4).
const SHELL_CACHE = 'public, max-age=300'

// R-4/R-6/R-9: the museum shell at 200 with a short cache. Museum HTML — and
// only museum HTML — carries X-Robots-Tag: noindex (media responses never do).
// Which view renders (wing, piece, or the museum 404) is the app's decision;
// the Worker cannot know whether a client-rendered slug exists.
function shellResponse(request: Request): Response {
  const headers = new Headers()
  headers.set('Content-Type', 'text/html; charset=utf-8')
  headers.set('Cache-Control', SHELL_CACHE)
  headers.set('X-Robots-Tag', 'noindex')
  headers.set('Content-Length', String(new TextEncoder().encode(SHELL_HTML).length))
  if (request.method === 'HEAD') return new Response(null, { status: 200, headers })
  return new Response(SHELL_HTML, { status: 200, headers })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // R-8: the SPA fallback applies to GET only; the existing 405 for other
    // methods stands.
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405 })
    }
    const url = new URL(request.url)
    // Zone Image Transformations normally handle /cdn-cgi/image/ at the
    // edge; if a transform path ever reaches this worker, fall back to the
    // original object so the image still renders.
    const key = unwrapCdnCgiImageKey(decodeURIComponent(url.pathname.replace(/^\/+/, '')))

    // R-1: media wins first, always. No app route pattern is consulted
    // before this check, and a hit responds exactly as it always has.
    if (key) {
      const media = await serveMediaObject(request, env, key)
      if (media) return media
    }

    // R-1 missed. `/` is the museum entrance; anything media-shaped is a
    // true 404; everything else is an app route (R-4), the reserved /seeds
    // (R-6), or an unknown app-shaped path (R-9) — all serve the shell.
    const normalized = decodeURIComponent(url.pathname)
      .replace(/^\/+/, '')
      .replace(/\/+$/, '')
    if (normalized === '') return shellResponse(request)
    if (isMediaShaped(normalized)) return new Response('Not found', { status: 404 })
    return shellResponse(request)
  },
}
