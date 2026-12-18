<script lang="ts">
  import type { Snippet } from 'svelte'

  type Props = {
    elevation?: 1 | 2 | 3
    chamfer?: boolean
    registration?: boolean
    padding?: 'none' | 'sm' | 'md' | 'lg'
    children: Snippet
  }

  let {
    elevation = 1,
    chamfer = false,
    registration = false,
    padding = 'md',
    children,
  }: Props = $props()
</script>

<ui-panel
  data-elevation={elevation}
  data-chamfer={chamfer ? '' : undefined}
  data-registration={registration ? '' : undefined}
  data-padding={padding}
>
  {#if registration}
    <panel-tick data-corner="tl" aria-hidden="true"></panel-tick>
    <panel-tick data-corner="tr" aria-hidden="true"></panel-tick>
    <panel-tick data-corner="bl" aria-hidden="true"></panel-tick>
    <panel-tick data-corner="br" aria-hidden="true"></panel-tick>
  {/if}
  {@render children()}
</ui-panel>

<style>
  ui-panel {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    gap: var(--space-s);
    border-radius: 0.8rem;
    border: 1px solid var(--cabinet-edge, var(--border-subtle));
    box-shadow:
      var(--bevel-panel),
      0 0.65rem 1.6rem rgb(55 60 50 / 0.06);
    background: var(--surface-gradient-1);

    &[data-elevation='2'] {
      background: var(--surface-gradient-1);
      box-shadow: var(--bevel-panel), var(--shadow-md);
    }

    &[data-elevation='3'] {
      background: var(--surface-gradient-2);
      box-shadow: var(--bevel-panel), var(--shadow-hi);
    }

    &[data-padding='none'] {
      padding: 0;
    }

    &[data-padding='sm'] {
      padding: var(--space-xs);
    }

    &[data-padding='md'] {
      padding: var(--space-s-m);
    }

    &[data-padding='lg'] {
      padding: var(--space-m-l);
    }

    &[data-chamfer] {
      clip-path: polygon(
        10px 0%,
        calc(100% - 10px) 0%,
        100% 10px,
        100% calc(100% - 10px),
        calc(100% - 10px) 100%,
        10px 100%,
        0% calc(100% - 10px),
        0% 10px
      );
      border-radius: 0;
    }
  }

  panel-tick {
    position: absolute;
    inline-size: 7px;
    block-size: 7px;
    pointer-events: none;
    border-color: color-mix(in srgb, var(--arcade-lavender) 28%, transparent);

    &[data-corner='tl'] {
      inset-block-start: 6px;
      inset-inline-start: 6px;
      border-block-start: 1px solid;
      border-inline-start: 1px solid;
    }

    &[data-corner='tr'] {
      inset-block-start: 6px;
      inset-inline-end: 6px;
      border-block-start: 1px solid;
      border-inline-end: 1px solid;
    }

    &[data-corner='bl'] {
      inset-block-end: 6px;
      inset-inline-start: 6px;
      border-block-end: 1px solid;
      border-inline-start: 1px solid;
    }

    &[data-corner='br'] {
      inset-block-end: 6px;
      inset-inline-end: 6px;
      border-block-end: 1px solid;
      border-inline-end: 1px solid;
    }
  }
</style>
