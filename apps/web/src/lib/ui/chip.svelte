<script lang="ts">
  import type { Snippet } from 'svelte'

  type Props = {
    children: Snippet
  }

  let { children }: Props = $props()
</script>

<ui-chip>{@render children()}</ui-chip>

<style>
  ui-chip {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    gap: var(--space-3xs);
    padding: 0.125rem 0.5rem;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--text-2);
    white-space: nowrap;
    background: var(--surface-3);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    box-shadow: inset 0 1px 0 var(--highlight);

    @media (width >= 40rem) {
      font-size: 0.8125rem;
    }
  }
</style>
