<script lang="ts">
  import { getNameHueIndex, hashString } from '$lib/utils/category-hue'

  interface Props {
    seed: string
    name: string
    size?: 'sm' | 'md' | 'lg'
  }

  let { seed, name, size = 'md' }: Props = $props()

  const uid = $props.id()
  const hue = $derived(getNameHueIndex(name || seed))
  const glyph = $derived.by(() => {
    const h = hashString(`${seed}:${name}`)
    return {
      mode: h % 4,
      rotation: ((h >>> 5) % 4) * 45,
      innerRadius: 6 + ((h >>> 10) % 4),
    }
  })
</script>

<crest-art data-hue={hue} data-size={size} aria-hidden="true">
  <svg viewBox="0 0 40 40" shape-rendering="geometricPrecision">
    <defs>
      <linearGradient id="{uid}-g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="var(--hue-fg)" stop-opacity="0.28" />
        <stop offset="100%" stop-color="var(--surface-2)" stop-opacity="0.95" />
      </linearGradient>
    </defs>

    <!-- Chamfered cartridge shield -->
    <polygon
      points="7,2 33,2 38,7 38,29 20,38 2,29 2,7"
      fill="url(#{uid}-g)"
      stroke="var(--hue-fg)"
      stroke-opacity="0.55"
      stroke-width="1.2"
    />

    {#if glyph.mode === 0}
      <circle
        cx="20"
        cy="19"
        r={glyph.innerRadius + 2}
        fill="none"
        stroke="var(--hue-fg)"
        stroke-opacity="0.88"
        stroke-width="1.2"
      />
      <circle cx="20" cy="19" r="3" fill="var(--hue-fg)" />
    {:else if glyph.mode === 1}
      <g transform="translate(20 19) rotate({glyph.rotation})">
        <polygon
          points="0,-9 9,0 0,9 -9,0"
          fill="var(--hue-fg)"
          fill-opacity="0.25"
          stroke="var(--hue-fg)"
          stroke-width="1.2"
        />
      </g>
    {:else if glyph.mode === 2}
      <path
        d="M 11 23 L 20 12 L 29 23 M 14 27 L 20 20 L 26 27"
        fill="none"
        stroke="var(--hue-fg)"
        stroke-width="1.35"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    {:else}
      <polygon
        points="20,10 28,15 28,24 20,29 12,24 12,15"
        fill="none"
        stroke="var(--hue-fg)"
        stroke-width="1.25"
      />
      <circle cx="20" cy="19.5" r="2.8" fill="var(--hue-fg)" />
    {/if}
  </svg>
</crest-art>

<style>
  crest-art {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    inline-size: 2rem;
    block-size: 2rem;
    filter: drop-shadow(0 0 6px var(--hue-glow));

    &[data-size='sm'] {
      inline-size: 1.625rem;
      block-size: 1.625rem;
    }

    &[data-size='lg'] {
      inline-size: 2.75rem;
      block-size: 2.75rem;
    }

    svg {
      display: block;
      inline-size: 100%;
      block-size: 100%;
    }
  }
</style>
