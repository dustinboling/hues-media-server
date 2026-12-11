import records from './catalog.json'

// One record per exhibit (Nadia §4.3). Slice 1 ships the Park pilot only;
// later slices extend this file from the full catalog.
export interface Exhibit {
  slug: string
  title: string
  wing: string
  mediaKey: string
  mediaType: string
  format?: string
  nativeWidth?: number
  nativeHeight?: number
  altText?: string
  captionShort?: string
  captionLong?: string
  keywords?: string[]
  group?: string
  cropFocus?: string
  featured?: boolean
  highlightOrder?: number
  whereUsed?: string
  exhibitStatus: string
  provenance?: string
}

export const EXHIBITS: Exhibit[] = (records as Exhibit[]).filter((e) => e.exhibitStatus === 'in')

export function exhibitsInWing(wing: string): Exhibit[] {
  return EXHIBITS.filter((e) => e.wing === wing)
}

// Park subject groups in the design's listing order (Nadia §3.2, Wren §2).
// Only groups with exhibits in the catalog render — Seasons stays listed here
// so it appears by data alone when the catalog gains a Seasons piece.
export const PARK_GROUP_ORDER = ['Beds & Blooms', 'The Grounds', 'Seasons', 'People']

export interface ExhibitGroup {
  name: string
  exhibits: Exhibit[]
}

export function parkGroups(): ExhibitGroup[] {
  const inWing = exhibitsInWing('park')
  return PARK_GROUP_ORDER.map((name) => ({
    name,
    exhibits: inWing.filter((e) => e.group === name),
  })).filter((g) => g.exhibits.length > 0)
}

// The wing's canonical order: grouped order flattened. Previous/Next and the
// more-from rail walk this order.
export function parkOrder(): Exhibit[] {
  return parkGroups().flatMap((g) => g.exhibits)
}

/** Stable fragment id for a Park subject group heading / jump chip. */
export function parkGroupId(name: string): string {
  return `group-${name
    .toLowerCase()
    .replace(/&/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')}`
}

// Neighbours in wing order first, then the rest — up to `limit` pieces, never
// the current one (Nadia §4.1: neighbours first, then featured).
export function neighborsAround(order: Exhibit[], index: number, limit = 6): Exhibit[] {
  const out: Exhibit[] = []
  for (let distance = 1; distance < order.length && out.length < limit; distance++) {
    const before = order[index - distance]
    const after = order[index + distance]
    if (before) out.push(before)
    if (out.length >= limit) break
    if (after) out.push(after)
  }
  return out
}

export function exhibitFileType(exhibit: Exhibit): string {
  if (exhibit.format) return exhibit.format.toUpperCase()
  const ext = exhibit.mediaKey.split('.').pop()
  return (ext ?? 'file').toUpperCase()
}

// Paintings take the paper-0 mat stage; everything else takes the deep-2
// photo stage (Mina §2.1, Elena FE-1). Decided by catalog provenance,
// never per piece by hand.
export function isPainting(exhibit: Exhibit): boolean {
  return exhibit.provenance === 'painting'
}

// Portrait-aspect pieces render the 3/4 card variant; landscape and square
// render 4/3 (Mina §3.3 gate Q2). Aspect-driven from catalog dimensions.
export function isPortrait(exhibit: Exhibit): boolean {
  return (exhibit.nativeHeight ?? 0) > (exhibit.nativeWidth ?? 0)
}
