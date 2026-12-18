<script lang="ts">
  import CtfNotStarted from '$lib/components/ctf-not-started.svelte'
  import { IconFlagBanner, IconSearch, IconTrophy } from '$lib/icons'
  import { useClientConfig } from '$lib/query/config'
  import EmptyState from '$lib/ui/empty-state.svelte'
  import Skeleton from '$lib/ui/skeleton.svelte'
  import Spinner from '$lib/ui/spinner.svelte'
  import ScoresLeaderboard from './leaderboard/leaderboard.svelte'
  import { createScoresData } from './model/data.svelte'
  import { createScoresRouteState } from './model/url-state.svelte'
  import ScoresScreenshotContainer from './screenshot/screenshot-container.svelte'
  import ScoresToolbar from './toolbar/toolbar.svelte'

  const configQuery = useClientConfig()
  const ctfName = $derived(configQuery.data?.ctfName)
  const divisions = $derived(configQuery.data?.divisions ?? {})
  const startTime = $derived(configQuery.data?.startTime ?? 0)

  const urlState = createScoresRouteState()

  const data = createScoresData({
    division: () => urlState.division,
    search: () => urlState.search,
    sortMode: () => urlState.sortMode,
    focusedChallengeId: () => urlState.focusedChallengeId,
    showTop3Context: () => urlState.showTop3Context,
    showSelfContext: () => urlState.showSelfContext,
  })

  const revealAfterLoading = data.isLoading

  const endTime = $derived(configQuery.data?.endTime ?? null)

  let screenshotOpen = $state(false)

  const focusFetching = $derived(
    !!urlState.focusedChallengeId &&
      data.entries.length === 0 &&
      (data.hasNextPage || data.isFetchingNextPage)
  )
</script>

<svelte:head>
  {#if ctfName}
    <title>Scores | {ctfName}</title>
  {/if}
</svelte:head>

{#if data.isNotStarted}
  <CtfNotStarted />
{:else}
  <scores-page>
    <scores-app-head>
      <div>
        <span class="ui-chrome-label"
          >SCOREBOARD · {data.total.toLocaleString()} TEAMS</span
        >
        <h1>Scoreboard</h1>
        <p>Follow team rankings and score progress throughout the event.</p>
      </div>
      <scores-event-name>{ctfName}</scores-event-name>
    </scores-app-head>
    <scores-container>
      <ScoresToolbar
        {data}
        {urlState}
        {divisions}
        onScreenshot={() => (screenshotOpen = true)}
      />

      {#if data.isLoading || focusFetching}
        <scores-leaderboard-slot
          aria-label="Loading scoreboard"
          aria-busy="true"
        >
          <scores-skeleton-stack>
            <Skeleton height="16rem" radius="var(--radius-xl)" />
            <podium-skeleton-grid>
              <Skeleton height="9rem" radius="var(--radius-xl)" />
              <Skeleton height="11rem" radius="var(--radius-xl)" />
              <Skeleton height="8.5rem" radius="var(--radius-xl)" />
            </podium-skeleton-grid>
            <Skeleton height="4.25rem" radius="var(--radius-lg)" />
            <Skeleton height="4.25rem" radius="var(--radius-lg)" />
            <Skeleton height="4.25rem" radius="var(--radius-lg)" />
            <scores-loading-caption>
              <Spinner />
              <span class="ui-chrome-label">Updating scoreboard</span>
            </scores-loading-caption>
          </scores-skeleton-stack>
        </scores-leaderboard-slot>
      {:else if data.loadError && data.entries.length === 0}
        <scores-leaderboard-slot>
          <EmptyState
            icon={IconTrophy}
            title="Couldn't load the scoreboard"
            subtitle={data.loadError.message}
          />
        </scores-leaderboard-slot>
      {:else if data.entries.length > 0}
        <scores-frame data-reveal={revealAfterLoading || undefined}>
          <ScoresLeaderboard {data} {urlState} {divisions} {startTime} />
        </scores-frame>
      {:else}
        <scores-leaderboard-slot>
          {#if urlState.focusedChallengeId}
            <EmptyState
              icon={IconFlagBanner}
              title="No solves"
              subtitle="No matching teams have solved this challenge."
            />
          {:else if urlState.search}
            <EmptyState
              icon={IconSearch}
              title="No teams found"
              subtitle="Try a different search term."
            />
          {:else}
            <EmptyState
              icon={IconTrophy}
              title="No scores yet"
              subtitle="Check back once teams start solving."
            />
          {/if}
        </scores-leaderboard-slot>
      {/if}
    </scores-container>

    {#if screenshotOpen}
      <ScoresScreenshotContainer
        open={screenshotOpen}
        onOpenChange={open => (screenshotOpen = open)}
        {urlState}
        ctfName={ctfName ?? ''}
        {startTime}
        {endTime}
      />
    {/if}
  </scores-page>
{/if}

<style>
  scores-page {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-block-size: 0;
    overflow-x: clip;
    padding: clamp(1rem, 2.5vw, 2rem) var(--space-s-m) var(--space-l);
  }

  scores-app-head {
    position: relative;
    isolation: isolate;
    display: flex;
    align-items: end;
    justify-content: space-between;
    gap: 1rem;
    inline-size: 100%;
    max-inline-size: 100rem;
    margin: 0 auto 1rem;
    padding: clamp(1rem, 2.5vw, 1.75rem);
    background:
      radial-gradient(
        ellipse at 90% 10%,
        color-mix(in srgb, var(--arcade-pink) 14%, transparent),
        transparent 44%
      ),
      var(--surface-gradient-1);
    border: 1px solid var(--cabinet-edge);
    border-radius: 0.62rem;
    box-shadow:
      var(--bevel-panel),
      inset 0 1px 0 rgb(255 255 255 / 0.8),
      0 0.8rem 2rem rgb(55 60 50 / 0.08);

    h1 {
      margin: 0.25rem 0;
      color: var(--text-1);
      font: 500 clamp(1.8rem, 4vw, 3rem) var(--font-display);
    }
    p {
      margin: 0;
      color: var(--text-3);
    }
  }

  :global(html[data-theme='dark']) scores-app-head {
    background:
      radial-gradient(
        ellipse at 90% 10%,
        color-mix(in srgb, var(--arcade-pink) 8%, transparent),
        transparent 44%
      ),
      var(--surface-gradient-1);
    box-shadow:
      var(--bevel-panel),
      inset 0 1px 0 var(--highlight),
      0 0.8rem 2rem rgb(0 0 0 / 0.2);
  }

  scores-event-name {
    color: var(--arcade-pink);
    font: 500 0.85rem var(--font-mono);
    text-align: end;
  }

  scores-container {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 1rem;
    inline-size: 100%;
    max-inline-size: 100rem;
    margin-inline: auto;
    min-block-size: 0;
  }

  scores-frame {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-block-size: 0;
  }

  scores-leaderboard-slot {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    min-block-size: 20rem;
  }

  scores-skeleton-stack {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    inline-size: 100%;
  }

  podium-skeleton-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: end;
    gap: 0.75rem;

    @media (width < 48rem) {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  scores-loading-caption {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2xs);
    padding-block-start: var(--space-2xs);
  }

  @media (width < 40rem) {
    scores-app-head {
      align-items: flex-start;
      flex-direction: column;
    }
    scores-event-name {
      text-align: start;
    }
  }
</style>
