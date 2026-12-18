<script lang="ts">
  import { mergeProps } from '@zag-js/svelte'
  import { IconPushPin, IconSmiley } from '$lib/icons'
  import Tooltip from '$lib/ui/tooltip.svelte'
  import type { Component } from 'svelte'

  interface Props {
    showTop3Context: boolean
    showSelfContext: boolean
    onToggleTop3: () => void
    onToggleSelf: () => void
  }

  let { showTop3Context, showSelfContext, onToggleTop3, onToggleSelf }: Props =
    $props()
</script>

{#snippet pinToggle(
  label: string,
  Icon: Component,
  active: boolean,
  onclick: () => void
)}
  <Tooltip {label}>
    {#snippet children({ props })}
      <button
        {...mergeProps(props, { onclick })}
        type="button"
        aria-label={label}
        aria-pressed={active}
        data-active={active ? '' : undefined}
      >
        <Icon />
      </button>
    {/snippet}
  </Tooltip>
{/snippet}

<graph-controls>
  {@render pinToggle(
    'Pin top 3 to graph',
    IconPushPin,
    showTop3Context,
    onToggleTop3
  )}
  {@render pinToggle(
    'Pin self to graph',
    IconSmiley,
    showSelfContext,
    onToggleSelf
  )}
</graph-controls>

<style>
  graph-controls {
    display: flex;
    gap: var(--space-3xs);
  }

  button {
    display: flex;
    align-items: center;
    justify-content: center;
    inline-size: 1.875rem;
    block-size: 1.875rem;
    padding: 0;
    font-size: 0.875rem;
    color: var(--text-3);
    background: var(--surface-gradient-2);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--bevel-button);
    cursor: pointer;
    transition:
      color var(--motion-fast) var(--ease-spring),
      background var(--motion-fast) var(--ease-spring),
      border-color var(--motion-fast) var(--ease-spring);

    &:hover {
      color: var(--text-1);
      border-color: var(--border-strong);
    }

    &[data-active] {
      color: var(--accent);
      background: var(--accent-soft);
      border-color: color-mix(in srgb, var(--arcade-lavender) 40.0%, transparent);
    }
  }
</style>
