<script lang="ts">
  import type { Snippet } from 'svelte'
  import type {
    HTMLAnchorAttributes,
    HTMLButtonAttributes,
  } from 'svelte/elements'

  type BaseProps = {
    variant?:
      | 'default'
      | 'destructive'
      | 'outline'
      | 'secondary'
      | 'ghost'
      | 'link'
    size?: 'default' | 'sm' | 'lg' | 'icon' | 'icon-sm' | 'icon-lg'
    disabled?: boolean
    children?: Snippet
  }

  type AnchorProps = Omit<HTMLAnchorAttributes, 'href'> & { href: string }
  type ButtonProps = HTMLButtonAttributes & { href?: undefined }

  type Props = BaseProps & (AnchorProps | ButtonProps)

  let {
    variant = 'default',
    size = 'default',
    disabled,
    children,
    ...rest
  }: Props = $props()
</script>

{#if rest.href !== undefined}
  {@const { href, ...anchorRest } = rest as AnchorProps}
  <a
    data-variant={variant}
    data-size={size}
    href={disabled ? undefined : href}
    aria-disabled={disabled || undefined}
    role={disabled ? 'link' : undefined}
    tabindex={disabled ? -1 : undefined}
    {...anchorRest}
  >
    {@render children?.()}
  </a>
{:else}
  {@const { type = 'button', ...buttonRest } = rest as Omit<
    ButtonProps,
    'href'
  >}
  <button
    data-variant={variant}
    data-size={size}
    {type}
    {disabled}
    {...buttonRest}
  >
    {@render children?.()}
  </button>
{/if}

<style>
  a,
  button {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    gap: var(--space-2xs);
    block-size: 2.375rem;
    padding-inline: var(--space-s);
    font-family: var(--font-display);
    font-size: var(--step--1);
    font-weight: var(--font-weight-medium);
    letter-spacing: 0.01em;
    color: var(--text-1);
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;
    border-radius: var(--radius-md);
    border: 1px solid transparent;
    transition:
      transform var(--motion-fast) var(--ease-press),
      box-shadow var(--motion-fast) var(--ease-spring),
      background var(--motion-fast) var(--ease-spring),
      border-color var(--motion-fast) var(--ease-spring),
      color var(--motion-fast) var(--ease-spring);

    :global(svg) {
      inline-size: 1em;
      block-size: 1em;
      flex-shrink: 0;
      pointer-events: none;
    }

    &[data-size='sm'] {
      block-size: 2rem;
      padding-inline: var(--space-xs);
      font-size: var(--step--2);
    }

    &[data-size='lg'] {
      block-size: 2.75rem;
      padding-inline: var(--space-m);
    }

    &[data-size='icon'] {
      inline-size: 2.375rem;
      padding-inline: 0;
    }

    &[data-size='icon-sm'] {
      inline-size: 2rem;
      block-size: 2rem;
      padding-inline: 0;
    }

    &[data-size='icon-lg'] {
      inline-size: 2.75rem;
      block-size: 2.75rem;
      padding-inline: 0;
    }

    @media (pointer: coarse) {
      min-block-size: 2.75rem;

      &[data-size='icon'],
      &[data-size='icon-sm'] {
        min-inline-size: 2.75rem;
      }
    }

    &[data-variant='default'] {
      color: var(--accent);
      background: linear-gradient(
        180deg,
        color-mix(in srgb, var(--arcade-lavender) 22%, transparent) 0%,
        color-mix(in srgb, var(--arcade-lavender) 13%, transparent) 100%
      );
      border-color: color-mix(in srgb, var(--arcade-lavender) 34%, transparent);
      box-shadow:
        inset 0 1px 0 rgb(238 242 255 / 0.22),
        inset 0 -1px 0 rgb(70 73 65 / 0.08),
        0 2px 0 rgb(70 73 65 / 0.12),
        0 6px 16px -6px var(--accent-glow);

      &:hover {
        color: var(--text-1);
        background: linear-gradient(
          180deg,
          color-mix(in srgb, var(--arcade-lavender) 28%, transparent) 0%,
          color-mix(in srgb, var(--arcade-lavender) 17%, transparent) 100%
        );
        border-color: color-mix(
          in srgb,
          var(--arcade-lavender) 48%,
          transparent
        );
        box-shadow:
          inset 0 1px 0 rgb(238 242 255 / 0.28),
          inset 0 -1px 0 rgb(70 73 65 / 0.08),
          0 2px 0 rgb(70 73 65 / 0.12),
          0 8px 22px -4px var(--accent-glow);
      }

      &:active:not(:disabled, [aria-disabled='true']) {
        transform: translateY(1.5px);
        box-shadow: var(--bevel-button-pressed);
      }
    }

    &[data-variant='destructive'] {
      color: var(--error);
      background: linear-gradient(
        180deg,
        color-mix(in srgb, var(--arcade-pink) 20%, transparent) 0%,
        color-mix(in srgb, var(--arcade-pink) 11%, transparent) 100%
      );
      border-color: color-mix(in srgb, var(--arcade-pink) 32%, transparent);
      box-shadow:
        inset 0 1px 0 rgb(255 224 230 / 0.18),
        0 2px 0 rgb(70 73 65 / 0.12),
        0 6px 16px -6px var(--error-glow);

      &:hover {
        background: linear-gradient(
          180deg,
          color-mix(in srgb, var(--arcade-pink) 27%, transparent) 0%,
          color-mix(in srgb, var(--arcade-pink) 16%, transparent) 100%
        );
        border-color: color-mix(in srgb, var(--arcade-pink) 46%, transparent);
      }

      &:active:not(:disabled, [aria-disabled='true']) {
        transform: translateY(1.5px);
        box-shadow: var(--bevel-button-pressed);
      }
    }

    &[data-variant='outline'] {
      color: var(--text-2);
      background: linear-gradient(
        180deg,
        var(--surface-2) 0%,
        var(--surface-1) 100%
      );
      border-color: var(--border-strong);
      box-shadow:
        inset 0 1px 0 var(--highlight),
        0 2px 0 rgb(70 73 65 / 0.12);

      &:hover {
        color: var(--text-1);
        background: linear-gradient(
          180deg,
          var(--surface-3) 0%,
          var(--surface-2) 100%
        );
        border-color: color-mix(
          in srgb,
          var(--arcade-lavender) 26%,
          transparent
        );
      }

      &:active:not(:disabled, [aria-disabled='true']) {
        transform: translateY(1.5px);
        box-shadow: var(--bevel-button-pressed);
      }
    }

    &[data-variant='secondary'] {
      color: var(--text-1);
      background: linear-gradient(
        180deg,
        var(--surface-4) 0%,
        var(--surface-3) 100%
      );
      border-color: var(--border-subtle);
      box-shadow: var(--bevel-button);

      &:hover {
        background: linear-gradient(
          180deg,
          var(--surface-5) 0%,
          var(--surface-4) 100%
        );
        border-color: var(--border-strong);
      }

      &:active:not(:disabled, [aria-disabled='true']) {
        transform: translateY(1.5px);
        box-shadow: var(--bevel-button-pressed);
      }
    }

    &[data-variant='ghost'] {
      color: var(--text-2);
      background: transparent;

      &:hover {
        color: var(--text-1);
        background: var(--surface-3);
        border-color: var(--border-subtle);
        box-shadow: inset 0 1px 0 var(--highlight);
      }

      &:active:not(:disabled, [aria-disabled='true']) {
        transform: translateY(1px);
      }
    }

    &[data-variant='link'] {
      color: var(--accent);
      text-underline-offset: 4px;

      &:hover {
        text-decoration: underline;
      }
    }

    &:disabled,
    &[aria-disabled='true'] {
      pointer-events: none;
      opacity: 0.48;
      box-shadow: none;
    }

    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
      box-shadow: var(--focus-ring-glow);
    }

    @media (prefers-reduced-motion: reduce) {
      &:active:not(:disabled, [aria-disabled='true']) {
        transform: none;
      }
    }
  }
</style>
