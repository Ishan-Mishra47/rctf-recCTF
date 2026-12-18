<script lang="ts">
  import type { Component } from 'svelte'

  type Props = {
    icon?: Component
    title: string
    subtitle?: string
  }

  let { icon: Icon, title, subtitle }: Props = $props()
</script>

<empty-state>
  {#if Icon}
    <empty-icon aria-hidden="true"><Icon /></empty-icon>
  {/if}
  <span data-part="title">{title}</span>
  {#if subtitle}
    <span data-part="subtitle">{subtitle}</span>
  {/if}
</empty-state>

<style>
  empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-2xs);
    max-inline-size: 24rem;
    margin-inline: auto;
    padding: var(--space-xl) var(--space-s);
    text-align: center;
  }

  empty-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    inline-size: 3rem;
    block-size: 3rem;
    margin-block-end: var(--space-3xs);
    background: var(--surface-2);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    box-shadow: var(--bevel-surface);

    :global(svg) {
      font-size: 1.5rem;
      color: var(--text-3);
    }
  }

  [data-part='title'] {
    font-family: var(--font-display);
    font-weight: var(--font-weight-medium);
    color: var(--text-2);
  }

  [data-part='subtitle'] {
    font-size: var(--step--1);
    color: var(--text-3);
  }
</style>
