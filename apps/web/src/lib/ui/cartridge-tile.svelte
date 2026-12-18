<script lang="ts">
  import { IconAwardFilled, IconCheck } from '$lib/icons'
  import type { HueIndex } from '$lib/utils/category-hue'
  import type { Component } from 'svelte'
  import type { SVGAttributes } from 'svelte/elements'
  import ChallengePointDelta from '../../routes/challenges/model/point-delta.svelte'

  type IconComponent = Component<SVGAttributes<SVGSVGElement>>

  interface Props {
    name: string
    categoryLabel: string
    categoryIcon: IconComponent
    hue: HueIndex
    author: string
    showsScore: boolean
    isDynamic: boolean
    displayPoints: number
    pointDelta?: number
    solvesLabel: string
    solved: boolean
    bloodTier: 'gold' | 'silver' | 'bronze' | null
    focused: boolean
    selected: boolean
    featured?: boolean
    tabindex?: number
    ariaLabel: string
    onclick: () => void
    ondblclick?: () => void
    onfocus?: () => void
  }

  let {
    name,
    categoryLabel,
    categoryIcon: CategoryIcon,
    hue,
    author,
    showsScore,
    isDynamic,
    displayPoints,
    pointDelta = 0,
    solvesLabel,
    solved,
    bloodTier,
    focused,
    selected,
    featured = false,
    tabindex = 0,
    ariaLabel,
    onclick,
    ondblclick,
    onfocus,
  }: Props = $props()

  const active = $derived(focused || selected)
</script>

<button
  type="button"
  role="option"
  aria-selected={active}
  aria-label={ariaLabel}
  {tabindex}
  {onclick}
  {ondblclick}
  {onfocus}
  data-cartridge-tile
  data-hue={hue}
  data-solved={solved && !bloodTier ? '' : undefined}
  data-blood={bloodTier ?? undefined}
  data-focused={focused ? '' : undefined}
  data-selected={selected ? '' : undefined}
  data-featured={featured ? '' : undefined}
  title={name}
