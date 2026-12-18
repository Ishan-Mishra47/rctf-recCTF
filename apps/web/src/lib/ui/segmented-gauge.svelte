<script lang="ts">
  import type { HueIndex } from '$lib/utils/category-hue'

  interface Props {
    value: number
    max: number
    segments?: number
    hue?: HueIndex
    label?: string
  }

  let {
    value,
    max,
    segments = 16,
    hue = 4,
    label = 'Completion progress',
  }: Props = $props()

  const safeMax = $derived(Math.max(1, max))
  const clampedValue = $derived(Math.max(0, Math.min(value, safeMax)))
  const filledCount = $derived(Math.round((clampedValue / safeMax) * segments))
</script>

<segmented-gauge
  role="progressbar"
  aria-label={label}
  aria-valuemin={0}
  aria-valuemax={max}
  aria-valuenow={clampedValue}
  data-hue={hue}
>
  {#each Array.from({ length: segments }, (_, i) => i) as idx (idx)}
    <gauge-segment
      data-filled={idx < filledCount ? '' : undefined}
      aria-hidden="true"
    ></gauge-segment>
  {/each}
</segmented-gauge>

<style>
  segmented-gauge {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    gap: 3px;
    align-items: center;
    inline-size: 100%;
    block-size: 0.75rem;
    padding: 0.1875rem;
    background: var(--surface-inset);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    box-shadow: var(--bevel-inset);
  }

  gauge-segment {
    display: block;
    block-size: 100%;
    border-radius: 2px;
    background: color-mix(in srgb, var(--arcade-lavender) 8.0%, transparent);
    transition:
      background-color var(--motion-med) var(--ease-spring),
      box-shadow var(--motion-med) var(--ease-spring);

    &[data-filled] {
      background: linear-gradient(
        180deg,
        color-mix(in oklab, var(--hue-fg) 95%, white) 0%,
        var(--hue-fg) 100%
      );
      box-shadow:
        inset 0 1px 0 rgb(255 255 255 / 0.35),
        0 0 8px var(--hue-glow);
    }
  }
</style>
