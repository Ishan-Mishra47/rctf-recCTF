<script lang="ts">
  import { IconCaretDown } from '$lib/icons'
  import Menu, { type MenuItem } from '$lib/ui/menu.svelte'

  type Props = {
    items: MenuItem[]
    selectedLabel: string
    describedBy?: string | undefined
    disabled?: boolean
  }

  let { items, selectedLabel, describedBy, disabled = false }: Props = $props()
</script>

<Menu label="Select division" {items} placement="bottom-start" sameWidth>
  {#snippet trigger({ props })}
    <button {...props} type="button" aria-describedby={describedBy} {disabled}>
      <span>{selectedLabel}</span>
      <IconCaretDown aria-hidden="true" />
    </button>
  {/snippet}
</Menu>

<style>
  button {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3xs);
    inline-size: 100%;
    block-size: 2.5rem;
    padding-inline: var(--space-xs);
    font-size: var(--step--1);
    color: var(--text-1);
    background: var(--surface-inset);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--bevel-inset);
    cursor: pointer;

    span {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    :global(svg) {
      flex-shrink: 0;
      opacity: 0.65;
    }

    &:hover {
      border-color: var(--border-strong);
    }

    &[data-state='open'] {
      border-color: color-mix(in srgb, var(--arcade-lavender) 65.0%, transparent);
      box-shadow: var(--bevel-inset), var(--focus-ring-glow);
    }

    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
      box-shadow: var(--focus-ring-glow);
    }

    &:disabled {
      pointer-events: none;
      opacity: 0.5;
    }
  }
</style>
