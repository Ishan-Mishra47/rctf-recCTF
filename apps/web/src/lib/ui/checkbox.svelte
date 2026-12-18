<script lang="ts">
  import { IconCheck } from '$lib/icons'
  import type { Snippet } from 'svelte'
  import type { HTMLInputAttributes } from 'svelte/elements'

  type Props = Omit<HTMLInputAttributes, 'type' | 'checked'> & {
    checked?: boolean
    children?: Snippet
  }

  let { checked = $bindable(false), children, ...rest }: Props = $props()
</script>

{#snippet control()}
  <check-control>
    <input type="checkbox" bind:checked {...rest} />
    <check-box aria-hidden="true"><IconCheck /></check-box>
  </check-control>
{/snippet}

{#if children}
  <label>
    {@render control()}
    {@render children()}
  </label>
{:else}
  {@render control()}
{/if}

<style>
  label {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2xs);
    min-block-size: 1.75rem;
    cursor: pointer;
    color: var(--text-2);
  }

  check-control {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
  }

  input {
    position: absolute;
    inset: 0;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }

  check-box {
    display: flex;
    align-items: center;
    justify-content: center;
    inline-size: 1.125rem;
    block-size: 1.125rem;
    color: var(--accent-ink);
    background: var(--surface-inset);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-xs);
    box-shadow: var(--bevel-inset);
    pointer-events: none;
    transition:
      background var(--motion-fast) var(--ease-spring),
      border-color var(--motion-fast) var(--ease-spring),
      box-shadow var(--motion-fast) var(--ease-spring);

    :global(svg) {
      inline-size: 0.75rem;
      block-size: 0.75rem;
      opacity: 0;
      transition: opacity var(--motion-fast) var(--ease-spring);
    }
  }

  input:checked + check-box {
    background: var(--accent);
    border-color: var(--accent-hover);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.45),
      0 0 10px -2px var(--accent-glow);

    :global(svg) {
      opacity: 1;
    }
  }

  input:focus-visible + check-box {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
    box-shadow: var(--focus-ring-glow);
  }

  input:disabled {
    cursor: default;
  }

  input:disabled + check-box {
    opacity: 0.5;
  }
</style>
