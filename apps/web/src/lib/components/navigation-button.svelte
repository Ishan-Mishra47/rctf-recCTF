<script lang="ts">
  import { page } from '$app/state'
  import type { Component } from 'svelte'

  type Props = {
    href?: string
    activePath?: string
    label: string
    icon: Component
    [key: string]: unknown
  }

  let { href, activePath, label, icon: Icon, ...rest }: Props = $props()

  const active = $derived.by(() => {
    if (!activePath) return false
    if (activePath === '/') return page.url.pathname === '/'
    return page.url.pathname.startsWith(activePath)
  })
</script>

{#if href}
  <a
    {href}
    aria-label={label}
    aria-current={active ? 'page' : undefined}
    data-active={active ? '' : undefined}
    {...rest}
  >
    <Icon />
  </a>
{:else}
  <button
    type="button"
    aria-label={label}
    data-active={active ? '' : undefined}
    {...rest}
  >
    <Icon />
  </button>
{/if}

<style>
  a,
  button {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    inline-size: 2.75rem;
    block-size: 2.375rem;
    font-size: 1.25rem;
    color: var(--text-3);
    background: transparent;
    border: 1px solid transparent;
    border-radius: var(--radius-md);
    cursor: pointer;
    transition:
      color var(--motion-fast) var(--ease-spring),
      background var(--motion-fast) var(--ease-spring),
      border-color var(--motion-fast) var(--ease-spring),
      box-shadow var(--motion-fast) var(--ease-spring),
      transform var(--motion-fast) var(--ease-press);

    &:hover {
      color: var(--text-1);
      background: var(--surface-2);
      border-color: var(--border-subtle);
    }

    &:active {
      transform: translateY(1px);
    }

    &[data-active] {
      color: var(--accent);
      background: var(--surface-gradient-2);
      border-color: color-mix(in srgb, var(--arcade-lavender) 28.0%, transparent);
      box-shadow:
        inset 0 1px 0 var(--highlight-strong),
        0 0 16px -6px var(--accent-glow);

      &::after {
        content: '';
        position: absolute;
        inset-inline: 0.625rem;
        inset-block-end: 3px;
        block-size: 2px;
        border-radius: var(--radius-full);
        background: var(--accent);
        box-shadow: 0 0 8px var(--accent-glow);
      }
    }

    :global(svg) {
      flex-shrink: 0;
    }

    @media (prefers-reduced-motion: reduce) {
      &:active {
        transform: none;
      }
    }
  }
</style>
