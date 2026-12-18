<script lang="ts">
  type Props = {
    label?: string
    ticks?: boolean
  }

  let { label, ticks = true }: Props = $props()
</script>

<ui-divider role="separator" aria-label={label}>
  <divider-track>
    {#if ticks}
      <divider-tick aria-hidden="true"></divider-tick>
    {/if}
    <divider-line></divider-line>
  </divider-track>
  {#if label}
    <divider-label class="ui-chrome-label">{label}</divider-label>
  {/if}
  <divider-track>
    <divider-line></divider-line>
    {#if ticks}
      <divider-tick aria-hidden="true"></divider-tick>
    {/if}
  </divider-track>
</ui-divider>

<style>
  ui-divider {
    display: flex;
    align-items: center;
    gap: var(--space-xs);
    inline-size: 100%;
    margin-block: var(--space-3xs);
  }

  divider-track {
    display: flex;
    flex: 1;
    align-items: center;
  }

  divider-line {
    display: block;
    flex: 1;
    block-size: 1px;
    background: linear-gradient(
      to right,
      transparent,
      var(--border-strong) 20%,
      var(--border-strong) 80%,
      transparent
    );
  }

  divider-tick {
    display: block;
    inline-size: 1px;
    block-size: 5px;
    background: var(--border-strong);
  }

  divider-label {
    flex-shrink: 0;
  }
</style>
