<script lang="ts">
  import type { Snippet } from 'svelte'

  type Props = {
    title: string
    flush?: boolean
    children: Snippet
  }

  let { title, flush = false, children }: Props = $props()
</script>

<ui-section>
  <section-header>
    <span class="ui-chrome-label">{title}</span>
    <section-marker aria-hidden="true"></section-marker>
  </section-header>
  <section-content data-flush={flush || undefined}
    >{@render children()}</section-content
  >
</ui-section>

<style>
  ui-section {
    display: block;
    overflow: clip;
    background: var(--surface-1);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    box-shadow: var(--bevel-surface), var(--shadow-lo);
  }

  section-header {
    display: flex;
    gap: var(--space-2xs);
    align-items: center;
    justify-content: space-between;
    padding: 0.5rem 1rem;
    background: var(--surface-gradient-2);
    border-block-end: 1px solid var(--border-subtle);
    box-shadow: inset 0 1px 0 var(--highlight);
  }

  section-marker {
    inline-size: 5px;
    block-size: 5px;
    border-radius: 1px;
    background: color-mix(in srgb, var(--arcade-lavender) 35.0%, transparent);
    box-shadow: 0 0 8px var(--accent-glow);
  }

  section-content {
    display: block;
    padding: 0.75rem 1rem;

    &[data-flush] {
      padding: 0;
    }
  }
</style>
