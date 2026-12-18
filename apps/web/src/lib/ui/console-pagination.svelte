<script lang="ts">
  import { IconCaretRight } from '$lib/icons'

  interface Props {
    page: number
    totalPages: number
    startRank: number
    endRank: number
    totalItems: number
    canGoNext: boolean
    loadingNext?: boolean
    onPageChange: (nextPage: number) => void
  }

  let {
    page,
    totalPages,
    startRank,
    endRank,
    totalItems,
    canGoNext,
    loadingNext = false,
    onPageChange,
  }: Props = $props()

  const visiblePages = $derived.by(() => {
    const pages: number[] = []
    const windowSize = 5
    const half = Math.floor(windowSize / 2)
    let start = Math.max(1, page - half)
    const end = Math.min(totalPages, start + windowSize - 1)
    start = Math.max(1, end - windowSize + 1)
    for (let i = start; i <= end; i++) pages.push(i)
    return pages
  })
</script>

<nav class="console-pagination" aria-label="Scoreboard pages">
  <page-readout>
    <span class="ui-chrome-label">SECTOR</span>
    <strong>
      {startRank.toLocaleString()}&ndash;{endRank.toLocaleString()}
    </strong>
    <span>of {totalItems.toLocaleString()}</span>
  </page-readout>

  <page-controls>
    <button
      type="button"
      class="page-step"
      disabled={page <= 1}
      aria-label="Previous page"
      onclick={() => onPageChange(page - 1)}
    >
      <IconCaretRight data-dir="prev" aria-hidden="true" />
      <span>PREV</span>
    </button>

    <page-slots>
      {#each visiblePages as slot (slot)}
        <button
          type="button"
          class="page-slot"
          data-active={slot === page ? '' : undefined}
          aria-current={slot === page ? 'page' : undefined}
          aria-label="Page {slot}"
          onclick={() => onPageChange(slot)}
        >
          {slot}
        </button>
      {/each}
    </page-slots>

    <button
      type="button"
      class="page-step"
      disabled={!canGoNext || loadingNext}
      aria-label="Next page"
      onclick={() => onPageChange(page + 1)}
    >
      <span>{loadingNext ? 'SYNC…' : 'NEXT'}</span>
      <IconCaretRight aria-hidden="true" />
    </button>
  </page-controls>
</nav>

<style>
  .console-pagination {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem 1rem;
    padding: 0.625rem 0.875rem;
    background: var(--surface-gradient-1);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-xl);
    box-shadow: var(--bevel-panel);
  }

  page-readout {
    display: inline-flex;
    align-items: baseline;
    gap: 0.5rem;
    font-family: var(--font-mono);
    font-size: 0.8125rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-3);

    strong {
      color: var(--text-1);
    }
  }

  page-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.375rem;
  }

  page-slots {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    min-inline-size: 2.75rem;
    min-block-size: 2.75rem;
    padding-inline: 0.625rem;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-2);
    background: var(--surface-gradient-2);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--bevel-button);
    cursor: pointer;
    transition:
      transform var(--motion-fast) var(--ease-press),
      border-color var(--motion-fast) var(--ease-spring),
      color var(--motion-fast) var(--ease-spring),
      background var(--motion-fast) var(--ease-spring);

    :global(svg) {
      inline-size: 0.875rem;
      block-size: 0.875rem;

      &[data-dir='prev'] {
        transform: rotate(180deg);
      }
    }

    &:hover:not(:disabled) {
      color: var(--text-1);
      border-color: var(--border-strong);
    }

    &:active:not(:disabled) {
      transform: translateY(1px);
      box-shadow: var(--bevel-button-pressed);
    }

    &[data-active] {
      color: var(--accent-ink);
      font-weight: var(--font-weight-semibold);
      background: linear-gradient(180deg, var(--accent-hover), var(--accent));
      border-color: transparent;
      box-shadow:
        inset 0 1px 0 rgb(255 255 255 / 0.45),
        0 0 16px -4px var(--accent-glow);
    }

    &:disabled {
      opacity: 0.42;
      cursor: not-allowed;
      box-shadow: var(--bevel-inset);
    }

    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
      box-shadow: var(--bevel-button), var(--focus-ring-glow);
    }
  }
</style>
