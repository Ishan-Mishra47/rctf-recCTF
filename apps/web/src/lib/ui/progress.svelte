<script lang="ts">
  import * as progress from '@zag-js/progress'
  import { normalizeProps, useMachine } from '@zag-js/svelte'

  type Props = {
    value: number
    max: number
    label?: string
  }

  let { value, max, label }: Props = $props()

  const id = $props.id()
  const service = useMachine(progress.machine, () => ({ id, value, max }))
  const api = $derived(progress.connect(service, normalizeProps))
</script>

<div {...api.getRootProps()}>
  {#if label}
    <span {...api.getLabelProps()}>{label}</span>
  {/if}
  <div {...api.getTrackProps()}>
    <div {...api.getRangeProps()}></div>
  </div>
</div>

<style>
  [data-part='root'] {
    display: flex;
    flex-direction: column;
    gap: var(--space-3xs);
  }

  [data-part='label'] {
    font-size: var(--step--1);
    color: var(--text-2);
  }

  [data-part='track'] {
    overflow: hidden;
    block-size: var(--progress-height, 0.5rem);
    background: var(--surface-inset);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-full);
    box-shadow: var(--bevel-inset);
  }

  [data-part='range'] {
    block-size: 100%;
    background: linear-gradient(
      90deg,
      color-mix(in srgb, var(--arcade-lavender) 55.0%, transparent) 0%,
      var(--accent) 100%
    );
    border-radius: var(--radius-full);
    box-shadow: 0 0 10px var(--accent-glow);
    transition: width var(--motion-med) var(--ease-spring);
  }
</style>
