<script lang="ts">
  import { isAuthenticated } from '$lib/api'
  import CtfNotStarted from '$lib/components/ctf-not-started.svelte'
  import { IconFlagBannerFold } from '$lib/icons'
  import { useChallenges } from '$lib/query/challenges'
  import { useClientConfig } from '$lib/query/config'
  import { ApiError } from '$lib/query/core'
  import Button from '$lib/ui/button.svelte'
  import Card from '$lib/ui/card.svelte'
  import EmptyState from '$lib/ui/empty-state.svelte'
  import Skeleton from '$lib/ui/skeleton.svelte'
  import Challenges from './challenges.svelte'

  const configQuery = useClientConfig()
  const ctfName = $derived(configQuery.data?.ctfName)

  const challengesQuery = useChallenges()
  const challenges = $derived(challengesQuery.data)
  const isPending = $derived(challengesQuery.isPending)
  const error = $derived(challengesQuery.error)
  const isNotStarted = $derived(ApiError.isNotStarted(error))

  const revealAfterLoading = challengesQuery.isPending
</script>

<svelte:head>
  {#if ctfName}
    <title>Challenges | {ctfName}</title>
  {/if}
</svelte:head>

{#if challenges && challenges.length > 0}
  <challenge-app>
    <challenge-app-head>
      <div>
        <span class="ui-chrome-label"
          >CHALLENGE LIBRARY · {challenges.length} AVAILABLE</span
        >
        <h1>Challenges</h1>
        <p>
          Browse the challenge set, track solves, and open a challenge to begin.
        </p>
      </div>
      <a href="/scores" aria-label="Open scoreboard"
        >Scoreboard <span aria-hidden="true">></span></a
      >
    </challenge-app-head>
    <challenges-reveal data-reveal={revealAfterLoading || undefined}>
      <Challenges />
    </challenges-reveal>
  </challenge-app>
{:else if isPending}
  <challenge-app>
    <challenge-app-head>
      <div>
        <span class="ui-chrome-label">CHALLENGE LIBRARY</span>
        <h1>Challenges</h1>
        <p>Browse challenges by category and open one to begin.</p>
      </div>
    </challenge-app-head>
    <library-loading aria-label="Loading challenge library" aria-busy="true">
      <Skeleton height="4.25rem" radius="var(--radius-xl)" />
      <library-loading-grid>
        <loading-rail>
          <Skeleton height="2.75rem" radius="var(--radius-lg)" />
          <Skeleton height="2.75rem" radius="var(--radius-lg)" />
          <Skeleton height="2.75rem" radius="var(--radius-lg)" />
          <Skeleton height="2.75rem" radius="var(--radius-lg)" />
        </loading-rail>
        <loading-shelf>
          <Skeleton height="12.5rem" radius="var(--radius-lg)" />
          <Skeleton height="12.5rem" radius="var(--radius-lg)" />
          <Skeleton height="12.5rem" radius="var(--radius-lg)" />
          <Skeleton height="12.5rem" radius="var(--radius-lg)" />
          <Skeleton height="12.5rem" radius="var(--radius-lg)" />
          <Skeleton height="12.5rem" radius="var(--radius-lg)" />
        </loading-shelf>
        <loading-info>
          <Skeleton height="24rem" radius="var(--radius-xl)" />
        </loading-info>
      </library-loading-grid>
    </library-loading>
  </challenge-app>
{:else if isNotStarted}
  <challenge-app
    ><challenge-app-head
      ><div>
        <span class="ui-chrome-label">CHALLENGE LIBRARY</span>
        <h1>Challenges</h1>
      </div></challenge-app-head
    ><CtfNotStarted /></challenge-app
  >
{:else if error}
  <challenge-app
    ><challenge-app-head
      ><div>
        <span class="ui-chrome-label">CHALLENGE LIBRARY</span>
        <h1>Challenges</h1>
      </div></challenge-app-head
    >
    <page-status>
      <Card title="Challenges">
        <p>{error.message}</p>
        {#if !isAuthenticated()}
          <Button href="/login">Login</Button>
        {/if}
      </Card>
    </page-status>
  </challenge-app>
{:else}
  <challenge-app
    ><challenge-app-head
      ><div>
        <span class="ui-chrome-label">CHALLENGE LIBRARY</span>
        <h1>Challenges</h1>
      </div></challenge-app-head
    >
    <challenges-empty>
      <EmptyState
        icon={IconFlagBannerFold}
        title="No challenges yet"
        subtitle="Check back soon for challenges!"
      />
    </challenges-empty>
  </challenge-app>
{/if}

<style>
  challenge-app {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: clamp(1rem, 2.5vw, 2rem);
    inline-size: min(100%, 120rem);
    margin-inline: auto;
    padding: clamp(1rem, 3vw, 2.5rem) clamp(0.75rem, 2.5vw, 2rem) 3rem;
  }

  challenge-app-head {
    position: relative;
    isolation: isolate;
    display: flex;
    align-items: end;
    justify-content: space-between;
    gap: 1.5rem;
    padding: clamp(1rem, 2.5vw, 2rem);
    background:
      radial-gradient(
        ellipse at 100% 0%,
        color-mix(in srgb, var(--arcade-cyan) 12%, transparent),
        transparent 48%
      ),
      var(--surface-gradient-1);
    border: 1px solid var(--cabinet-edge);
    border-radius: 0.62rem;
    box-shadow:
      var(--bevel-panel),
      0 1rem 3rem rgb(55 60 50 / 0.1),
      inset 0 1px 0 rgb(255 255 255 / 0.75);

    h1 {
      margin: 0.35rem 0;
      color: var(--text-1);
      font: 500 clamp(1.9rem, 4vw, 3.2rem) var(--font-display);
      letter-spacing: 0.01em;
    }
    p {
      margin: 0;
      color: var(--text-3);
    }
    a {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      min-block-size: 2.75rem;
      padding-inline: 0.9rem;
      color: var(--hue-fg, var(--accent));
      text-decoration: none;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-md);
      background: var(--surface-inset);
    }
    a:hover {
      color: var(--text-1);
      border-color: var(--accent);
    }
    a:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 3px;
    }
  }

  :global(html[data-theme='dark']) challenge-app-head {
    background:
      radial-gradient(
        ellipse at 100% 0%,
        color-mix(in srgb, var(--arcade-cyan) 8%, transparent),
        transparent 48%
      ),
      var(--surface-gradient-1);
    box-shadow:
      var(--bevel-panel),
      0 1rem 3rem rgb(0 0 0 / 0.22),
      inset 0 1px 0 var(--highlight);
  }

  challenges-reveal {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-block-size: 0;
  }

  @media (width < 40rem) {
    challenge-app-head {
      align-items: flex-start;
      flex-direction: column;
    }
  }

  library-loading {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    inline-size: 100%;
    max-inline-size: 96rem;
    margin-inline: auto;
    padding: 0.75rem var(--space-s-m) var(--space-l);
  }

  library-loading-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;

    @media (width >= 64rem) {
      grid-template-columns: 14.5rem minmax(0, 1fr) 21rem;
    }
  }

  loading-rail,
  loading-info {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  loading-info {
    display: none;

    @media (width >= 64rem) {
      display: flex;
    }
  }

  loading-shelf {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
    gap: 0.75rem;
  }

  page-status,
  challenges-empty {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    padding: var(--space-m);
  }

  page-status {
    font-size: var(--step-2);
    color: var(--text-3);

    :global(ui-card) {
      inline-size: 100%;
      max-inline-size: 28rem;
      font-size: var(--step-0);
      color: var(--text-2);
    }

    p {
      color: var(--text-3);
    }

    :global(a) {
      inline-size: 100%;
    }
  }
</style>
