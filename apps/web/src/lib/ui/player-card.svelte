<script lang="ts">
  import ScoresSparkline from '$lib/chart/sparkline.svelte'
  import { getNameHueIndex } from '$lib/utils/category-hue'
  import type { GraphPoint } from '../../routes/scores/model/transforms'
  import ScoresDelta from '../../routes/scores/leaderboard/team-row-delta.svelte'
  import CrestArt from './crest-art.svelte'
  import LazyAvatar from './lazy-avatar.svelte'

  interface Props {
    teamId: string
    name: string
    rank: number
    score: number
    leaderScore: number
    solvesCount: number
    lastSolveText?: string | null
    avatarUrl?: string | null
    countryCode?: string | null
    flagFilename?: string | null
    statusText?: string | null
    divisionName?: string
    divisionPlace?: number | null
    delta?: number | null
    sparkline?: GraphPoint[]
    seriesColor?: string
    isSelf?: boolean
    altRow?: boolean
    pinned?: boolean
    onHover?: (hovering: boolean) => void
  }

  let {
    teamId,
    name,
    rank,
    score,
    leaderScore,
    solvesCount,
    lastSolveText,
    avatarUrl,
    countryCode,
    flagFilename,
    statusText,
    divisionName,
    divisionPlace,
    delta = null,
    sparkline = [],
    seriesColor = 'var(--accent)',
    isSelf = false,
    altRow = false,
    pinned = false,
    onHover,
  }: Props = $props()

  const hue = $derived(getNameHueIndex(name || teamId))
  const barPercent = $derived(
    leaderScore > 0
      ? Math.max(0, Math.min(100, (score / leaderScore) * 100))
      : 0
  )
  const medalClass = $derived(
    rank === 1
      ? 'gold'
      : rank === 2
        ? 'silver'
        : rank === 3
          ? 'bronze'
          : undefined
  )
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<player-card
  data-team-id={teamId}
  data-hue={hue}
  data-medal={medalClass}
  data-self={isSelf ? '' : undefined}
  data-alt={altRow ? '' : undefined}
  data-pinned={pinned ? '' : undefined}
  data-delta-flash={delta && delta > 0 ? '' : undefined}
  onpointerenter={() => onHover?.(true)}
  onpointerleave={() => onHover?.(false)}