>
  <handheld-controls data-side="left" aria-hidden="true">
    <handheld-dpad><i></i></handheld-dpad>
  </handheld-controls>

  <handheld-screen>
    <cartridge-top aria-hidden="true">
      <cartridge-cat>
        <CategoryIcon />
        <span>{categoryLabel}</span>
      </cartridge-cat>
      {#if bloodTier}
        <status-seal data-seal="blood" data-blood={bloodTier}>
          <IconAwardFilled />
          <span>TOP 3</span>
        </status-seal>
      {:else if solved}
        <status-seal data-seal="cleared">
          <IconCheck />
          <span>CLEARED</span>
        </status-seal>
      {/if}
      {#if showsScore}
        <window-points aria-label="{displayPoints} points">
          {#if isDynamic && displayPoints === 0}
            <strong>Dynamic</strong>
          {:else}
            <strong>{displayPoints.toLocaleString()}</strong>
            <span>pts</span>
          {/if}
        </window-points>
      {/if}
    </cartridge-top>

    <cartridge-body>
      <span data-part="title">{name}</span>
      <cartridge-foot>
        <span data-part="author">by {author}</span>
        {#if isDynamic && showsScore}
          <ChallengePointDelta delta={pointDelta} />
        {:else if showsScore}
          <span data-part="solves">{solvesLabel}</span>
        {/if}
      </cartridge-foot>
    </cartridge-body>
  </handheld-screen>

  <handheld-controls data-side="right" aria-hidden="true">
    <handheld-actions><i></i><i></i></handheld-actions>
    <handheld-speaker><i></i><i></i><i></i></handheld-speaker>
  </handheld-controls>
</button>

<style>
  button {
    position: relative;
    display: grid;
    grid-template-columns: 3rem minmax(0, 1fr) 3.25rem;
    grid-template-rows: 1fr;
    align-items: center;
    column-gap: 0.75rem;
    inline-size: 100%;
    min-block-size: 7rem;
    padding: 0.7rem 0.9rem;
    text-align: start;
    cursor: pointer;
    overflow: hidden;
    background: var(--surface-gradient-1);
    border: 1px solid color-mix(in srgb, var(--hue-fg) 28%, var(--cabinet-edge));
    border-radius: 0.62rem 0.72rem 0.62rem 0.72rem;
    box-shadow:
      var(--bevel-surface),
      0 0.4rem 1rem rgb(55 60 50 / 0.07);
    transition:
      border-color var(--motion-fast) var(--ease-spring),
      box-shadow var(--motion-med) var(--ease-spring),
      background var(--motion-fast) var(--ease-spring);

    &:hover {
      border-color: var(--hue-edge);
      box-shadow:
        var(--bevel-panel),
        0 10px 26px -8px var(--hue-glow);
      transform: translateY(-2px);
    }

    &:active {
      transform: translateY(1px);
    }

    &[data-focused],
    &[data-selected] {
      border-color: var(--hue-fg);
      background: var(--surface-gradient-1);
      box-shadow:
        inset 0 1px 0 var(--highlight-strong),
        0 0 0 1px var(--hue-edge),
        0 8px 18px -8px var(--hue-glow);
    }

    &[data-solved] {
      background: var(--surface-gradient-1);
      border-color: color-mix(in oklab, var(--success) 38%, transparent);
      box-shadow:
        inset 0 1px 0 var(--highlight),
        0 0.35rem 0.8rem rgb(55 60 50 / 0.06);

      &[data-focused],
      &[data-selected] {
        border-color: var(--success);
        box-shadow:
          inset 0 0 10px color-mix(in srgb, var(--arcade-lime) 10%, transparent),
          0 0 0 1px color-mix(in oklab, var(--success) 55%, transparent),
          0 10px 24px -8px var(--success-glow);
      }
    }

    &[data-blood] {
      border-color: color-mix(in oklab, var(--gold) 45%, transparent);
    }

    &:focus-visible {
      outline: 2px solid var(--hue-fg);
      outline-offset: 2px;
      box-shadow: var(--bevel-panel), var(--focus-ring-glow);
    }

    @media (prefers-reduced-motion: reduce) {
      transform: none;

      &:hover {
        transform: none;
      }
    }
  }

  button::before {
    content: '';
    position: absolute;
    inset: 0.28rem;
    border: 1px solid color-mix(in srgb, var(--cabinet-edge) 62%, transparent);
    border-radius: 0.48rem 0.58rem 0.48rem 0.58rem;
    pointer-events: none;
  }

  handheld-controls {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;

    &[data-side='left'] {
      grid-column: 1;
    }
    &[data-side='right'] {
      grid-column: 3;
    }
  }

  handheld-dpad {
    position: relative;
    display: block;
    inline-size: 2.35rem;
    aspect-ratio: 1;
    border-radius: 0.65rem;
    background: color-mix(in srgb, var(--surface-inset) 88%, var(--hue-fill));
    box-shadow:
      inset 0 1px 2px rgb(55 60 50 / 0.12),
      0 1px 0 rgb(255 255 255 / 0.7);

    &::before,
    &::after {
      content: '';
      position: absolute;
      inset: 50% auto auto 50%;
      background: color-mix(in srgb, var(--text-3) 70%, var(--surface-4));
      border-radius: 0.18rem;
      transform: translate(-50%, -50%);
    }

    &::before {
      inline-size: 0.62rem;
      block-size: 1.8rem;
    }
    &::after {
      inline-size: 1.8rem;
      block-size: 0.62rem;
    }
  }

  handheld-dpad i {
    position: absolute;
    inset: 50% auto auto 50%;
    inline-size: 0.3rem;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--surface-3);
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--text-3) 22%, transparent);
    transform: translate(-50%, -50%);
  }

  handheld-actions {
    display: flex;
    gap: 0.28rem;
    transform: rotate(-18deg);

    i {
      display: block;
      inline-size: 0.8rem;
      aspect-ratio: 1;
      border: 1px solid color-mix(in srgb, var(--hue-fg) 28%, transparent);
      border-radius: 50%;
      background: color-mix(in srgb, var(--hue-fill) 58%, var(--surface-4));
      box-shadow:
        inset 0 1px 1px rgb(255 255 255 / 0.8),
        0 1px 1px rgb(55 60 50 / 0.1);
    }
  }

  handheld-speaker {
    display: flex;
    gap: 2px;

    i {
      inline-size: 0.22rem;
      block-size: 0.22rem;
      border-radius: 50%;
      background: var(--text-4);
      opacity: 0.68;
    }
  }

  handheld-screen {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-rows: auto auto;
    align-items: center;
    gap: 0.4rem 0.55rem;
    min-inline-size: 0;
    min-block-size: 4.8rem;
    padding: 0.48rem 0.65rem;
    border: 1px solid var(--hue-edge);
    border-radius: 0.5rem;
    background: var(--surface-inset);
    box-shadow: var(--bevel-inset);
  }

  cartridge-top {
    grid-column: 1 / -1;
    grid-row: 1;
    display: flex;
    align-items: center;
    gap: 0.4rem;
    min-inline-size: 0;
  }

  cartridge-cat {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    flex: 1;
    min-inline-size: 0;
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--hue-fg);

    :global(svg) {
      flex-shrink: 0;
      inline-size: 0.8125rem;
      block-size: 0.8125rem;
    }

    span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  status-seal {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    flex-shrink: 0;
    padding: 0.125rem 0.4375rem;
    border-radius: var(--radius-xs);
    font-family: var(--font-mono);
    font-size: 0.625rem;
    font-weight: var(--font-weight-semibold);
    letter-spacing: 0.08em;

    :global(svg) {
      inline-size: 0.75rem;
      block-size: 0.75rem;
    }

    &[data-seal='cleared'] {
      color: var(--success);
      background: var(--success-soft);
      border: 1px solid color-mix(in oklab, var(--success) 38%, transparent);
    }

    &[data-seal='blood'] {
      color: var(--gold);
      background: var(--gold-soft);
      border: 1px solid color-mix(in oklab, var(--gold) 42%, transparent);
    }

    &[data-blood='silver'] {
      color: var(--silver);
      background: var(--silver-soft);
      border-color: color-mix(in oklab, var(--silver) 42%, transparent);
    }

    &[data-blood='bronze'] {
      color: var(--bronze);
      background: var(--bronze-soft);
      border-color: color-mix(in oklab, var(--bronze) 42%, transparent);
    }
  }

  window-points {
    display: flex;
    justify-content: center;
    gap: 0.18rem;
    flex-direction: row;
    align-items: baseline;
    padding: 0.12rem 0.36rem;
    background: var(--surface-inset);
    border: 1px solid var(--hue-edge, var(--border-subtle));
    border-radius: 0.35rem;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    font-variant-numeric: tabular-nums;
    color: var(--hue-fg, var(--text-1));

    strong {
      font-size: 0.77rem;
      line-height: 1;
    }
    span {
      font-size: 0.5rem;
      color: var(--text-2);
    }
  }

  cartridge-body {
    display: flex;
    grid-column: 1 / -1;
    align-items: center;
    justify-content: flex-start;
    gap: 0.75rem;
    min-inline-size: 0;
  }

  [data-part='title'] {
    overflow: hidden;
    font-family: var(--font-display);
    flex: 1;
    min-inline-size: 0;
    font-size: 1rem;
    font-weight: var(--font-weight-semibold);
    line-height: 1.25;
    color: var(--text-1);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  cartridge-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    gap: 0.5rem;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-3);
  }

  @media (width < 36rem) {
    button {
      min-block-size: 6.4rem;
      grid-template-columns: 2.1rem minmax(0, 1fr) 2.2rem;
      column-gap: 0.45rem;
      padding-inline: 0.6rem;
    }
    handheld-screen {
      padding: 0.4rem;
    }
    handheld-dpad {
      inline-size: 1.75rem;
      border-radius: 0.5rem;
    }
    handheld-dpad::before {
      block-size: 1.4rem;
    }
    handheld-dpad::after {
      inline-size: 1.4rem;
    }
    handheld-actions i {
      inline-size: 0.64rem;
    }
    handheld-speaker {
      display: none;
    }
    cartridge-cat span {
      font-size: 0.6rem;
    }
    cartridge-foot {
      font-size: 0.65rem;
    }
    status-seal {
      font-size: 0.55rem;
    }
  }

  [data-part='author'] {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [data-part='solves'] {
    flex-shrink: 0;
    color: var(--text-2);
  }
</style>
