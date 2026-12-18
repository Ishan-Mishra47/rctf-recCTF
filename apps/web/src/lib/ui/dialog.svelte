<script lang="ts">
  import * as dialog from '@zag-js/dialog'
  import { normalizeProps, useMachine } from '@zag-js/svelte'
  import Portal from '$lib/ui/portal.svelte'
  import type { Snippet } from 'svelte'

  type Props = {
    open?: boolean
    onOpenChange?: (open: boolean) => void
    title: string
    titleHidden?: boolean
    description?: string
    presentation?: 'center' | 'sheet' | 'drawer'
    flush?: boolean
    skin?: 'standard' | 'handheld'
    children: Snippet<[{ closeProps: Record<string, unknown> }]>
    trigger?: Snippet<[{ props: Record<string, unknown> }]>
  }

  let {
    open = $bindable(false),
    onOpenChange,
    title,
    titleHidden = false,
    description,
    presentation = 'center',
    flush = false,
    skin = 'standard',
    children,
    trigger,
  }: Props = $props()

  const id = $props.id()
  const service = useMachine(dialog.machine, () => ({
    id,
    open,
    onOpenChange(details: { open: boolean }) {
      if (onOpenChange) {
        onOpenChange(details.open)
      } else {
        open = details.open
      }
    },
  }))
  const api = $derived(dialog.connect(service, normalizeProps))

  const triggerProps = $derived(
    api.getTriggerProps() as Record<string, unknown>
  )
  const closeProps = $derived(
    api.getCloseTriggerProps() as Record<string, unknown>
  )
</script>

{#if trigger}
  {@render trigger({ props: triggerProps })}
{/if}

{#if api.open}
  <Portal>
    <div {...api.getBackdropProps()}></div>
    <div
      {...api.getPositionerProps()}
      data-presentation={presentation}
      data-flush={flush ? '' : undefined}
      data-skin={skin === 'standard' ? undefined : skin}
    >
      <div {...api.getContentProps()}>
        <h2 {...api.getTitleProps()} data-hidden={titleHidden ? '' : undefined}>
          {title}
        </h2>
        <dialog-body>
          {#if description}
            <p {...api.getDescriptionProps()}>{description}</p>
          {/if}
          {@render children({ closeProps })}
        </dialog-body>
      </div>
    </div>
  </Portal>
{/if}

<style>
  [data-part='backdrop'] {
    position: fixed;
    inset: 0;
    z-index: var(--layer-backdrop);
    background: rgb(47 51 47 / 0.32);
    backdrop-filter: blur(8px);
    overscroll-behavior: contain;
    overflow: hidden;
    animation: dialog-backdrop-in var(--motion-fast) var(--ease-spring);
  }

  [data-part='positioner'] {
    position: fixed;
    inset: 0;
    z-index: var(--layer-dialog);
    display: flex;
    overscroll-behavior: contain;
  }

  [data-part='content'] {
    display: flex;
    flex-direction: column;
    overflow: clip;
    background: var(--dialog-content-background, var(--surface-1));
    border: 1px solid var(--border-strong);
    box-shadow: var(--bevel-panel), var(--shadow-hi);
    animation: dialog-plane-in var(--motion-med) var(--ease-spring);
  }

  [data-part='title'] {
    flex-shrink: 0;
    padding: 0.625rem 1rem;
    font-family: var(--font-display);
    font-size: var(--step-0);
    font-weight: var(--font-weight-semibold);
    color: var(--text-1);
    background: var(--surface-gradient-2);
    border-block-end: 1px solid var(--border-subtle);
    box-shadow: inset 0 1px 0 var(--highlight);

    &[data-hidden] {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  }

  dialog-body {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--space-xs);
    min-block-size: 0;
    padding: var(--dialog-content-padding, 0.875rem 1rem);
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  [data-part='description'] {
    font-size: var(--step--1);
    color: var(--text-3);
  }

  [data-presentation='center'] {
    align-items: center;
    justify-content: center;
    padding: var(--space-s);

    [data-part='content'] {
      inline-size: 100%;
      max-inline-size: var(--dialog-max-inline-size, 28rem);
      max-block-size: var(--dialog-max-block-size, 100%);
      border-radius: var(--radius-xl);
    }

    @media (width < 40rem) {
      padding: 0;
      align-items: stretch;

      [data-part='content'] {
        max-inline-size: 100%;
        block-size: 100dvh;
        max-block-size: 100dvh;
        border-radius: 0;
        border: none;
      }
    }
  }

  [data-presentation='sheet'] {
    justify-content: flex-start;

    [data-part='content'] {
      block-size: 100%;
      inline-size: 100%;
      border: none;
      border-inline-end: 1px solid var(--border-strong);
    }
  }

  [data-flush] [data-part='content'] {
    block-size: var(--dialog-block-size, 100%);

    dialog-body {
      gap: 0;
      padding: 0;
    }
  }

  [data-presentation='drawer'] {
    align-items: flex-end;

    [data-part='content'] {
      inline-size: 100%;
      max-block-size: var(--dialog-drawer-max-size, 90dvh);
      border-inline: none;
      border-block-end: none;
      border-radius: var(--radius-xl) var(--radius-xl) 0 0;
    }
  }

  [data-skin='handheld'] [data-part='content'] {
    padding: 0.55rem;
    background: linear-gradient(
      145deg,
      var(--cabinet-case),
      var(--cabinet-dark)
    );
    border: 1px solid
      color-mix(in srgb, var(--cabinet-edge) 80%, var(--hue-edge, transparent));
    border-radius: 0.78rem;
    box-shadow:
      var(--bevel-panel),
      0 1.5rem 4rem rgb(55 60 50 / 0.2);
  }

  [data-skin='handheld'] [data-part='content'] > dialog-body {
    gap: 0;
    padding: 0.45rem;
    overflow: hidden;
    border-radius: 0.58rem;
    background: var(--surface-2);
  }

  @media (width < 40rem) {
    [data-skin='handheld'] [data-part='content'] {
      padding: 0.35rem;
      border-radius: 0.68rem 0.68rem 0 0;
    }

    [data-skin='handheld'] [data-part='content'] > dialog-body {
      padding: 0.3rem;
      border-radius: 0.5rem 0.5rem 0 0;
    }
  }

  @keyframes dialog-backdrop-in {
    from {
      opacity: 0;
    }
  }

  @keyframes dialog-plane-in {
    from {
      opacity: 0;
      transform: translateY(8px) scale(0.985);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    [data-part='content'] {
      animation: dialog-backdrop-in 160ms ease;
    }
  }
</style>
