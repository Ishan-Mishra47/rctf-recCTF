<script lang="ts" module>
  export type ComboboxItem = {
    value: string
    label: string
    disabled?: boolean
  }
</script>

<script lang="ts" generics="T extends ComboboxItem">
  import * as combobox from '@zag-js/combobox'
  import { normalizeProps, useMachine } from '@zag-js/svelte'
  import { IconCaretDown } from '$lib/icons'
  import Portal from '$lib/ui/portal.svelte'
  import type { Snippet } from 'svelte'

  type Props = {
    items: T[]
    value?: string | null
    onValueChange?: (value: string | null) => void
    placeholder?: string
    label?: string
    id?: string
    describedBy?: string
    emptyText?: string
    disabled?: boolean
    item: Snippet<[{ item: T; selected: boolean }]>
    prefix?: Snippet
  }

  let {
    items,
    value = $bindable(null),
    onValueChange,
    placeholder,
    label,
    id: fieldId,
    describedBy,
    emptyText = 'No results',
    disabled = false,
    item,
    prefix,
  }: Props = $props()

  let filterText = $state('')
  const filtered = $derived(
    filterText
      ? items.filter(entry =>
          entry.label.toLowerCase().includes(filterText.toLowerCase())
        )
      : items
  )
  const collection = $derived(
    combobox.collection({
      items: filtered,
      itemToValue: entry => entry.value,
      itemToString: entry => entry.label,
      isItemDisabled: entry => entry.disabled ?? false,
    })
  )

  const machineId = $props.id()
  const service = useMachine(combobox.machine, () => ({
    id: machineId,
    ids: fieldId ? { input: fieldId } : undefined,
    collection,
    value: value ? [value] : [],
    placeholder,
    disabled,
    openOnClick: true,
    positioning: { placement: 'bottom-start' as const, sameWidth: true },
    onOpenChange(details: { open: boolean }) {
      if (details.open) filterText = ''
    },
    onInputValueChange(details: combobox.InputValueChangeDetails) {
      if (details.reason === 'input-change') filterText = details.inputValue
    },
    onValueChange(details: combobox.ValueChangeDetails<T>) {
      const next = details.value[0] ?? null
      value = next
      onValueChange?.(next)
    },
  }))
  const api = $derived(combobox.connect(service, normalizeProps))

  const inputProps = $derived({
    ...api.getInputProps(),
    'aria-label': label,
    'aria-describedby': describedBy,
  } as Record<string, unknown>)
</script>

<div {...api.getRootProps()}>
  <div {...api.getControlProps()}>
    {#if prefix}
      <combobox-prefix aria-hidden="true">{@render prefix()}</combobox-prefix>
    {/if}
    <input {...inputProps} data-has-prefix={prefix ? '' : undefined} />
    <button
      {...api.getTriggerProps()}
      type="button"
      aria-label="Toggle options"
    >
      <IconCaretDown />
    </button>
  </div>
</div>

<Portal>
  <div {...api.getPositionerProps()}>
    <div {...api.getContentProps()}>
      {#each filtered as entry (entry.value)}
        {@const state = api.getItemState({ item: entry })}
        <div {...api.getItemProps({ item: entry })}>
          {@render item({ item: entry, selected: state.selected })}
        </div>
      {:else}
        <combobox-empty>{emptyText}</combobox-empty>
      {/each}
    </div>
  </div>
</Portal>

<style>
  [data-part='control'] {
    position: relative;
    display: flex;
    align-items: center;
    inline-size: 100%;
  }

  [data-part='input'] {
    inline-size: 100%;
    block-size: 2.5rem;
    padding-inline: var(--space-xs) 2.5rem;
    font-size: var(--step--1);
    color: var(--text-1);
    background: var(--surface-inset);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--bevel-inset);
    transition:
      border-color var(--motion-fast) var(--ease-spring),
      box-shadow var(--motion-fast) var(--ease-spring);

    &[data-has-prefix] {
      padding-inline-start: 2.5rem;
    }

    &:focus,
    &:focus-visible {
      outline: none;
      border-color: color-mix(in srgb, var(--arcade-lavender) 65.0%, transparent);
      box-shadow: var(--bevel-inset), var(--focus-ring-glow);
    }
  }

  combobox-prefix {
    position: absolute;
    inset-inline-start: var(--space-xs);
    z-index: 1;
    display: flex;
    align-items: center;
    pointer-events: none;
  }

  [data-part='trigger'] {
    position: absolute;
    inset-inline-end: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    inline-size: 2.5rem;
    block-size: 2.5rem;
    color: var(--text-3);
    cursor: pointer;

    :global(svg) {
      inline-size: 1em;
      block-size: 1em;
    }
  }

  [data-part='content'] {
    z-index: var(--layer-popover);
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    max-block-size: min(18rem, var(--available-height, 18rem));
    overflow-y: auto;
    overscroll-behavior: none;
    padding: 0.375rem;
    background: var(--surface-gradient-2);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-lg);
    box-shadow: var(--bevel-panel), var(--shadow-hi);

    &:focus-visible {
      outline: none;
    }
  }

  [data-part='item'] {
    display: flex;
    align-items: center;
    gap: var(--space-2xs);
    padding: 0.45rem 0.625rem;
    font-size: var(--step--1);
    color: var(--text-2);
    cursor: pointer;
    border-radius: var(--radius-sm);

    &[data-highlighted] {
      color: var(--text-1);
      background: var(--surface-3);
    }

    &[data-disabled] {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }

  combobox-empty {
    display: block;
    padding: 0.5rem;
    color: var(--text-3);
    font-size: var(--step--1);
    text-align: center;
  }
</style>
