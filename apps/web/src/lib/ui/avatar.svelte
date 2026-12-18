<script lang="ts">
  import * as avatar from '@zag-js/avatar'
  import { normalizeProps, useMachine } from '@zag-js/svelte'
  import { untrack } from 'svelte'
  import { getInitials } from '$lib/utils/initials'

  type Props = {
    src?: string | null
    name: string
  }

  let { src, name }: Props = $props()

  const id = $props.id()
  const service = useMachine(avatar.machine, { id })
  const api = $derived(avatar.connect(service, normalizeProps))

  $effect(() => {
    void src
    untrack(() => service.send({ type: 'src.change' }))
  })
</script>

<span {...api.getRootProps()}>
  <span {...api.getFallbackProps()}>{getInitials(name)}</span>
  {#if src}
    <img {...api.getImageProps()} {src} alt={name} />
  {/if}
</span>

<style>
  [data-part='root'] {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    inline-size: var(--avatar-size, 2.5rem);
    block-size: var(--avatar-size, 2.5rem);
    overflow: hidden;
    border-radius: var(--avatar-radius, var(--radius-md));
    border: 1px solid var(--border-subtle);
    box-shadow: var(--bevel-surface);
    background: var(--surface-3);
  }

  [data-part='image'] {
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
  }

  [data-part='fallback'] {
    display: flex;
    align-items: center;
    justify-content: center;
    inline-size: 100%;
    block-size: 100%;
    font-family: var(--font-display);
    font-weight: var(--font-weight-medium);
    font-size: min(var(--step--1), calc(var(--avatar-size, 2.5rem) * 0.45));
    color: var(--text-2);
    background: var(--surface-gradient-2);
    border-radius: inherit;

    &[hidden] {
      display: none;
    }
  }
</style>
