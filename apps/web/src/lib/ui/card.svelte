<script lang="ts">
  import type { Snippet } from 'svelte'

  type Props = {
    title?: string
    description?: string
    children: Snippet
  }

  let { title, description, children }: Props = $props()
</script>

<ui-card>
  <card-tick data-corner="tl" aria-hidden="true"></card-tick>
  <card-tick data-corner="tr" aria-hidden="true"></card-tick>
  {#if title || description}
    <card-header>
      {#if title}
        <card-title>{title}</card-title>
      {/if}
      {#if description}
        <card-description>{description}</card-description>
      {/if}
    </card-header>
  {/if}
  {@render children()}
</ui-card>

<style>
  ui-card {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    gap: var(--space-s);
    padding: var(--space-s-m);
    background: var(--surface-gradient-1);
    border: 1px solid var(--cabinet-edge, var(--border-subtle));
    border-radius: 0.58rem;
    box-shadow:
      var(--bevel-panel),
      0 0.6rem 1.6rem rgb(55 60 50 / 0.07);
  }

  ui-card::after {
    content: '';
    position: absolute;
    z-index: -1;
    inset: 0.3rem;
    border: 1px solid color-mix(in srgb, var(--cabinet-edge) 58%, transparent);
    border-radius: 0.46rem;
    pointer-events: none;
  }

  ui-card::before {
    content: '';
    position: absolute;
    inset-block-start: 1rem;
    inset-inline-end: 1rem;
    inline-size: 3.1rem;
    block-size: 0.42rem;
    border-radius: 999px;
    background: repeating-linear-gradient(
      90deg,
      color-mix(in srgb, var(--text-4) 48%, transparent) 0 1px,
      transparent 1px 4px
    );
    opacity: 0.55;
    pointer-events: none;
  }

  card-tick {
    position: absolute;
    inline-size: 6px;
    block-size: 6px;
    pointer-events: none;
    border-color: color-mix(in srgb, var(--arcade-cyan) 36%, transparent);
    filter: none;

    &[data-corner='tl'] {
      inset-block-start: 7px;
      inset-inline-start: 7px;
      border-block-start: 1px solid;
      border-inline-start: 1px solid;
    }

    &[data-corner='tr'] {
      inset-block-start: 7px;
      inset-inline-end: 7px;
      border-block-start: 1px solid;
      border-inline-end: 1px solid;
    }
  }

  card-header {
    display: flex;
    flex-direction: column;
    gap: var(--space-3xs);
    padding-block-end: var(--space-2xs);
    border-block-end: 1px solid var(--border-subtle);
  }

  card-title {
    display: block;
    font-family: var(--font-display);
    font-size: var(--step-1);
    font-weight: var(--font-weight-semibold);
    letter-spacing: -0.015em;
    color: var(--text-1);
  }

  card-description {
    display: block;
    font-size: var(--step--1);
    color: var(--text-3);
  }
</style>
