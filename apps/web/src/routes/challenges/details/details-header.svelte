<script lang="ts">
  import { ChallengeScoringKind, type Challenge } from '@rctf/types'
  import { IconCheck, IconX } from '$lib/icons'
  import Chip from '$lib/ui/chip.svelte'
  import CoverArt from '$lib/ui/cover-art.svelte'
  import { getCategoryConfig } from '$lib/utils/categories'
  import { getCategoryHueIndex } from '$lib/utils/category-hue'
  import ChallengePointDelta from '../model/point-delta.svelte'

  interface Props {
    challenge: Challenge
    isSolved: boolean
    closeProps?: Record<string, unknown>
  }

  let { challenge, isSolved, closeProps }: Props = $props()

  const config = $derived(getCategoryConfig(challenge.category))
  const hue = $derived(getCategoryHueIndex(challenge.category))
  const tags = $derived(challenge.tags ?? [])
  const isDynamic = $derived(
    challenge.scoringKind === ChallengeScoringKind.DYNAMIC
  )
  const showsScore = $derived(challenge.hasFlag || isDynamic)
  const displayPoints = $derived(
    isDynamic ? (challenge.yourScore ?? 0) : challenge.points
  )
</script>

<details-header data-hue={hue}>
  <launch-crest aria-hidden="true">
    <CoverArt seed={`${challenge.id}:${challenge.name}`} {hue} compact />
  </launch-crest>

  <header-main>
    <launch-banner>
      <span class="ui-chrome-label">GAME LAUNCH</span>
      {#if isSolved}
        <cleared-seal>
          <IconCheck aria-hidden="true" />
          <span>CLEARED</span>
        </cleared-seal>
      {/if}
    </launch-banner>
    <h2>{challenge.name}</h2>
    <header-meta>
      <span data-slot="author">by {challenge.author}</span>
      <meta-separator aria-hidden="true">·</meta-separator>
      <chip-row>
        <category-chip data-category-color={config.color}>
          <config.icon data-slot="category-icon" />
          {config.name}
        </category-chip>
        {#each tags as tag (tag)}
          <Chip>{tag}</Chip>
        {/each}
      </chip-row>
    </header-meta>
  </header-main>

  <header-right>
    {#if showsScore}
      <header-score>
        <span data-slot="points">{displayPoints.toLocaleString()} pts</span>
        {#if isDynamic}
          <ChallengePointDelta delta={challenge.yourPointDelta ?? 0} />
        {:else}
          <span data-slot="solves"
            >{challenge.solves.toLocaleString()} solves</span
          >
        {/if}
      </header-score>
    {/if}

    {#if closeProps}
      <button
        {...closeProps}
        type="button"
        class="launch-close"
        aria-label="Close challenge"
      >
        <IconX aria-hidden="true" />
      </button>
    {/if}
  </header-right>
</details-header>

<style>
  details-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.875rem;
    padding: 1rem 1.25rem;
    background: var(--surface-gradient-2);
    border-block-end: 1px solid var(--hue-edge);
    box-shadow: inset 0 1px 0 var(--highlight);

    @media (width >= 40rem) {
      padding: 1.125rem 1.5rem;
    }
  }

  launch-crest {
    display: none;
    flex-shrink: 0;
    inline-size: 5rem;
    block-size: 3.75rem;
    overflow: hidden;
    border: 1px solid var(--hue-edge);
    border-radius: var(--radius-md);
    box-shadow: var(--bevel-inset);

    @media (width >= 40rem) {
      display: block;
    }
  }

  header-main {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 0.3125rem;
    min-inline-size: 0;
  }

  launch-banner {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  cleared-seal {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.0625rem 0.4375rem;
    font-family: var(--font-mono);
    font-size: 0.625rem;
    font-weight: var(--font-weight-semibold);
    letter-spacing: 0.08em;
    color: var(--success);
    background: var(--success-soft);
    border: 1px solid color-mix(in oklab, var(--success) 42%, transparent);
    border-radius: var(--radius-xs);

    :global(svg) {
      inline-size: 0.75rem;
      block-size: 0.75rem;
    }
  }

  h2 {
    margin: 0;
    overflow: hidden;
    font-size: var(--step-1);
    color: var(--text-1);
    text-overflow: ellipsis;
    white-space: nowrap;

    @media (width >= 40rem) {
      font-size: var(--step-2);
    }
  }

  header-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem 0.5rem;
    color: var(--text-3);
    font-size: var(--step--2);

    @media (width >= 40rem) {
      font-size: var(--step--1);
    }
  }

  meta-separator {
    display: none;
    font-size: 1.25rem;
    line-height: 1;
    color: var(--text-3);
    opacity: 0.5;

    @media (width >= 40rem) {
      display: inline;
    }
  }

  [data-slot='author'] {
    flex-shrink: 0;
  }

  chip-row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3xs);
  }

  category-chip {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    gap: 0.3125rem;
    padding: 0.125rem 0.625rem;
    font-family: var(--font-display);
    font-size: 0.75rem;
    font-weight: var(--font-weight-medium);
    color: var(--category-foreground-l0);
    white-space: nowrap;
    background: var(--category-background-l0);
    border: 1px solid
      color-mix(in oklab, var(--category-foreground-l1) 28%, transparent);
    border-radius: var(--radius-full);
    box-shadow: inset 0 1px 0 var(--highlight);

    @media (width >= 40rem) {
      padding-inline: 0.75rem;
      font-size: 0.8125rem;
    }

    :global([data-slot='category-icon']) {
      flex-shrink: 0;
      font-size: 0.75rem;

      @media (width >= 40rem) {
        font-size: 0.875rem;
      }
    }
  }

  header-right {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
    flex-shrink: 0;
  }

  header-score {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    flex-shrink: 0;
    padding: 0.375rem 0.75rem;
    background: var(--surface-inset);
    border: 1px solid var(--hue-edge, var(--border-subtle));
    border-radius: var(--radius-lg);
    box-shadow: var(--bevel-inset);
    white-space: nowrap;
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
  }

  [data-slot='points'] {
    font-size: var(--step-1);
    font-weight: var(--font-weight-semibold);
    color: var(--hue-fg, var(--accent));

    @media (width >= 40rem) {
      font-size: var(--step-2);
    }
  }

  [data-slot='solves'] {
    color: var(--text-3);
    font-size: var(--step--2);
  }

  .launch-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 2.75rem;
    block-size: 2.75rem;
    padding: 0;
    color: var(--text-2);
    background: var(--surface-gradient-2);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--bevel-button);
    cursor: pointer;
    transition:
      border-color var(--motion-fast) var(--ease-spring),
      color var(--motion-fast) var(--ease-spring),
      transform var(--motion-fast) var(--ease-press);

    :global(svg) {
      inline-size: 1.125rem;
      block-size: 1.125rem;
    }

    &:hover {
      color: var(--text-1);
      border-color: var(--border-strong);
    }

    &:active {
      transform: translateY(1px);
      box-shadow: var(--bevel-button-pressed);
    }

    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
      box-shadow: var(--focus-ring-glow);
    }
  }
</style>