>
  <rank-slot>
    <span data-part="rank">#{rank}</span>
    {#if divisionName && divisionPlace}
      <small title="{divisionName} rank #{divisionPlace}">
        #{divisionPlace}
      </small>
    {/if}
    {#if delta}
      <ScoresDelta {delta} />
    {/if}
  </rank-slot>

  <identity-slot>
    <CrestArt seed={teamId} {name} size="md" />
    {#if avatarUrl}
      <avatar-wrap>
        <LazyAvatar src={avatarUrl} {name} />
      </avatar-wrap>
    {/if}
    <identity-text>
      <title-line>
        <a href="/profile/{teamId}" title={name}>{name}</a>
        {#if isSelf}
          <you-chip>YOU</you-chip>
        {/if}
      </title-line>
      {#if (flagFilename && countryCode) || statusText}
        <meta-line>
          {#if flagFilename && countryCode}
            <img
              src="/flags/{flagFilename}"
              alt="{countryCode} flag"
              title={countryCode}
              loading="lazy"
              decoding="async"
              width="16"
              height="16"
              draggable="false"
            />
          {/if}
          {#if statusText}
            <span title={statusText}>{statusText}</span>
          {/if}
        </meta-line>
      {/if}
    </identity-text>
  </identity-slot>

  <gauge-slot>
    <gauge-track aria-hidden="true">
      <gauge-fill style:inline-size={`${barPercent.toFixed(1)}%`}></gauge-fill>
    </gauge-track>
    <gauge-meta>
      <span>{solvesCount} solve{solvesCount === 1 ? '' : 's'}</span>
      {#if lastSolveText}
        <span>&middot; {lastSolveText}</span>
      {/if}
    </gauge-meta>
  </gauge-slot>

  <score-slot>
    <strong>{score.toLocaleString()} <span>pts</span></strong>
    {#if sparkline.length > 1}
      <spark-wrap>
        <ScoresSparkline data={sparkline} id={teamId} color={seriesColor} />
      </spark-wrap>
    {/if}
  </score-slot>
</player-card>

<style>
  player-card {
    position: relative;
    display: grid;
    grid-template-columns: 4.5rem minmax(0, 1.4fr) minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.75rem 1rem;
    padding: 0.6875rem 1rem;
    background: var(--surface-gradient-1);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    box-shadow: var(--bevel-surface);
    transition:
      border-color var(--motion-fast) var(--ease-spring),
      background var(--motion-fast) var(--ease-spring),
      box-shadow var(--motion-fast) var(--ease-spring);

    &[data-alt] {
      background: var(--surface-gradient-2);
    }

    &:hover {
      border-color: var(--hue-edge);
      box-shadow:
        var(--bevel-surface),
        0 8px 20px -10px var(--hue-glow);
    }

    &[data-self] {
      border-color: color-mix(in oklab, var(--success) 65%, transparent);
      background: color-mix(
        in oklab,
        var(--success-soft) 55%,
        var(--surface-2)
      );
      box-shadow:
        inset 0 0 0 1px color-mix(in oklab, var(--success) 35%, transparent),
        0 8px 24px -10px var(--success-glow);
    }

    &[data-pinned] {
      box-shadow:
        inset 0 0 0 1px color-mix(in oklab, var(--success) 45%, transparent),
        var(--shadow-md);
    }

    &[data-delta-flash] {
      animation: rank-shimmer 2.2s var(--ease-spring) 1;
    }

    @media (width < 48rem) {
      grid-template-columns: 3.75rem minmax(0, 1fr) auto;
      gap: 0.5rem 0.625rem;
      padding: 0.625rem 0.75rem;
    }

    @media (prefers-reduced-motion: reduce) {
      &[data-delta-flash] {
        animation: none;
      }
    }
  }

  @keyframes rank-shimmer {
    0% {
      box-shadow:
        inset 0 1px 0 var(--highlight),
        0 0 0 1px var(--success-glow);
    }
    50% {
      box-shadow:
        inset 0 1px 0 var(--highlight-strong),
        0 0 22px -6px var(--success-glow);
    }
  }

  rank-slot {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.125rem;
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;

    [data-part='rank'] {
      font-size: 0.9375rem;
      font-weight: var(--font-weight-semibold);
      color: var(--text-1);

      player-card[data-medal='gold'] & {
        color: var(--gold);
      }

      player-card[data-medal='silver'] & {
        color: var(--silver);
      }

      player-card[data-medal='bronze'] & {
        color: var(--bronze);
      }

      player-card[data-self] & {
        color: var(--success);
      }
    }

    small {
      font-size: 0.6875rem;
      color: var(--text-3);
    }
  }

  identity-slot {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    min-inline-size: 0;
  }

  avatar-wrap {
    display: inline-flex;
    flex-shrink: 0;
    inline-size: 1.875rem;
    block-size: 1.875rem;
    overflow: hidden;
    border-radius: var(--radius-full);
    border: 1px solid var(--border-subtle);
  }

  identity-text {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    min-inline-size: 0;
  }

  title-line {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    min-inline-size: 0;

    a {
      overflow: hidden;
      font-family: var(--font-display);
      font-size: 0.9375rem;
      font-weight: var(--font-weight-semibold);
      color: var(--text-1);
      text-decoration: none;
      text-overflow: ellipsis;
      white-space: nowrap;

      &:hover {
        color: var(--hue-fg);
      }

      &:focus-visible {
        outline: 2px solid var(--accent);
        outline-offset: 2px;
        border-radius: var(--radius-xs);
      }
    }
  }

  you-chip {
    flex-shrink: 0;
    padding: 0.0625rem 0.375rem;
    border-radius: var(--radius-xs);
    font-family: var(--font-mono);
    font-size: 0.625rem;
    font-weight: var(--font-weight-semibold);
    letter-spacing: 0.08em;
    color: var(--success);
    background: var(--success-soft);
    border: 1px solid color-mix(in oklab, var(--success) 45%, transparent);
  }

  meta-line {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    min-inline-size: 0;
    font-size: 0.75rem;
    color: var(--text-3);

    span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    img {
      flex-shrink: 0;
      border-radius: 2px;
    }
  }

  gauge-slot {
    display: flex;
    flex-direction: column;
    gap: 0.3125rem;
    min-inline-size: 0;

    @media (width < 48rem) {
      grid-column: 1 / -1;
      order: 4;
    }
  }

  gauge-track {
    position: relative;
    display: block;
    inline-size: 100%;
    block-size: 0.4375rem;
    overflow: hidden;
    background: var(--surface-inset);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-full);
    box-shadow: var(--bevel-inset);
  }

  gauge-fill {
    display: block;
    block-size: 100%;
    border-radius: var(--radius-full);
    background: linear-gradient(
      90deg,
      color-mix(in oklab, var(--hue-fg) 68%, transparent),
      var(--hue-fg)
    );
    transition: inline-size var(--motion-med) var(--ease-spring);

    player-card[data-self] & {
      background: linear-gradient(
        90deg,
        color-mix(in oklab, var(--success) 68%, transparent),
        var(--success)
      );
    }
  }

  gauge-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-3);
  }

  score-slot {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.1875rem;
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;

    strong {
      font-size: 0.9375rem;
      color: var(--text-1);

      span {
        font-size: 0.75rem;
        font-weight: var(--font-weight-normal);
        color: var(--text-3);
      }
    }
  }

  spark-wrap {
    display: inline-flex;
    align-items: center;

    @media (width < 48rem) {
      display: none;
    }
  }
</style>
