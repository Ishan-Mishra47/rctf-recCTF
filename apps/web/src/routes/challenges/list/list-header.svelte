<script lang="ts">
  import { mergeProps } from '@zag-js/svelte'
  import {
    IconArrowsInLineVertical,
    IconEye,
    IconEyeClosed,
    IconSearch,
  } from '$lib/icons'
  import Tooltip from '$lib/ui/tooltip.svelte'

  interface Props {
    pointsEarned: number
    pointsTotal: number
    solvedCount: number
    totalCount: number
    searchQuery: string
    hideSolved: boolean
    anyOpen: boolean
    onSearchChange: (value: string) => void
    onToggleHideSolved: () => void
    onToggleCollapse: () => void
  }

  let {
    pointsEarned,
    pointsTotal,
    solvedCount,
    totalCount,
    searchQuery,
    hideSolved,
    anyOpen,
    onSearchChange,
    onToggleHideSolved,
    onToggleCollapse,
  }: Props = $props()
</script>

<challenges-list-header>
  <list-stats>
    <span data-part="points">
      <strong>{pointsEarned.toLocaleString()}</strong>
      / {pointsTotal.toLocaleString()} pts
    </span>
    <span data-part="solved">
      <strong>{solvedCount.toLocaleString()}</strong>
      / {totalCount.toLocaleString()} solved
    </span>
  </list-stats>

  <list-controls>
    <search-box>
      <IconSearch />
      <input
        type="search"
        value={searchQuery}
        oninput={event => onSearchChange(event.currentTarget.value)}
        placeholder="Search challenges..."
        aria-label="Search challenges"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
      />
    </search-box>

    <toggle-group>
      <Tooltip label={hideSolved ? 'Show solved' : 'Hide solved'}>
        {#snippet children({ props })}
          <button
            {...mergeProps(props, { onclick: onToggleHideSolved })}
            type="button"
            data-slot="hide-solved"
            data-active={hideSolved || undefined}
            aria-pressed={hideSolved}
            aria-label={hideSolved
              ? 'Show solved challenges'
              : 'Hide solved challenges'}
          >
            {#if hideSolved}
              <IconEyeClosed />
            {:else}
              <IconEye />
            {/if}
          </button>
        {/snippet}
      </Tooltip>

      <Tooltip label={anyOpen ? 'Collapse all' : 'Expand all'}>
        {#snippet children({ props })}
          <button
            {...mergeProps(props, { onclick: onToggleCollapse })}
            type="button"
            data-slot="collapse"
            data-active={!anyOpen || undefined}
            aria-label={anyOpen
              ? 'Collapse all categories'
              : 'Expand all categories'}
          >
            <IconArrowsInLineVertical />
          </button>
        {/snippet}
      </Tooltip>
    </toggle-group>
  </list-controls>
</challenges-list-header>

<style>
  challenges-list-header {
    display: flex;
    flex-shrink: 0;
    flex-direction: column;
    gap: 0.5rem;
    padding-block: 0.75rem 0.625rem;
  }

  list-stats {
    display: flex;
    justify-content: space-between;
    padding-inline: 1.375rem;
    font-family: var(--font-mono);
    font-size: var(--step--2);
    color: var(--text-3);
    white-space: nowrap;
    font-variant-numeric: tabular-nums;

    strong {
      color: var(--text-1);
      font-weight: var(--font-weight-medium);
    }
  }

  list-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
    padding-inline: 1.25rem;
  }

  toggle-group {
    display: flex;
    gap: 0.375rem;
    inline-size: 100%;

    @container challenges-list (width >= 24rem) {
      inline-size: auto;
    }
  }

  search-box {
    display: flex;
    flex: 1;
    align-items: center;
    gap: var(--space-2xs);
    min-inline-size: 0;
    block-size: 2.5rem;
    padding-inline: 0.75rem;
    color: var(--text-3);
    background: var(--surface-inset);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--bevel-inset);

    &:focus-within {
      border-color: color-mix(in srgb, var(--arcade-lavender) 65.0%, transparent);
      box-shadow: var(--bevel-inset), var(--focus-ring-glow);
    }

    :global(svg) {
      flex-shrink: 0;
      color: var(--text-3);
    }
  }

  input {
    inline-size: 100%;
    min-inline-size: 0;
    font-size: var(--step--1);
    background: transparent;
    border: none;
    color: var(--text-1);
    outline: none;

    &::placeholder {
      color: var(--text-3);
      opacity: 0.72;
    }
  }

  button {
    display: inline-flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    block-size: 2.5rem;
    padding-inline: 0.875rem;
    color: var(--text-2);
    background: var(--surface-gradient-2);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--bevel-button);
    cursor: pointer;
    transition:
      transform var(--motion-fast) var(--ease-press),
      background var(--motion-fast) var(--ease-spring),
      border-color var(--motion-fast) var(--ease-spring);

    @container challenges-list (width >= 24rem) {
      flex: initial;
    }

    :global(svg) {
      font-size: 1.125rem;
    }

    &:hover {
      color: var(--text-1);
      border-color: var(--border-strong);
    }

    &:active {
      transform: translateY(1.5px);
      box-shadow: var(--bevel-button-pressed);
    }

    &[data-active] {
      color: var(--accent);
      background: var(--accent-soft);
      border-color: color-mix(in srgb, var(--arcade-lavender) 36.0%, transparent);
      box-shadow:
        inset 0 1px 0 var(--highlight),
        0 0 14px -5px var(--accent-glow);
    }

    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      &:active {
        transform: none;
      }
    }
  }
</style>
