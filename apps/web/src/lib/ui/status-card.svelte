<script lang="ts">
  import type { Component, Snippet } from 'svelte'

  type Props = {
    icon?: Component
    tone?: 'neutral' | 'danger'
    title: string
    subtitle?: string
    detail?: string
    children?: Snippet
  }

  let {
    icon: Icon,
    tone = 'neutral',
    title,
    subtitle,
    detail,
    children,
  }: Props = $props()
</script>

<status-card data-tone={tone}>
  {#if Icon}
    <status-icon aria-hidden="true"><Icon /></status-icon>
  {/if}
  <status-title>{title}</status-title>
  {#if subtitle}
    <status-subtitle>{subtitle}</status-subtitle>
  {/if}
  {#if detail}
    <status-detail role="alert">{detail}</status-detail>
  {/if}
  {#if children}
    <status-actions>{@render children()}</status-actions>
  {/if}
</status-card>

<style>
  status-card {
    display: flex;
    flex-direction: column;
    gap: var(--space-2xs);
    inline-size: 100%;
    max-inline-size: 26rem;
    padding: var(--space-m);
    background: var(--surface-gradient-1);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-xl);
    box-shadow: var(--bevel-panel);

    &[data-tone='danger'] {
      border-color: color-mix(in srgb, var(--arcade-pink) 25%, transparent);
      box-shadow:
        var(--bevel-panel),
        0 0 26px -12px var(--error-glow);
    }
  }

  status-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    inline-size: 2.75rem;
    block-size: 2.75rem;
    margin-block-end: var(--space-3xs);
    font-size: 1.5rem;
    color: var(--accent);
    background: var(--accent-soft);
    border: 1px solid
      color-mix(in srgb, var(--arcade-lavender) 22%, transparent);
    border-radius: var(--radius-md);
    box-shadow: inset 0 1px 0 var(--highlight);

    status-card[data-tone='danger'] & {
      color: var(--error);
      background: var(--error-soft);
      border-color: color-mix(in srgb, var(--arcade-pink) 26%, transparent);
    }
  }

  status-title {
    font-family: var(--font-display);
    font-size: var(--step-1);
    font-weight: var(--font-weight-semibold);
    color: var(--text-1);
  }

  status-subtitle {
    font-size: var(--step--1);
    color: var(--text-2);
  }

  status-detail {
    padding: var(--space-3xs) var(--space-2xs);
    font-family: var(--font-mono);
    font-size: var(--step--2);
    color: var(--text-3);
    background: var(--surface-inset);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
  }

  status-actions {
    display: flex;
    flex-direction: column;
    gap: var(--space-2xs);
    margin-block-start: var(--space-2xs);

    :global(a),
    :global(button) {
      inline-size: 100%;
    }
  }
</style>
