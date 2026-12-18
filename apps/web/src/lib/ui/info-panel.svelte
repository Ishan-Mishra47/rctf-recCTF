<script lang="ts">
  import { ChallengeScoringKind, type Challenge } from '@rctf/types'
  import {
    IconCaretRight,
    IconCheck,
    IconFiles,
    IconFlagBanner,
  } from '$lib/icons'
  import { getCategoryConfig } from '$lib/utils/categories'
  import {
    getCategoryHueIndex,
    stripMarkdownExcerpt,
  } from '$lib/utils/category-hue'
  import Button from './button.svelte'
  import Chip from './chip.svelte'
  import Divider from './divider.svelte'
  import Panel from './panel.svelte'

  interface Props {
    challenge: Challenge | null
    isSolved: boolean
    bloodTier: 'gold' | 'silver' | 'bronze' | null
    onOpen: (challenge: Challenge) => void
  }

  let { challenge, isSolved, bloodTier, onOpen }: Props = $props()

  const cfg = $derived(challenge ? getCategoryConfig(challenge.category) : null)
  const hue = $derived(challenge ? getCategoryHueIndex(challenge.category) : 2)
  const isDynamic = $derived(
    challenge?.scoringKind === ChallengeScoringKind.DYNAMIC
  )
  const showsScore = $derived(
    challenge ? challenge.hasFlag || isDynamic : false
  )
  const displayPoints = $derived(
    challenge ? (isDynamic ? (challenge.yourScore ?? 0) : challenge.points) : 0
  )
  const excerpt = $derived(
    challenge
      ? stripMarkdownExcerpt(challenge.description, 220) ||
          'No briefing text provided.'
      : ''
  )
</script>

