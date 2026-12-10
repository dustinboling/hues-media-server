import { describe, expect, it } from 'vitest'
import { neighborsAround, parkGroupId, type Exhibit } from '../data/catalog'
import { nextWing, requireWing } from '../data/wings'
import { consumeReturnState, saveReturnState } from '../lib/restore'
import {
  cappedWidths,
  entryTransform,
  exhibitTransform,
  imageUrl,
  responsiveImage,
  srcset,
} from '../lib/media'

describe('Back restoration state (Nadia §4.5)', () => {
  it('round-trips scroll and slug, then consumes exactly once', () => {
    saveReturnState('/park', { scrollY: 1234, slug: 'dusty' })
    expect(consumeReturnState('/park')).toEqual({ scrollY: 1234, slug: 'dusty' })
    expect(consumeReturnState('/park')).toBeNull()
  })

  it('rejects malformed stored state', () => {
    sessionStorage.setItem('museum:return:/park', 'not json')
    expect(consumeReturnState('/park')).toBeNull()
    sessionStorage.setItem('museum:return:/park', JSON.stringify({ scrollY: 'high' }))
    expect(consumeReturnState('/park')).toBeNull()
  })
})

describe('Media URL builders (Elena §6)', () => {
  it('builds transform URLs on the museum’s own origin', () => {
    expect(imageUrl('hues/park/x.jpg', { width: 480 })).toBe(
      'https://media.hues.flowers/cdn-cgi/image/width=480,quality=80/hues/park/x.jpg',
    )
    expect(imageUrl('hues/m-art/x.webp', { width: 1024, quality: 85, fit: 'pad' })).toBe(
      'https://media.hues.flowers/cdn-cgi/image/width=1024,quality=85,fit=pad/hues/m-art/x.webp',
    )
  })

  it('caps the ladder at the native width — never upscales', () => {
    expect(cappedWidths(512, 1920)).toEqual([320, 480])
    expect(cappedWidths(2048, 1920)).toEqual([320, 480, 768, 1024, 1440, 1920])
    expect(cappedWidths(undefined, 768)).toEqual([320, 480, 768])
  })

  it('builds width-described srcsets', () => {
    expect(srcset('hues/park/x.jpg', { widths: [320, 480] })).toContain('320w')
  })

  it('picks exhibit vs entry transforms without inventing pad on entries', () => {
    expect(exhibitTransform(true)).toEqual({ quality: 85, fit: 'pad' })
    expect(exhibitTransform(false)).toEqual({ quality: 80 })
    expect(entryTransform('painting')).toEqual({ quality: 85 })
    expect(entryTransform('photo')).toEqual({ quality: 80 })
  })

  it('builds a responsive src from the capped ladder', () => {
    const { src, srcSet, widths } = responsiveImage('hues/park/x.jpg', 512, 1920, exhibitTransform(false))
    expect(widths).toEqual([320, 480])
    expect(src).toContain('width=480')
    expect(srcSet).toContain('320w')
    expect(srcSet).toContain('480w')
  })
})

describe('Catalog / wing helpers', () => {
  it('builds stable park group fragment ids', () => {
    expect(parkGroupId('Beds & Blooms')).toBe('group-beds-blooms')
    expect(parkGroupId('The Grounds')).toBe('group-the-grounds')
  })

  it('walks neighbours around the current piece without including it', () => {
    const order = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((slug) => ({ slug }) as Exhibit)
    expect(neighborsAround(order, 3).map((e) => e.slug)).toEqual(['c', 'e', 'b', 'f', 'a', 'g'])
    expect(neighborsAround(order, 0).map((e) => e.slug)).toEqual(['b', 'c', 'd', 'e', 'f', 'g'])
  })

  it('resolves known wings and the next room in job order', () => {
    expect(requireWing('park').name).toBe('The Park')
    expect(nextWing('park').slug).toBe('music')
    expect(nextWing('arcade').slug).toBe('dahlias')
  })
})
