<script lang="ts">
  import { IconSearch } from '$lib/icons'
  import type { HueIndex } from '$lib/utils/category-hue'
  import type { Snippet } from 'svelte'
  import SegmentedGauge from './segmented-gauge.svelte'

  interface Props {
    pointsEarned: number
    pointsTotal: number
    solvedCount: number
    totalCount: number
    searchQuery: string
    onSearchChange: (value: string) => void
    searchInputEl?: HTMLInputElement | null
    hue?: HueIndex
    controls?: Snippet
  }

  let {
    pointsEarned,
    pointsTotal,
    solvedCount,
    totalCount,
    searchQuery,
    onSearchChange,
    searchInputEl = $bindable(null),
    hue = 2,
    controls,
  }: Props = $props()
</script>

<hud-strip data-hue={hue}>
  <hud-telemetry>
    <hud-title>
      <span class="ui-chrome-label">LIBRARY HUD</span>
      <hud-ratio>
        <strong>{solvedCount.toLocaleString()}</strong>
        <span>/ {totalCount.toLocaleString()} CLEARED</span>
      </hud-ratio>
    </hud-title>

    <hud-gauge-row>
      <SegmentedGauge
        value={solvedCount}
        max={Math.max(1, totalCount)}
        segments={18}
        {hue}
        label="Overall challenges completed"
      />
    </hud-gauge-row>

    <hud-points>
      <strong>{pointsEarned.toLocaleString()}</strong>
      <span>/ {pointsTotal.toLocaleString()} pts</span>
    </hud-points>
  </hud-telemetry>

  <hud-actions>
    <search-slot>
      <IconSearch aria-hidden="true" />
      <input
        bind:this={searchInputEl}
        type="search"
        value={searchQuery}
        oninput={event => onSearchChange(event.currentTarget.value)}
        placeholder="Search cartridges... ( / )"
        aria-label="Search challenges"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
      />
    </search-slot>

    {#if controls}
      <controls-slot>
        {@render controls()}
      </controls-slot>
    {/if}
  </hud-actions>
</hud-strip>

<style>
  hud-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem 1.25rem;
    padding: 0.75rem 1rem;
    background: var(--surface-gradient-1);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-xl);
    box-shadow: var(--bevel-panel);
  }

  hud-telemetry {
    display: flex;
    flex: 1 1 20rem;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 1rem;
    min-inline-size: 0;
  }

  hud-title {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    min-inline-size: 0;
  }

  hud-ratio {
    font-family: var(--font-mono);
    font-size: 0.875rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-3);

    strong {
      color: var(--hue-fg, var(--accent));
      font-weight: var(--font-weight-semibold);
    }
  }

  hud-gauge-row {
    flex: 1 1 9rem;
    min-inline-size: 8rem;
    max-inline-size: 18rem;
  }

  hud-points {
    font-family: var(--font-mono);
    font-size: 0.8125rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-3);
    white-space: nowrap;

    strong {
      color: var(--text-1);
      font-weight: var(--font-weight-semibold);
    }
  }

  hud-actions {
    display: flex;
    flex: 1 1 16rem;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 0.5rem;
    min-inline-size: 0;
  }

  search-slot {
    display: flex;
    flex: 1 1 12rem;
    align-items: center;
    gap: var(--space-2xs);
    min-inline-size: 0;
    max-inline-size: 22rem;
    min-block-size: 2.75rem;
    padding-inline: 0.75rem;
    color: var(--text-3);
    background: var(--surface-inset);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--bevel-inset);

    &:focus-within {
      border-color: var(
        --hue-edge,
        color-mix(in srgb, var(--arcade-lavender) 65%, transparent)
      );
      box-shadow: var(--bevel-inset), var(--focus-ring-glow);
    }

    :global(svg) {
      flex-shrink: 0;
      inline-size: 1rem;
      block-size: 1rem;
    }

    input {
      inline-size: 100%;
      min-inline-size: 0;
      font-size: 0.875rem;
      color: var(--text-1);
      background: transparent;
      border: none;
      outline: none;

      &::placeholder {
        color: var(--text-4);
      }

      &::-webkit-search-cancel-button {
        display: none;
      }
    }
  }

  controls-slot {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    flex-shrink: 0;
  }
</style>
