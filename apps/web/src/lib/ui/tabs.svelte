<script lang="ts">
  import { normalizeProps, useMachine } from '@zag-js/svelte'
  import * as tabs from '@zag-js/tabs'
  import type { Component, Snippet } from 'svelte'

  type Tab = {
    value: string
    label: string
    count?: number
    icon?: Component
    invalid?: boolean
  }

  type Props = {
    value?: string | null
    onValueChange?: (value: string) => void
    tabs: Tab[]
    content: Snippet<[{ value: string }]>
  }

  let {
    value = $bindable(null),
    onValueChange,
    tabs: items,
    content,
  }: Props = $props()

  const id = $props.id()
  const service = useMachine(tabs.machine, () => ({
    id,
    value,
    onValueChange(details: { value: string }) {
      value = details.value
      onValueChange?.(details.value)
    },
  }))
  const api = $derived(tabs.connect(service, normalizeProps))
</script>

<div {...api.getRootProps()}>
  <div {...api.getListProps()}>
    {#each items as tab (tab.value)}
      <button
        {...api.getTriggerProps({ value: tab.value })}
        data-invalid={tab.invalid ? '' : undefined}
      >
        {#if tab.icon}
          <tab.icon data-slot="tab-icon" />
        {/if}
        {tab.label}{#if tab.count !== undefined}<tab-count
            >({tab.count})</tab-count
          >{/if}{#if tab.invalid}<tab-invalid aria-hidden="true"
          ></tab-invalid>{/if}
      </button>
    {/each}
  </div>
  {#each items as tab (tab.value)}
    <div {...api.getContentProps({ value: tab.value })}>
      {@render content({ value: tab.value })}
    </div>
  {/each}
</div>

<style>
  [data-part='list'] {
    display: flex;
    gap: 0.25rem;
    border-block-end: 1px solid var(--border-subtle);
  }

  [data-part='trigger'] {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.5rem 1rem;
    font-family: var(--font-display);
    font-size: var(--step--1);
    font-weight: var(--font-weight-medium);
    color: var(--text-3);
    white-space: nowrap;
    cursor: pointer;
    border-radius: var(--radius-md) var(--radius-md) 0 0;
    border: 1px solid transparent;
    border-block-end: none;
    transition:
      color var(--motion-fast) var(--ease-spring),
      background var(--motion-fast) var(--ease-spring);

    &:hover {
      color: var(--text-1);
      background: rgb(238 242 255 / 0.04);
    }

    &[data-selected] {
      color: var(--text-1);
      background: var(--surface-2);
      border-color: var(--border-subtle);
      box-shadow: inset 0 1px 0 var(--highlight);

      &::after {
        content: '';
        position: absolute;
        inset-inline: 0.625rem;
        inset-block-end: -1px;
        block-size: 2px;
        border-radius: var(--radius-full);
        background: var(--accent);
        box-shadow: 0 0 10px var(--accent-glow);
      }
    }

    :global([data-slot='tab-icon']) {
      flex-shrink: 0;
      font-size: 1rem;
    }
  }

  tab-count {
    font-family: var(--font-mono);
    font-size: 0.75em;
    color: var(--text-3);
  }

  tab-invalid {
    display: inline-block;
    inline-size: 0.375rem;
    block-size: 0.375rem;
    border-radius: var(--radius-full);
    background: var(--error);
    box-shadow: 0 0 6px var(--error-glow);
  }

  [data-part='content'] {
    &:focus-visible {
      outline: none;
    }
  }
</style>
