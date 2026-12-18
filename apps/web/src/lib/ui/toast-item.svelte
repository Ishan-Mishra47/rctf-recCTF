<script lang="ts">
  import { normalizeProps, useMachine } from '@zag-js/svelte'
  import * as toast from '@zag-js/toast'

  type Props = {
    actor: toast.Props
    parent: toast.GroupService
    index: number
  }

  let { actor, parent, index }: Props = $props()

  const service = useMachine(toast.machine, () => ({
    ...actor,
    parent,
    index,
    translations: { closeTriggerLabel: 'Dismiss notification' },
  }))
  const api = $derived(toast.connect(service, normalizeProps))
</script>

<div {...api.getRootProps()}>
  <div {...api.getGhostBeforeProps()}></div>
  <span {...api.getTitleProps()}>{api.title}</span>
  {#if api.description}
    <span {...api.getDescriptionProps()}>{api.description}</span>
  {/if}
  <button {...api.getCloseTriggerProps()}>&times;</button>
  <div {...api.getGhostAfterProps()}></div>
</div>

<style>
  [data-part='root'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2xs);
    inline-size: min(21rem, calc(100vw - 2rem));
    height: var(--height);
    padding: 0.625rem 0.875rem;
    background: var(--surface-gradient-2);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-lg);
    box-shadow: var(--bevel-panel), var(--shadow-hi);
    translate: var(--x) var(--y);
    scale: var(--scale);
    opacity: var(--opacity);
    z-index: var(--z-index);
    will-change: translate, opacity, scale;
    transition:
      translate 220ms var(--ease-spring),
      scale 220ms var(--ease-spring),
      opacity 200ms ease;

    &[data-type='error'] {
      color: var(--error);
      border-color: color-mix(in srgb, var(--arcade-pink) 36.0%, transparent);
      box-shadow:
        var(--bevel-panel),
        0 0 22px -8px var(--error-glow);
    }

    &[data-type='success'] {
      color: var(--success);
      border-color: color-mix(in srgb, var(--arcade-lime) 36.0%, transparent);
      box-shadow:
        var(--bevel-panel),
        0 0 22px -8px var(--success-glow);
    }

    &[data-type='info'] {
      color: var(--info);
      border-color: color-mix(in srgb, var(--arcade-cyan) 34.0%, transparent);
    }
  }

  [data-part='title'] {
    flex: 1;
    font-size: var(--step--1);
    font-weight: var(--font-weight-medium);
  }

  [data-part='description'] {
    flex-basis: 100%;
    font-size: var(--step--2);
    color: var(--text-2);
  }

  [data-part='close-trigger'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    border-radius: var(--radius-xs);
    color: var(--text-3);
    cursor: pointer;

    &:hover {
      color: var(--text-1);
      background: var(--surface-3);
    }
  }
</style>
