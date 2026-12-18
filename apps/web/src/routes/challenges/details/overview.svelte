<script lang="ts">
  import type { Challenge } from '@rctf/types'
  import Markdown from '$lib/components/markdown.svelte'
  import { IconDownload, IconFiles } from '$lib/icons'
  import { toast } from '$lib/toast'
  import Button from '$lib/ui/button.svelte'
  import Section from '$lib/ui/section.svelte'
  import Spinner from '$lib/ui/spinner.svelte'
  import { downloadAll } from '$lib/utils/download'
  import { formatFileSize } from '$lib/utils/filesize'
  import { onDestroy } from 'svelte'
  import ChallengeDetailsOverviewAdminbot from './overview-adminbot.svelte'
  import ChallengeDetailsOverviewInstancer from './overview-instancer.svelte'

  interface Props {
    challenge: Challenge
    onSolve: (challengeId: string) => void
  }

  let { challenge, onSolve }: Props = $props()

  let downloading = $state(false)
  let cancelDownload: (() => void) | null = null

  function handleDownloadAll() {
    downloading = true
    cancelDownload = downloadAll(challenge.files, {
      onDone: () => (downloading = false),
      onError: name => toast.error(`Couldn't start the download for ${name}`),
    })
  }

  onDestroy(() => cancelDownload?.())
</script>

<overview-content>
  <Section title="Description">
    <Markdown content={challenge.description} />
  </Section>

  <overview-grid>
    {#if challenge.files.length > 0}
      <Section title="Files">
        <files-box>
          <file-list tabindex="-1">
            {#each challenge.files as file (file.url)}
              <a href={file.url} target="_blank" rel="noopener noreferrer">
                <IconFiles data-slot="icon" />
                <file-meta>
                  <span data-slot="name">{file.name}</span>
                  <span data-slot="size">{formatFileSize(file.size)}</span>
                </file-meta>
              </a>
            {/each}
          </file-list>
          {#if challenge.files.length > 1}
            <Button onclick={handleDownloadAll} disabled={downloading}>
              {#if downloading}
                <Spinner />
                Downloading…
              {:else}
                <IconDownload />
                Download all
              {/if}
            </Button>
          {/if}
        </files-box>
      </Section>
    {/if}

    {#if challenge.instancerLifetime != null}
      <Section title="Instancer">
        <ChallengeDetailsOverviewInstancer
          challengeId={challenge.id}
          instancerLifetime={challenge.instancerLifetime}
          instancerExtendable={challenge.instancerExtendable}
          instancerStoppable={challenge.instancerStoppable}
          instancerActions={challenge.instancerActions}
          {onSolve}
        />
      </Section>
    {/if}

    {#if challenge.adminBotInputs != null}
      <Section title="Admin bot">
        <ChallengeDetailsOverviewAdminbot
          challengeId={challenge.id}
          inputs={challenge.adminBotInputs}
        />
      </Section>
    {/if}
  </overview-grid>
</overview-content>

<style>
  overview-content {
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1rem 1.25rem;
  }

  overview-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;

    @container (min-inline-size: 36rem) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    > :global(:last-child:nth-child(odd)) {
      grid-column: 1 / -1;
    }
  }

  files-box {
    display: flex;
    flex-direction: column;
    gap: var(--space-2xs);
  }

  file-list {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
    max-block-size: 12rem;
    overflow-y: auto;
    overscroll-behavior: none;

    a {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-block-size: 2.75rem;
      padding: 0.5rem 0.75rem;
      color: var(--text-1);
      text-decoration: none;
      background: var(--surface-gradient-2);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      box-shadow: var(--bevel-surface);
      transition:
        border-color var(--motion-fast) var(--ease-spring),
        transform var(--motion-fast) var(--ease-press);

      &:hover {
        border-color: color-mix(
          in srgb,
          var(--arcade-lavender) 34%,
          transparent
        );
        transform: translateY(-1px);
      }

      &:focus-visible {
        outline: 2px solid var(--accent);
        outline-offset: 2px;
      }

      @media (prefers-reduced-motion: reduce) {
        &:hover {
          transform: none;
        }
      }
    }

    :global([data-slot='icon']) {
      flex-shrink: 0;
      font-size: 1.25rem;
      color: var(--accent);
    }
  }

  file-meta {
    display: flex;
    flex-direction: column;
    min-inline-size: 0;

    [data-slot='name'] {
      overflow: hidden;
      font-family: var(--font-mono);
      font-size: var(--step--1);
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    [data-slot='size'] {
      font-family: var(--font-mono);
      color: var(--text-3);
      font-size: var(--step--2);
    }
  }
</style>
