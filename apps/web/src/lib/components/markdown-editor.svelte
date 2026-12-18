<script lang="ts">
  import CodeEditor from '$lib/components/code-editor.svelte'
  import Markdown from '$lib/components/markdown.svelte'

  interface Props {
    value: string
    disabled?: boolean
    rows?: number
    placeholder?: string
    label?: string
    invalid?: boolean
    oninput: (value: string) => void
    onblur?: () => void
  }

  let {
    value,
    disabled = false,
    rows = 12,
    placeholder,
    label,
    invalid = false,
    oninput,
    onblur,
  }: Props = $props()

  const id = $props.id()
  let mode = $state<'edit' | 'preview'>('edit')
  const modes = [
    { value: 'edit', label: 'Edit' },
    { value: 'preview', label: 'Preview' },
  ] as const
</script>

<markdown-editor>
  <editor-modes role="tablist" aria-label="Markdown editor mode">
    {#each modes as item (item.value)}
      <button
        type="button"
        role="tab"
        id="{id}-tab-{item.value}"
        aria-controls="{id}-panel-{item.value}"
        aria-selected={mode === item.value}
        data-selected={mode === item.value || undefined}
        onclick={() => (mode = item.value)}
      >
        {item.label}
      </button>
    {/each}
  </editor-modes>

  <editor-panel
    role="tabpanel"
    id="{id}-panel-{mode}"
    aria-labelledby="{id}-tab-{mode}"
  >
    <editor-edit hidden={mode !== 'edit' || undefined}>
      <CodeEditor
        language="markdown"
        wrap
        {value}
        {disabled}
        {rows}
        {placeholder}
        {label}
        {invalid}
        {oninput}
        {onblur}
      />
    </editor-edit>
    {#if mode === 'preview'}
      <editor-preview>
        {#if value}
          <Markdown content={value} />
        {:else}
          <p data-empty>Nothing to preview.</p>
        {/if}
      </editor-preview>
    {/if}
  </editor-panel>
</markdown-editor>

<style>
  markdown-editor {
    display: flex;
    flex-direction: column;
    gap: var(--space-3xs);
  }

  editor-modes {
    display: flex;
    gap: 0.25rem;

    button {
      padding: 0.375rem 0.75rem;
      font-family: var(--font-display);
      font-size: var(--step--2);
      font-weight: var(--font-weight-medium);
      color: var(--text-3);
      background: var(--surface-1);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      cursor: pointer;

      &:hover {
        color: var(--text-1);
      }

      &[data-selected] {
        color: var(--accent);
        background: var(--accent-soft);
        border-color: color-mix(
          in srgb,
          var(--arcade-lavender) 30%,
          transparent
        );
      }

      &:focus-visible {
        outline: 2px solid var(--accent);
        outline-offset: 2px;
      }
    }
  }

  editor-panel {
    display: block;

    &:focus-visible {
      outline: none;
    }
  }

  editor-edit {
    display: block;
  }

  editor-preview {
    display: block;
    min-block-size: 4.5rem;
    padding: 1rem;
    background: var(--surface-2);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--bevel-surface);

    p[data-empty] {
      margin: 0;
      font-size: var(--step--1);
      color: var(--text-3);
    }
  }
</style>
