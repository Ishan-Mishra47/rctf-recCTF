<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements'

  type Props = HTMLInputAttributes

  let { value = $bindable(), ...rest }: Props = $props()
</script>

<input bind:value {...rest} />

<style>
  input {
    display: block;
    inline-size: 100%;
    block-size: 2.5rem;
    padding-inline: var(--space-xs);
    font-size: var(--step--1);
    color: var(--text-1);
    background: var(--surface-inset);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--bevel-inset);
    transition:
      border-color var(--motion-fast) var(--ease-spring),
      box-shadow var(--motion-fast) var(--ease-spring),
      background var(--motion-fast) var(--ease-spring);

    &::placeholder {
      color: var(--text-3);
      opacity: 0.72;
    }

    &:hover:not(:disabled, :focus) {
      border-color: var(--border-strong);
    }

    &:focus,
    &:focus-visible {
      outline: none;
      border-color: color-mix(in srgb, var(--arcade-lavender) 65.0%, transparent);
      box-shadow: var(--bevel-inset), var(--focus-ring-glow);
    }

    &[aria-invalid='true'] {
      border-color: color-mix(in srgb, var(--arcade-pink) 65.0%, transparent);
      box-shadow:
        var(--bevel-inset),
        0 0 0 3px var(--error-glow);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    @media (pointer: coarse) {
      min-block-size: 2.75rem;
    }
  }
</style>
