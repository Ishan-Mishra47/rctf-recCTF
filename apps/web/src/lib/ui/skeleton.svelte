<script lang="ts">
  type Props = {
    width?: string
    height?: string
    radius?: string
  }

  let {
    width = '100%',
    height = '1rem',
    radius = 'var(--radius-md)',
  }: Props = $props()
</script>

<ui-skeleton
  aria-hidden="true"
  style:inline-size={width}
  style:block-size={height}
  style:border-radius={radius}
></ui-skeleton>

<style>
  ui-skeleton {
    position: relative;
    display: block;
    overflow: hidden;
    background: var(--surface-2);
    border: 1px solid var(--border-subtle);
    box-shadow: var(--bevel-inset);

    &::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(
        105deg,
        transparent 25%,
        color-mix(in srgb, var(--arcade-lavender) 8.0%, transparent) 50%,
        transparent 75%
      );
      transform: translateX(-100%);
    }

    @media (prefers-reduced-motion: no-preference) {
      &::after {
        animation: skeleton-sweep 1.8s var(--ease-spring) infinite;
      }
    }
  }

  @keyframes skeleton-sweep {
    to {
      transform: translateX(100%);
    }
  }
</style>
