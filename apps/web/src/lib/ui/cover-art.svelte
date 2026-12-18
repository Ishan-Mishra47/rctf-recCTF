<script lang="ts">
  import { hashString, type HueIndex } from '$lib/utils/category-hue'

  interface Props {
    seed: string
    hue: HueIndex
    compact?: boolean
  }

  let { seed, hue, compact = false }: Props = $props()

  const uid = $props.id()

  const art = $derived.by(() => {
    const h = hashString(seed)
    const variant = h % 6
    const angle = (h >>> 4) % 360
    const secondaryAngle = (h >>> 9) % 180
    const cx = 64 + ((h >>> 13) % 33)
    const cy = 44 + ((h >>> 18) % 25)
    const rOuter = 26 + ((h >>> 22) % 12)
    const rInner = Math.max(10, rOuter - 12)
    const ringCount = 2 + ((h >>> 25) % 2)
    const code = ((h >>> 2) & 0xfff).toString(16).toUpperCase().padStart(3, '0')
    return {
      variant,
      angle,
      secondaryAngle,
      cx,
      cy,
      rOuter,
      rInner,
      ringCount,
      code,
    }
  })
</script>

<cover-art
  data-hue={hue}
  data-compact={compact ? '' : undefined}
  aria-hidden="true"
>
  <svg
    viewBox="0 0 160 112"
    preserveAspectRatio="xMidYMid slice"
    shape-rendering="geometricPrecision"
  >
    <defs>
      <radialGradient id="{uid}-bg" cx="28%" cy="22%" r="85%">
        <stop offset="0%" stop-color="var(--hue-fg)" stop-opacity="0.22" />
        <stop offset="55%" stop-color="var(--surface-3)" stop-opacity="0.88" />
        <stop
          offset="100%"
          stop-color="var(--surface-inset)"
          stop-opacity="1"
        />
      </radialGradient>
      <linearGradient
        id="{uid}-beam"
        x1="0%"
        y1="0%"
        x2="100%"
        y2="100%"
        gradientTransform="rotate({art.angle} 0.5 0.5)"
      >
        <stop offset="0%" stop-color="var(--hue-fg)" stop-opacity="0.34" />
        <stop offset="50%" stop-color="var(--hue-fg)" stop-opacity="0.06" />
        <stop offset="100%" stop-color="var(--hue-fg)" stop-opacity="0.22" />
      </linearGradient>
    </defs>

    <rect width="160" height="112" fill="url(#{uid}-bg)" />

    <!-- Subtle vector perspective guide lines -->
    <g stroke="var(--hue-fg)" stroke-opacity="0.14" stroke-width="0.75">
      <line x1="0" y1="84" x2="160" y2="84" />
      <line x1="0" y1="28" x2="160" y2="28" />
      <line x1="40" y1="0" x2="40" y2="112" />
      <line x1="120" y1="0" x2="120" y2="112" />
    </g>

    {#if art.variant === 0}
      <!-- Orbital disc & reticle -->
      <circle
        cx={art.cx}
        cy={art.cy}
        r={art.rOuter}
        fill="url(#{uid}-beam)"
        stroke="var(--hue-fg)"
        stroke-opacity="0.52"
        stroke-width="1"
      />
      <circle
        cx={art.cx}
        cy={art.cy}
        r={art.rInner}
        fill="none"
        stroke="var(--hue-fg)"
        stroke-opacity="0.75"
        stroke-width="1"
        stroke-dasharray="14 6"
      />
      <circle
        cx={art.cx}
        cy={art.cy}
        r="5"
        fill="var(--hue-fg)"
        fill-opacity="0.72"
      />
    {:else if art.variant === 1}
      <!-- Faceted isometric diamond core -->
      <g transform="translate({art.cx} {art.cy}) rotate({art.secondaryAngle})">
        <polygon
          points="0,-32 28,0 0,32 -28,0"
          fill="url(#{uid}-beam)"
          stroke="var(--hue-fg)"
          stroke-opacity="0.62"
          stroke-width="1"
        />
        <polygon
          points="0,-19 16,0 0,19 -16,0"
          fill="var(--surface-inset)"
          fill-opacity="0.55"
          stroke="var(--hue-fg)"
          stroke-opacity="0.82"
          stroke-width="1"
        />
        <line
          x1="-36"
          y1="0"
          x2="36"
          y2="0"
          stroke="var(--hue-fg)"
          stroke-opacity="0.35"
          stroke-width="0.9"
        />
      </g>
    {:else if art.variant === 2}
      <!-- Harmonic waveform bands -->
      <g fill="none" stroke="var(--hue-fg)" stroke-linecap="round">
        {#each Array.from({ length: 4 }, (_, i) => i) as idx (idx)}
          {@const y = 30 + idx * 17}
          <path
            d="M 16 {y} Q {art.cx} {y +
              (idx % 2 === 0 ? -1 : 1) * (10 + (art.angle % 12))} 144 {y}"
            stroke-opacity={0.28 + idx * 0.16}
            stroke-width={idx === 2 ? 1.5 : 1}
          />
        {/each}
      </g>
      <circle
        cx={art.cx}
        cy={art.cy}
        r="7"
        fill="var(--hue-fg)"
        fill-opacity="0.38"
        stroke="var(--hue-fg)"
        stroke-opacity="0.85"
        stroke-width="1"
      />
    {:else if art.variant === 3}
      <!-- Split prism triangles -->
      <polygon
        points="{art.cx - 32},{art.cy + 24} {art.cx},{art.cy - 28} {art.cx +
          32},{art.cy + 24}"
        fill="url(#{uid}-beam)"
        stroke="var(--hue-fg)"
        stroke-opacity="0.65"
        stroke-width="1"
      />
      <polygon
        points="{art.cx - 18},{art.cy + 16} {art.cx},{art.cy - 14} {art.cx +
          18},{art.cy + 16}"
        fill="var(--surface-inset)"
        fill-opacity="0.65"
        stroke="var(--hue-fg)"
        stroke-opacity="0.85"
        stroke-width="1"
      />
    {:else if art.variant === 4}
      <!-- Hexagonal vault frame -->
      <g transform="translate({art.cx} {art.cy})">
        <polygon
          points="0,-28 24,-14 24,14 0,28 -24,14 -24,-14"
          fill="url(#{uid}-beam)"
          stroke="var(--hue-fg)"
          stroke-opacity="0.64"
          stroke-width="1"
        />
        <polygon
          points="0,-16 14,-8 14,8 0,16 -14,8 -14,-8"
          fill="none"
          stroke="var(--hue-fg)"
          stroke-opacity="0.85"
          stroke-width="1"
        />
        <circle cx="0" cy="0" r="3.5" fill="var(--hue-fg)" fill-opacity="0.9" />
      </g>
    {:else}
      <!-- Layered disc platters -->
      {#each Array.from({ length: art.ringCount }, (_, i) => i) as ring (ring)}
        <ellipse
          cx={art.cx}
          cy={art.cy + ring * 5 - 4}
          rx={art.rOuter - ring * 7}
          ry={(art.rOuter - ring * 7) * 0.56}
          fill={ring === 0 ? `url(#${uid}-beam)` : 'none'}
          stroke="var(--hue-fg)"
          stroke-opacity={0.4 + ring * 0.22}
          stroke-width="1"
        />
      {/each}
    {/if}

    <!-- Crisp registration marks -->
    <g
      stroke="var(--hue-fg)"
      stroke-opacity="0.45"
      stroke-width="1"
      fill="none"
    >
      <path d="M 8 15 V 8 H 15" />
      <path d="M 145 8 H 152 V 15" />
      <path d="M 8 97 V 104 H 15" />
      <path d="M 145 104 H 152 V 97" />
    </g>

    {#if !compact}
      <text
        x="146"
        y="99"
        text-anchor="end"
        fill="var(--hue-fg)"
        fill-opacity="0.55"
        font-family="var(--font-mono)"
        font-size="7.5"
        letter-spacing="0.12em"
      >
        #{art.code}
      </text>
    {/if}
  </svg>
</cover-art>

<style>
  cover-art {
    position: relative;
    display: block;
    inline-size: 100%;
    block-size: 100%;
    overflow: hidden;
    background: var(--surface-inset);
    border-radius: inherit;

    svg {
      display: block;
      inline-size: 100%;
      block-size: 100%;
    }
  }
</style>
