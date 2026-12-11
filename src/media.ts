// R2 media responses for media.hues.flowers. Behaviour here is an INVARIANT:
// R2 key mapping, byte ranges, immutable caching, CORS, and the
// /cdn-cgi/image/ fallback must keep responding exactly as they always have.

export const IMMUTABLE = 'public, max-age=31536000, immutable'

// Known media prefixes (Nadia R-3). A multi-segment path under any of these
// that misses R-1 is a missing file, never the SPA.
export const MEDIA_PREFIXES = ['hues/', 'music/', 'seeds/', '_app/', 'cdn-cgi/']

export function parseRange(
  header: string | null,
  size: number,
): { offset: number; length: number } | undefined {
  if (!header) return undefined
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim())
  if (!m) return undefined
  let start = m[1] === '' ? undefined : parseInt(m[1], 10)
  let end = m[2] === '' ? undefined : parseInt(m[2], 10)
  if (start === undefined && end !== undefined) {
    start = Math.max(0, size - end)
    end = size - 1
  }
  if (start === undefined || end === undefined || start > end || start >= size) return undefined
  return { offset: start, length: Math.min(end, size - 1) - start + 1 }
}

// R-2: any path whose last segment contains a file extension is a file.
// R-3: any multi-segment path under a known media prefix is a file.
// Either way a miss is a true plain-text media 404 — a browser asking for
// bytes must never receive HTML.
// R-3/R-4/R-5 reconciliation: /music/:slug (two segments, extensionless,
// non-reserved second segment) is the app's track view (R-4), not the media
// namespace — the media tree under music/ is music/tracks/… . The reserved
// word `tracks` (R-5) stays media: /music/tracks is a 404 when it misses R-1.
export function isMediaShaped(normalizedPath: string): boolean {
  const segments = normalizedPath.split('/')
  const last = segments[segments.length - 1]
  if (last.includes('.')) return true
  if (segments.length > 1 && MEDIA_PREFIXES.some((prefix) => normalizedPath.startsWith(prefix))) {
    if (segments.length === 2 && segments[0] === 'music' && segments[1] !== 'tracks') return false
    return true
  }
  return false
}

/** Strip a /cdn-cgi/image/<options>/ prefix so the original object key remains. */
export function unwrapCdnCgiImageKey(key: string): string {
  if (!key.startsWith('cdn-cgi/image/')) return key
  const rest = key.slice('cdn-cgi/image/'.length)
  const slash = rest.indexOf('/')
  return slash > 0 ? rest.slice(slash + 1) : key
}

export async function serveMediaObject(
  request: Request,
  env: { MEDIA: R2Bucket },
  key: string,
): Promise<Response | null> {
  const head = await env.MEDIA.head(key)
  if (!head) return null

  const headers = new Headers()
  head.writeHttpMetadata(headers)
  headers.set('Access-Control-Allow-Origin', '*')
  headers.set('Cache-Control', IMMUTABLE)
  headers.set('Accept-Ranges', 'bytes')
  headers.set('ETag', head.httpEtag)
  if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/octet-stream')

  if (request.method === 'HEAD') {
    headers.set('Content-Length', String(head.size))
    return new Response(null, { headers })
  }

  const range = parseRange(request.headers.get('Range'), head.size)
  const object = await env.MEDIA.get(key, range ? { range } : undefined)
  if (!object) return new Response('Not found', { status: 404 })

  if (range) {
    headers.set('Content-Range', `bytes ${range.offset}-${range.offset + range.length - 1}/${head.size}`)
    headers.set('Content-Length', String(range.length))
    return new Response(object.body, { status: 206, headers })
  }

  headers.set('Content-Length', String(head.size))
  return new Response(object.body, { headers })
}
