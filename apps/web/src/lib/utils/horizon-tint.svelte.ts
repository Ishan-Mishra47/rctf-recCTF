import { onDestroy } from 'svelte'
import type { HueIndex } from './category-hue'

let activeHue = $state<HueIndex | null>(null)

export function setHorizonHue(hue: HueIndex | null) {
  activeHue = hue
}

export function getHorizonHue(): HueIndex | null {
  return activeHue
}

export function useHorizonTint(hue: () => HueIndex | null) {
  $effect(() => {
    setHorizonHue(hue())
  })

  onDestroy(() => {
    setHorizonHue(null)
  })
}
