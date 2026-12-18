<script lang="ts">
  import type { HueIndex } from '$lib/utils/category-hue'
  import type { Component } from 'svelte'
  import type { SVGAttributes } from 'svelte/elements'

  type IconComponent = Component<SVGAttributes<SVGSVGElement>>

  interface Props {
    label: string
    hue: HueIndex
    icon?: IconComponent
    solved: number
    total: number
    active: boolean
    tabindex?: number
    onclick: () => void
    onfocus?: () => void
  }

  let {
    label,
    hue,
    icon: Icon,
    solved,
    total,
    active,
    tabindex = 0,
    onclick,
    onfocus,
  }: Props = $props()

  const RING_RADIUS = 12
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS
  const ratio = $derived(total > 0 ? Math.min(1, solved / total) : 0)
  const dashOffset = $derived(RING_CIRCUMFERENCE * (1 - ratio))
  const cleared = $derived(total > 0 && solved >= total)
</script>

<button
  type="button"
  role="tab"
  aria-selected={active}
  {tabindex}
  data-category-tab
  data-hue={hue}
  data-active={active ? '' : undefined}
  data-cleared={cleared ? '' : undefined}
  {onclick}
  {onfocus}
>
  <tab-ring-slot aria-hidden="true">
    <svg viewBox="0 0 32 32">
      <circle
        cx="16"
        cy="16"
        r={RING_RADIUS}
        fill="none"
        stroke="var(--border-subtle)"
        stroke-width="2.25"
      />
      <circle
        cx="16"
        cy="16"
        r={RING_RADIUS}
        fill="none"
        stroke={cleared ? 'var(--success)' : 'var(--hue-fg)'}
        stroke-width="2.25"
        stroke-linecap="round"
        stroke-dasharray={RING_CIRCUMFERENCE}
        stroke-dashoffset={dashOffset}
        transform="rotate(-90 16 16)"
      />
    </svg>
    {#if Icon}
      <tab-icon>
        <Icon aria-hidden="true" />
      </tab-icon>
    {/if}
  </tab-ring-slot>

  <tab-meta>
    <span data-part="name">{label}</span>
    <span data-part="count">
      <strong>{solved}</strong>/{total}
    </span>
  </tab-meta>
</button>

<style>
  button {
    position: relative;
    display: flex;
    align-items: center;
    gap: 0.625rem;
    flex-shrink: 0;
    inline-size: auto;
    min-block-size: 2.75rem;
    padding: 0.4375rem 0.75rem;
    text-align: start;
    cursor: pointer;
    background: var(--surface-gradient-1);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    box-shadow: var(--bevel-surface);
    color: var(--text-2);
    transition:
      transform var(--motion-fast) var(--ease-spring),
      border-color var(--motion-fast) var(--ease-spring),
      background var(--motion-fast) var(--ease-spring),
      box-shadow var(--motion-fast) var(--ease-spring),
      color var(--motion-fast) var(--ease-spring);

    &::before {
      content: '';
      position: absolute;
      inset-block: 0.5rem;
      inset-inline-start: 0.25rem;
      inline-size: 3px;
      border-radius: var(--radius-full);
      background: var(--hue-fg);
      opacity: 0;
      transform: scaleY(0.5);
      transition:
        opacity var(--motion-fast) var(--ease-spring),
        transform var(--motion-fast) var(--ease-spring);
    }

    &:hover {
      color: var(--text-1);
      border-color: var(--hue-edge);
      background: color-mix(in oklab, var(--hue-fill) 65%, var(--surface-2));
    }

    &:active {
      transform: translateY(1px);
    }

    &[data-active] {
      color: var(--text-1);
      background: color-mix(in oklab, var(--hue-fill) 92%, var(--surface-2));
      border-color: var(--hue-edge);
      box-shadow:
        var(--bevel-surface),
        0 0 18px -6px var(--hue-glow);

      &::before {
        opacity: 1;
        transform: scaleY(1);
      }

      tab-icon {
        color: var(--hue-fg);
      }
    }

    &:focus-visible {
      outline: 2px solid var(--hue-fg);
      outline-offset: 2px;
      box-shadow: var(--bevel-surface), var(--focus-ring-glow);
    }

    @media (width >= 64rem) {
      inline-size: 100%;
      padding: 0.5rem 0.75rem 0.5rem 0.875rem;
    }
  }

  tab-ring-slot {
    position: relative;
    display: grid;
    place-items: center;
    flex-shrink: 0;
    inline-size: 2rem;
    block-size: 2rem;

    svg {
      inline-size: 100%;
      block-size: 100%;

      circle {
        transition: stroke-dashoffset var(--motion-slow) var(--ease-spring);
      }
    }
  }

  tab-icon {
    position: absolute;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--text-3);
    transition: color var(--motion-fast) var(--ease-spring);

    :global(svg) {
      inline-size: 0.875rem;
      block-size: 0.875rem;
    }
  }

  tab-meta {
    display: flex;
    flex: 1;
    min-inline-size: 0;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.5rem;
  }

  [data-part='name'] {
    overflow: hidden;
    font-family: var(--font-display);
    font-size: 0.8125rem;
    font-weight: var(--font-weight-medium);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [data-part='count'] {
    flex-shrink: 0;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-3);

    strong {
      color: var(--text-1);
      font-weight: var(--font-weight-medium);
    }
  }
</style>
