<script lang="ts">
  import { ChallengeScoringKind, type Challenge } from '@rctf/types'
  import EdgeFades from '$lib/components/edge-fades.svelte'
  import {
    IconFile,
    IconFlagBanner,
    IconGlobeHemisphereWest,
    IconTrophy,
  } from '$lib/icons'
  import EmptyState from '$lib/ui/empty-state.svelte'
  import Tabs from '$lib/ui/tabs.svelte'
  import type { Component } from 'svelte'
  import ChallengeDetailsHeader from './details-header.svelte'
  import ChallengeDetailsOverview from './overview.svelte'
  import ChallengeDetailsPodiumDynamic from './podium-dynamic.svelte'
  import ChallengeDetailsPodium from './podium.svelte'
  import ChallengeDetailsScores from './scores.svelte'
  import ChallengeDetailsSolves from './solves.svelte'
  import ChallengeDetailsSubmit from './submit.svelte'

  import { getCategoryHueIndex } from '$lib/utils/category-hue'

  interface Props {
    challenge: Challenge | null
    isSolved: boolean
    onSolve: (challengeId: string) => void
    tab: string
    onTabChange: (tab: string) => void
    closeProps?: Record<string, unknown>
  }

  let { challenge, isSolved, onSolve, tab, onTabChange, closeProps }: Props =
    $props()

  const hue = $derived(challenge ? getCategoryHueIndex(challenge.category) : 2)

  type TabItem = {
    value: string
    label: string
    count?: number
    icon?: Component
  }

  const isDynamic = $derived(
    challenge?.scoringKind === ChallengeScoringKind.DYNAMIC
  )

  const tabItems = $derived.by((): TabItem[] => {
    if (!challenge) return []
    const items: TabItem[] = [
      { value: 'details', label: 'Details', icon: IconFile },
    ]
    if (challenge.hasFlag) {
      items.push({
        value: 'solves',
        label: 'Solves',
        count: challenge.solves,
        icon: IconTrophy,
      })
    } else if (isDynamic) {
      items.push({
        value: 'scores',
        label: 'Scores',
        count: challenge.solves,
        icon: IconGlobeHemisphereWest,
      })
    }
    return items
  })

  const activeTab = $derived(
    tabItems.some(item => item.value === tab) ? tab : 'details'
  )
</script>