<info-panel-wrap data-hue={hue}>
  <Panel elevation={2} registration padding="md">
    {#if challenge && cfg}
      <info-head>
        <span class="ui-chrome-label">CHALLENGE DETAILS</span>
        {#if bloodTier}
          <info-status data-status="blood">
            <span>{bloodTier.toUpperCase()} BLOOD</span>
          </info-status>
        {:else if isSolved}
          <info-status data-status="solved">
            <IconCheck aria-hidden="true" />
            <span>SOLVED</span>
          </info-status>
        {:else}
          <info-status data-status="ready">READY</info-status>
        {/if}
      </info-head>

      <info-cover-frame>
        <cover-signal aria-hidden="true"
          ><i></i><i></i><i></i><i></i><i></i><i></i><i></i></cover-signal
        >
        <cover-badge>
          <cfg.icon aria-hidden="true" />
          <span>{cfg.name}</span>
        </cover-badge>
      </info-cover-frame>

      <info-title-block>
        <h3>{challenge.name}</h3>
        <span data-part="author">by {challenge.author}</span>
      </info-title-block>

      {#if showsScore}
        <info-metrics>
          <metric-cell>
            <span class="ui-chrome-label">REWARD</span>
            <strong>{displayPoints.toLocaleString()} pts</strong>
          </metric-cell>
          <metric-cell>
            <span class="ui-chrome-label">SOLVES</span>
            <strong>{challenge.solves.toLocaleString()}</strong>
          </metric-cell>
          <metric-cell>
            <span class="ui-chrome-label">FILES</span>
            <strong>
              <IconFiles aria-hidden="true" />
              {challenge.files.length}
            </strong>
          </metric-cell>
        </info-metrics>
      {:else}
        <info-metrics>
          <metric-cell>
            <span class="ui-chrome-label">FILES</span>
            <strong>
              <IconFiles aria-hidden="true" />
              {challenge.files.length}
            </strong>
          </metric-cell>
        </info-metrics>
      {/if}

      <Divider ticks />

      <info-excerpt>{excerpt}</info-excerpt>

      {#if challenge.tags && challenge.tags.length > 0}
        <info-tags>
          {#each challenge.tags as tag (tag)}
            <Chip>{tag}</Chip>
          {/each}
        </info-tags>
      {/if}

      <info-actions>
        <Button
          variant="default"
          size="lg"
          onclick={() => onOpen(challenge)}
          aria-label="Open {challenge.name}"
        >
          <span>OPEN CHALLENGE</span>
          <IconCaretRight aria-hidden="true" />
        </Button>
      </info-actions>
    {:else}
      <info-empty>
        <IconFlagBanner aria-hidden="true" />
        <p class="ui-chrome-label">SELECT A CHALLENGE</p>
        <p data-part="hint">
          Choose a challenge to view its details, files, and solve history.
        </p>
      </info-empty>
    {/if}

    <handheld-preview-controls aria-hidden="true">
      <preview-dpad><i></i></preview-dpad>
      <preview-speaker><i></i><i></i><i></i><i></i><i></i></preview-speaker>
      <preview-actions><i></i><i></i></preview-actions>
    </handheld-preview-controls>
  </Panel>
</info-panel-wrap>

<style>
  info-panel-wrap {
    display: block;

    :global(ui-panel) {
      gap: 0.875rem;
      position: relative;
      padding: 1.15rem;
      border-color: var(--hue-edge, var(--border-subtle));
      border-radius: 0.7rem;
      box-shadow:
        var(--bevel-panel),
        0 18px 40px -18px var(--hue-glow, var(--accent-glow));
      transition:
        border-color var(--motion-med) var(--ease-spring),
        box-shadow var(--motion-med) var(--ease-spring);
    }
  }

  info-panel-wrap :global(ui-panel)::after {
    content: '';
    position: absolute;
    inset: 0.32rem;
    border: 1px solid color-mix(in srgb, var(--cabinet-edge) 66%, transparent);
    border-radius: 0.58rem;
    pointer-events: none;
  }

  handheld-preview-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.65rem 0.8rem 0.1rem;
    border-block-start: 1px solid
      color-mix(in srgb, var(--hue-fg) 18%, transparent);
  }

  preview-dpad {
    position: relative;
    display: block;
    inline-size: 2rem;
    aspect-ratio: 1;
    border-radius: 0.55rem;
    background: var(--surface-inset);
    box-shadow:
      inset 0 1px 2px rgb(55 60 50 / 0.12),
      0 1px 0 rgb(255 255 255 / 0.8);

    &::before,
    &::after {
      content: '';
      position: absolute;
      inset: 50% auto auto 50%;
      background: var(--text-3);
      border-radius: 0.15rem;
      transform: translate(-50%, -50%);
    }

    &::before {
      inline-size: 0.55rem;
      block-size: 1.55rem;
    }
    &::after {
      inline-size: 1.55rem;
      block-size: 0.55rem;
    }
  }

  preview-dpad i {
    position: absolute;
    inset: 50% auto auto 50%;
    inline-size: 0.28rem;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--surface-3);
    transform: translate(-50%, -50%);
  }

  preview-speaker {
    display: flex;
    gap: 0.25rem;

    i {
      inline-size: 0.25rem;
      aspect-ratio: 1;
      border-radius: 50%;
      background: var(--text-4);
      opacity: 0.65;
    }
  }

  preview-actions {
    display: flex;
    gap: 0.4rem;
    transform: rotate(-16deg);

    i {
      display: block;
      inline-size: 0.9rem;
      aspect-ratio: 1;
      border-radius: 50%;
      border: 1px solid color-mix(in srgb, var(--hue-fg) 32%, transparent);
      background: color-mix(in srgb, var(--hue-fill) 72%, var(--surface-4));
      box-shadow:
        inset 0 1px 1px rgb(255 255 255 / 0.85),
        0 1px 1px rgb(55 60 50 / 0.12);
    }
  }

  info-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  info-status {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.125rem 0.5rem;
    border-radius: var(--radius-xs);
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    font-weight: var(--font-weight-semibold);
    letter-spacing: 0.08em;
    color: var(--text-3);
    background: var(--surface-inset);
    border: 1px solid var(--border-subtle);

    :global(svg) {
      inline-size: 0.75rem;
      block-size: 0.75rem;
    }

    &[data-status='solved'] {
      color: var(--success);
      background: var(--success-soft);
      border-color: color-mix(in oklab, var(--success) 42%, transparent);
    }

    &[data-status='blood'] {
      color: var(--gold);
      background: var(--gold-soft);
      border-color: color-mix(in oklab, var(--gold) 45%, transparent);
    }
  }

  info-cover-frame {
    position: relative;
    display: grid;
    place-items: center;
    block-size: 13rem;
    overflow: hidden;
    border: 1px solid var(--hue-edge, var(--border-subtle));
    border-radius: 0.55rem;
    background:
      radial-gradient(
        ellipse at 50% 55%,
        var(--hue-fill, var(--accent-soft)),
        transparent 70%
      ),
      linear-gradient(
        145deg,
        color-mix(in srgb, var(--hue-fill) 48%, var(--surface-1)),
        var(--surface-3)
      );
    box-shadow:
      inset 0 1px 0 var(--highlight),
      inset 0 1px 4px rgb(55 60 50 / 0.06);
  }

  cover-signal {
    display: flex;
    align-items: end;
    gap: 0.5rem;
    inline-size: 40%;
    block-size: 4rem;
    padding: 0.5rem;
    border-block-end: 1px solid var(--hue-edge);
  }
  cover-signal i {
    flex: 1;
    block-size: 28%;
    border-radius: 999px 999px 0.2rem 0.2rem;
    background: var(--hue-fg);
    opacity: 0.5;
  }
  cover-signal i:nth-child(2n) {
    block-size: 58%;
  }
  cover-signal i:nth-child(3n) {
    block-size: 86%;
    opacity: 0.72;
  }

  cover-badge {
    position: absolute;
    inset-block-start: 0.5rem;
    inset-inline-start: 0.5rem;
    display: inline-flex;
    align-items: center;
    gap: 0.3125rem;
    padding: 0.1875rem 0.5rem;
    background: var(--surface-1);
    border: 1px solid var(--hue-edge);
    border-radius: var(--radius-xs);
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    color: var(--hue-fg);

    :global(svg) {
      inline-size: 0.8125rem;
      block-size: 0.8125rem;
    }
  }

  info-title-block {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    min-inline-size: 0;

    h3 {
      margin: 0;
      font-family: var(--font-display);
      font-size: 1.125rem;
      font-weight: var(--font-weight-semibold);
      line-height: 1.25;
      color: var(--text-1);
      overflow-wrap: anywhere;
    }

    [data-part='author'] {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      color: var(--text-3);
    }
  }

  info-metrics {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.5rem;
  }

  metric-cell {
    display: flex;
    flex-direction: column;
    gap: 0.1875rem;
    padding: 0.5rem 0.5625rem;
    background: var(--surface-inset);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    box-shadow: var(--bevel-inset);

    strong {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      font-family: var(--font-mono);
      font-size: 0.8125rem;
      font-variant-numeric: tabular-nums;
      color: var(--text-1);

      :global(svg) {
        inline-size: 0.875rem;
        block-size: 0.875rem;
        color: var(--hue-fg);
      }
    }
  }

  info-excerpt {
    margin: 0;
    font-size: 0.875rem;
    line-height: 1.5;
    color: var(--text-2);
    max-inline-size: 65ch;
  }

  info-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
  }

  info-actions {
    display: flex;
    padding-block-start: 0.25rem;

    :global(button) {
      inline-size: 100%;
      justify-content: space-between;
    }
  }

  info-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    min-block-size: 16rem;
    text-align: center;
    color: var(--text-3);

    :global(svg) {
      inline-size: 1.75rem;
      block-size: 1.75rem;
      color: var(--accent);
      opacity: 0.7;
    }

    p {
      margin: 0;
    }

    [data-part='hint'] {
      font-size: 0.875rem;
      max-inline-size: 24ch;
    }
  }
</style>
