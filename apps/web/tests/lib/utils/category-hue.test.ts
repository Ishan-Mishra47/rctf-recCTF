import { describe, expect, test } from 'bun:test'
import {
  getCategoryHue,
  getCategoryHueIndex,
  getNameHueIndex,
  HUE_PALETTE,
  stripMarkdownExcerpt,
} from '$lib/utils/category-hue'

describe('category-hue', () => {
  test('maps common categories and aliases consistently', () => {
    expect(getCategoryHueIndex('web')).toBe(getCategoryHueIndex('Web'))
    expect(getCategoryHueIndex('rev')).toBe(getCategoryHueIndex('reverse'))
    expect(getCategoryHueIndex('binary')).toBe(getCategoryHueIndex('pwn'))
    expect(getCategoryHueIndex('cryptography')).toBe(
      getCategoryHueIndex('crypto')
    )
    expect(getCategoryHue('web').index).toBe(getCategoryHueIndex('web'))
  })

  test('maps unknown categories deterministically into 1..10 without failing', () => {
    const first = getCategoryHueIndex('hardware-rf')
    const second = getCategoryHueIndex('Hardware-RF')
    expect(first).toBe(second)
    expect(first).toBeGreaterThanOrEqual(1)
    expect(first).toBeLessThanOrEqual(10)
    expect(getCategoryHueIndex('')).toBe(2)
  })

  test('maps team names deterministically to valid palette entries', () => {
    const idx = getNameHueIndex('OtterSec')
    expect(idx).toBe(getNameHueIndex('ottersec'))
    expect(HUE_PALETTE[idx - 1]).toBeDefined()
  })

  test('strips markdown cleanly into an excerpt', () => {
    const excerpt = stripMarkdownExcerpt(
      '## Mission\nConnect to [target](https://example.com) and extract `flag{demo}`.',
      120
    )
    expect(excerpt).toBe('Mission Connect to target and extract flag{demo}.')
  })
})