{#if challenge}
  <challenge-details data-hue={hue} data-solved={isSolved ? '' : undefined}>
    <ChallengeDetailsHeader {challenge} {isSolved} {closeProps} />

    <details-tabs>
      <Tabs value={activeTab} onValueChange={onTabChange} tabs={tabItems}>
        {#snippet content({ value })}
          {#if value === activeTab && challenge}
            {#if value === 'details'}
              <details-viewport data-fade-scope>
                <details-scroll data-fade-source tabindex="-1">
                  <ChallengeDetailsOverview {challenge} {onSolve} />
                </details-scroll>
                <EdgeFades />
              </details-viewport>
            {:else if value === 'solves'}
              <ChallengeDetailsSolves {challenge} />
            {:else if value === 'scores'}
              <ChallengeDetailsScores {challenge} />
            {/if}
          {/if}
        {/snippet}
      </Tabs>
    </details-tabs>

    {#if challenge.hasFlag}
      <details-footer>
        {#if activeTab === 'details'}
          <ChallengeDetailsPodium {challenge} {isSolved} />
        {/if}
        <ChallengeDetailsSubmit {challenge} {isSolved} {onSolve} />
      </details-footer>
    {:else if isDynamic && activeTab === 'details'}
      <details-footer>
        <ChallengeDetailsPodiumDynamic {challenge} />
      </details-footer>
    {/if}

    <handheld-deck aria-hidden="true">
      <deck-dpad><i></i></deck-dpad>
      <deck-speaker
        ><i></i><i></i><i></i><i></i><i></i><i></i><i></i></deck-speaker
      >
      <deck-actions><i></i><i></i></deck-actions>
    </handheld-deck>
  </challenge-details>
{:else}
  <challenge-details data-empty>
    <EmptyState
      icon={IconFlagBanner}
      title="Select a challenge"
      subtitle="Choose a challenge from the list to view details"
    />
  </challenge-details>
{/if}

<style>
  challenge-details {
    position: relative;
    display: flex;
    flex-direction: column;
    inline-size: 100%;
    block-size: 100%;
    min-block-size: 0;
    overflow: hidden;
    border: 1px solid var(--cabinet-edge);
    border-radius: 0.68rem;
    background: var(--surface-1);
    box-shadow:
      inset 0 1px 0 var(--highlight),
      inset 0 0 0 3px color-mix(in srgb, var(--cabinet-edge) 34%, transparent);

    &[data-empty] {
      align-items: center;
      justify-content: center;
    }

    &[data-hue] :global([data-slot='points']) {
      color: var(--hue-fg);
    }
  }

  handheld-deck {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    min-block-size: 3.2rem;
    padding: 0.45rem 1.25rem;
    border-block-start: 1px solid var(--border-subtle);
    background: linear-gradient(180deg, var(--surface-3), var(--surface-2));
  }

  deck-dpad {
    position: relative;
    display: block;
    inline-size: 1.9rem;
    aspect-ratio: 1;
    border-radius: 0.5rem;
    background: var(--surface-inset);
    box-shadow:
      inset 0 1px 2px rgb(55 60 50 / 0.12),
      0 1px 0 rgb(255 255 255 / 0.78);

    &::before,
    &::after {
      content: '';
      position: absolute;
      inset: 50% auto auto 50%;
      background: var(--text-3);
      border-radius: 0.14rem;
      transform: translate(-50%, -50%);
    }

    &::before {
      inline-size: 0.5rem;
      block-size: 1.45rem;
    }
    &::after {
      inline-size: 1.45rem;
      block-size: 0.5rem;
    }
  }

  deck-dpad i {
    position: absolute;
    inset: 50% auto auto 50%;
    inline-size: 0.28rem;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--surface-3);
    transform: translate(-50%, -50%);
  }

  deck-speaker {
    display: flex;
    gap: 0.25rem;

    i {
      inline-size: 0.23rem;
      aspect-ratio: 1;
      border-radius: 50%;
      background: var(--text-4);
      opacity: 0.7;
    }
  }

  deck-actions {
    display: flex;
    gap: 0.4rem;
    transform: rotate(-15deg);

    i {
      display: block;
      inline-size: 0.82rem;
      aspect-ratio: 1;
      border: 1px solid var(--hue-edge);
      border-radius: 50%;
      background: color-mix(in srgb, var(--hue-fill) 70%, var(--surface-4));
      box-shadow:
        inset 0 1px 1px rgb(255 255 255 / 0.8),
        0 1px 1px rgb(55 60 50 / 0.12);
    }
  }

  details-tabs {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-block-size: 0;

    > :global([data-scope='tabs'][data-part='root']) {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-block-size: 0;
    }

    :global([data-scope='tabs'][data-part='list']) {
      padding-inline: 1.25rem;
    }

    :global([data-scope='tabs'][data-part='content']:not([hidden])) {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-block-size: 0;
      overflow: hidden;
      background: var(--surface-inset);
    }
  }

  details-viewport {
    position: relative;
    display: flex;
    flex: 1;
    flex-direction: column;
    min-block-size: 0;
  }

  details-scroll {
    display: block;
    flex: 1;
    min-block-size: 0;
    overflow-y: auto;
    overscroll-behavior: none;
    outline: none;
  }

  details-footer {
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    gap: 0.625rem;
    padding: 0.75rem 1.25rem 1.125rem;
    background: var(--surface-1);
    border-block-start: 1px solid var(--border-subtle);
    box-shadow: inset 0 1px 0 var(--highlight);
  }

  @media (width < 40rem) {
    handheld-deck {
      min-block-size: 2.7rem;
      padding-inline: 0.8rem;
    }
    deck-speaker {
      gap: 0.16rem;
    }
    deck-speaker i {
      inline-size: 0.18rem;
    }
  }
</style>
