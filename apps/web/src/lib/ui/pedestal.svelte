<script lang="ts">
  import CrestArt from './crest-art.svelte'
  import LazyAvatar from './lazy-avatar.svelte'

  interface Props {
    place: 1 | 2 | 3
    teamId: string
    name: string
    score: number
    solvesCount: number
    avatarUrl?: string | null
    countryCode?: string | null
    flagFilename?: string | null
    divisionName?: string
    divisionPlace?: number | null
    lastSolveText?: string | null
    isSelf?: boolean
    onHover?: (hovering: boolean) => void
  }

  let {
    place,
    teamId,
    name,
    score,
    solvesCount,
    avatarUrl,
    countryCode,
    flagFilename,
    divisionName,
    divisionPlace,
    lastSolveText,
    isSelf = false,
    onHover,
  }: Props = $props()

  const tierLabel = $derived(place === 1 ? '1ST' : place === 2 ? '2ND' : '3RD')
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<podium-pedestal
  data-place={place}
  data-self={isSelf ? '' : undefined}
  onpointerenter={() => onHover?.(true)}
  onpointerleave={() => onHover?.(false)}
>
  <pedestal-cap>
    <cap-top>
      <rank-medal>{tierLabel}</rank-medal>
      {#if isSelf}
        <you-tag>YOU</you-tag>
      {/if}
      {#if divisionName && divisionPlace}
        <div-rank title="{divisionName} #{divisionPlace}">
          #{divisionPlace}
        </div-rank>
      {/if}
    </cap-top>

    <crest-row>
      <CrestArt seed={teamId} {name} size="lg" />
      {#if avatarUrl}
        <avatar-frame>
          <LazyAvatar src={avatarUrl} {name} />
        </avatar-frame>
      {/if}
    </crest-row>

    <team-heading>
      <a href="/profile/{teamId}" title={name}>{name}</a>
      {#if flagFilename && countryCode}
        <img
          src="/flags/{flagFilename}"
          alt="{countryCode} flag"
          title={countryCode}
          loading="lazy"
          decoding="async"
          width="18"
          height="18"
          draggable="false"
        />
      {/if}
    </team-heading>

    <pedestal-score>
      <strong>{score.toLocaleString()} <span>pts</span></strong>
      <small>{solvesCount} solve{solvesCount === 1 ? '' : 's'}</small>
    </pedestal-score>

    {#if lastSolveText}
      <last-solve>LAST {lastSolveText}</last-solve>
    {/if}
  </pedestal-cap>

  <pedestal-plinth aria-hidden="true">
    <span>#{place}</span>
  </pedestal-plinth>
</podium-pedestal>

<style>
  podium-pedestal {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    min-inline-size: 0;
    --rim: var(--gold);
    --rim-soft: var(--gold-soft);

    &[data-place='2'] {
      --rim: var(--silver);
      --rim-soft: var(--silver-soft);
    }

    &[data-place='3'] {
      --rim: var(--bronze);
      --rim-soft: var(--bronze-soft);
    }
  }

  pedestal-cap {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    padding: 0.875rem 0.75rem;
    text-align: center;
    background: linear-gradient(
      165deg,
      color-mix(in oklab, var(--rim-soft) 72%, var(--surface-3)) 0%,
      var(--surface-2) 60%,
      var(--surface-1) 100%
    );
    border: 1px solid color-mix(in oklab, var(--rim) 44%, transparent);
    border-radius: var(--radius-xl) var(--radius-xl) var(--radius-sm)
      var(--radius-sm);
    box-shadow:
      inset 0 1px 0 var(--highlight-strong),
      0 0 28px -12px color-mix(in oklab, var(--rim) 36%, transparent),
      var(--shadow-md);
    transition:
      transform var(--motion-med) var(--ease-spring),
      border-color var(--motion-fast) var(--ease-spring);

    podium-pedestal:hover & {
      transform: translateY(-2px);
      border-color: var(--rim);
    }

    podium-pedestal[data-self] & {
      box-shadow:
        inset 0 0 0 1px var(--success),
        0 0 28px -10px var(--success-glow),
        var(--shadow-md);
    }

    @media (prefers-reduced-motion: reduce) {
      podium-pedestal:hover & {
        transform: none;
      }
    }
  }

  cap-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    inline-size: 100%;
    gap: 0.375rem;
  }

  rank-medal {
    padding: 0.125rem 0.4375rem;
    border-radius: var(--radius-xs);
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    font-weight: var(--font-weight-semibold);
    letter-spacing: 0.08em;
    color: var(--rim);
    background: var(--rim-soft);
    border: 1px solid color-mix(in oklab, var(--rim) 42%, transparent);
  }

  you-tag {
    padding: 0.125rem 0.4375rem;
    border-radius: var(--radius-xs);
    font-family: var(--font-mono);
    font-size: 0.625rem;
    font-weight: var(--font-weight-semibold);
    letter-spacing: 0.08em;
    color: var(--success);
    background: var(--success-soft);
    border: 1px solid color-mix(in oklab, var(--success) 45%, transparent);
  }

  div-rank {
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    color: var(--text-3);
  }

  crest-row {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
  }

  avatar-frame {
    display: inline-flex;
    inline-size: 2.25rem;
    block-size: 2.25rem;
    overflow: hidden;
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-full);
  }

  team-heading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.375rem;
    max-inline-size: 100%;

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
        color: var(--rim);
      }

      &:focus-visible {
        outline: 2px solid var(--accent);
        outline-offset: 2px;
        border-radius: var(--radius-xs);
      }
    }

    img {
      flex-shrink: 0;
      border-radius: 3px;
    }
  }

  pedestal-score {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;

    strong {
      font-size: 1.0625rem;
      color: var(--text-1);

      span {
        font-size: 0.75rem;
        font-weight: var(--font-weight-normal);
        color: var(--text-3);
      }
    }

    small {
      font-size: 0.75rem;
      color: var(--text-3);
    }
  }

  last-solve {
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.05em;
    color: var(--text-3);
  }

  pedestal-plinth {
    display: flex;
    align-items: center;
    justify-content: center;
    block-size: 1.625rem;
    margin-inline: 0.375rem;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    letter-spacing: 0.1em;
    color: var(--rim);
    background: linear-gradient(
      180deg,
      var(--surface-3) 0%,
      var(--surface-1) 100%
    );
    border-inline: 1px solid color-mix(in oklab, var(--rim) 28%, transparent);
    border-block-end: 1px solid var(--border-dark);
    border-radius: 0 0 var(--radius-md) var(--radius-md);
    box-shadow: var(--bevel-inset);

    podium-pedestal[data-place='1'] & {
      block-size: 2.875rem;
    }

    podium-pedestal[data-place='2'] & {
      block-size: 2rem;
    }

    podium-pedestal[data-place='3'] & {
      block-size: 1.375rem;
    }
  }
</style>
