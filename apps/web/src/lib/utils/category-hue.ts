import { getCategoryKeyOrAlias } from './categories'

export type HueIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10

export interface HueSpec {
  index: HueIndex
  name: string
  hex: string
  cssVar: string
  fillVar: string
  edgeVar: string
  glowVar: string
}

export const HUE_PALETTE: readonly HueSpec[] = [
  {
    index: 1,
    name: 'lavender',
    hex: '#716a88',
    cssVar: 'var(--hue-1)',
    fillVar: 'var(--hue-1-fill)',
    edgeVar: 'var(--hue-1-edge)',
    glowVar: 'var(--hue-1-glow)',
  },
  {
    index: 2,
    name: 'periwinkle',
    hex: '#626f8d',
    cssVar: 'var(--hue-2)',
    fillVar: 'var(--hue-2-fill)',
    edgeVar: 'var(--hue-2-edge)',
    glowVar: 'var(--hue-2-glow)',
  },
  {
    index: 3,
    name: 'sky',
    hex: '#527487',
    cssVar: 'var(--hue-3)',
    fillVar: 'var(--hue-3-fill)',
    edgeVar: 'var(--hue-3-edge)',
    glowVar: 'var(--hue-3-glow)',
  },
  {
    index: 4,
    name: 'mint',
    hex: '#4d7664',
    cssVar: 'var(--hue-4)',
    fillVar: 'var(--hue-4-fill)',
    edgeVar: 'var(--hue-4-edge)',
    glowVar: 'var(--hue-4-glow)',
  },
  {
    index: 5,
    name: 'sage',
    hex: '#637650',
    cssVar: 'var(--hue-5)',
    fillVar: 'var(--hue-5-fill)',
    edgeVar: 'var(--hue-5-edge)',
    glowVar: 'var(--hue-5-glow)',
  },
  {
    index: 6,
    name: 'butter',
    hex: '#867443',
    cssVar: 'var(--hue-6)',
    fillVar: 'var(--hue-6-fill)',
    edgeVar: 'var(--hue-6-edge)',
    glowVar: 'var(--hue-6-glow)',
  },
  {
    index: 7,
    name: 'peach',
    hex: '#8a694c',
    cssVar: 'var(--hue-7)',
    fillVar: 'var(--hue-7-fill)',
    edgeVar: 'var(--hue-7-edge)',
    glowVar: 'var(--hue-7-glow)',
  },
  {
    index: 8,
    name: 'coral-rose',
    hex: '#8d6270',
    cssVar: 'var(--hue-8)',
    fillVar: 'var(--hue-8-fill)',
    edgeVar: 'var(--hue-8-edge)',
    glowVar: 'var(--hue-8-glow)',
  },
  {
    index: 9,
    name: 'lilac',
    hex: '#806386',
    cssVar: 'var(--hue-9)',
    fillVar: 'var(--hue-9-fill)',
    edgeVar: 'var(--hue-9-edge)',
    glowVar: 'var(--hue-9-glow)',
  },
  {
    index: 10,
    name: 'pale-teal',
    hex: '#4e7472',
    cssVar: 'var(--hue-10)',
    fillVar: 'var(--hue-10-fill)',
    edgeVar: 'var(--hue-10-edge)',
    glowVar: 'var(--hue-10-glow)',
  },
] as const

const EXPLICIT_CATEGORY_HUES: Record<string, HueIndex> = {
  web: 3, // sky
  crypto: 6, // butter
  pwn: 8, // coral-rose
  reverse: 7, // peach
  forensics: 4, // mint
  misc: 1, // lavender
  blockchain: 10, // pale-teal
  osint: 5, // sage
  ppc: 9, // lilac
  sanity: 2, // periwinkle
  koth: 9, // lilac
  ad: 8, // coral-rose
}

/** Pure 32-bit FNV-1a hash for deterministic visual seeding across screens. */
export function hashString(input: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

/** Map any category name deterministically to one of the 10 bleached hues. */
export function getCategoryHueIndex(category: string): HueIndex {
  const canonical = getCategoryKeyOrAlias(category.trim())
  if (!canonical) return 2
  const mapped = EXPLICIT_CATEGORY_HUES[canonical]
  if (mapped) return mapped
  return ((hashString(canonical) % 10) + 1) as HueIndex
}

export function getCategoryHue(category: string): HueSpec {
  return HUE_PALETTE[getCategoryHueIndex(category) - 1]!
}

export function getNameHueIndex(name: string): HueIndex {
  const normalized = name.trim().toLowerCase()
  if (!normalized) return 2
  return ((hashString(normalized) % 10) + 1) as HueIndex
}

export function getNameHue(name: string): HueSpec {
  return HUE_PALETTE[getNameHueIndex(name) - 1]!
}

/** Strip common Markdown formatting into a clean single-line excerpt for the INFO pane. */
export function stripMarkdownExcerpt(
  markdown: string,
  maxLength = 190
): string {
  const cleaned = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  if (cleaned.length <= maxLength) return cleaned
  return `${cleaned.slice(0, maxLength - 1).trimEnd()}…`
}
