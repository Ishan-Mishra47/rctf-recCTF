<script lang="ts">
  import type { Challenge } from '@rctf/types'
  import { useQueryClient } from '@tanstack/svelte-query'
  import { afterNavigate, pushState, replaceState } from '$app/navigation'
  import { page } from '$app/state'
  import {
    deriveBloodIds,
    deriveSolvedIds,
    invalidateAfterSolve,
    useChallenges,
  } from '$lib/query/challenges'
  import { useCurrentUser } from '$lib/query/user'
  import Dialog from '$lib/ui/dialog.svelte'
  import { tick } from 'svelte'
  import { SvelteSet } from 'svelte/reactivity'
  import ChallengeDetails from './details/details.svelte'
  import ChallengesList from './list/list.svelte'
  import {
    getDeepLinkId,
    resolveClose,
    type CloseSource,
  } from './model/drawer-history'

  type ChallengeListProps = {
    challenges: Challenge[]
    solvedIds: ReadonlySet<string>
    bloodIds: { gold: Set<string>; silver: Set<string>; bronze: Set<string> }
    selectedId: string | null
    onSelect: (challenge: Challenge) => void
    onOpen: (challenge: Challenge) => void
    deepLinkTarget: string | null
  }
  type ChallengeDetailProps = {
    challenge: Challenge | null
    isSolved: boolean
    onSolve: (challengeId: string) => void
    tab: string
    onTabChange: (tab: string) => void
    closeProps?: Record<string, unknown>
  }

  const DESKTOP_MIN_WIDTH = 768

  const queryClient = useQueryClient()
  const challengesQuery = useChallenges()
  const userQuery = useCurrentUser()

  const challenges = $derived(challengesQuery.data ?? [])
  const challengeIds = $derived(new Set(challenges.map(c => c.id)))
  const selfSolves = $derived(userQuery.data?.solves)

  const localSolvedIds = new SvelteSet<string>()
  const solvedIds = $derived(deriveSolvedIds(selfSolves, localSolvedIds))
  const bloodIds = $derived(deriveBloodIds(selfSolves))

  let selectedId = $state<string | null>(null)
  let launchOpen = $state(false)
  let detailsTab = $state('details')
  let deepLinkTarget = $state<string | null>(null)
  let innerWidth = $state(0)
  let routerReady = $state(false)
  let pendingDrawerId = $state<string | null>(null)

  const isMobile = $derived(innerWidth > 0 && innerWidth < DESKTOP_MIN_WIDTH)

  const selectedChallenge = $derived(
    selectedId ? (challenges.find(c => c.id === selectedId) ?? null) : null
  )
  const selectedIsSolved = $derived(
    selectedChallenge ? solvedIds.has(selectedChallenge.id) : false
  )

  const drawerOpen = $derived(
    isMobile && selectedId !== null && page.state.challengeDrawer === true
  )

  const modalOpen = $derived(
    isMobile ? drawerOpen : launchOpen && selectedChallenge !== null
  )

  function challengeUrl(id: string | null): string {
    const url = new URL(page.url)
    if (id) {
      url.searchParams.set('challenge', id)
    } else {
      url.searchParams.delete('challenge')
    }
    return `${url.pathname}${url.search}`
  }

  function openDrawer(id: string) {
    pushState(challengeUrl(id), { challengeDrawer: true })
  }

  function closeDrawer(source: CloseSource) {
    if (
      resolveClose(source, page.state.challengeDrawer === true) ===
      'history-back'
    ) {
      history.back()
    }
  }

  function handleSelect(challenge: Challenge) {
    selectedId = challenge.id
  }

  function handleOpen(challenge: Challenge) {
    selectedId = challenge.id
    if (!isMobile) {
      launchOpen = true
      replaceState(challengeUrl(challenge.id), { ...page.state })
    } else if (page.state.challengeDrawer === true) {
      replaceState(challengeUrl(challenge.id), { challengeDrawer: true })
    } else {
      openDrawer(challenge.id)
    }
  }

  function handleDialogOpenChange(open: boolean) {
    if (isMobile) {
      if (!open) closeDrawer('backdrop')
      return
    }
    launchOpen = open
    if (!open) {
      replaceState(challengeUrl(null), { ...page.state })
    }
  }

  function handleSolve(challengeId: string) {
    invalidateAfterSolve(queryClient, challengeId, id => localSolvedIds.add(id))
  }

  function scrollToRow(id: string, attempts = 60) {
    const el = document.getElementById(`chall-${id}`)
    if (el) {
      el.scrollIntoView({ behavior: 'instant', block: 'center' })
    } else if (attempts > 0) {
      requestAnimationFrame(() => scrollToRow(id, attempts - 1))
    }
  }

  let latched = $state(false)
  $effect(() => {
    if (latched || challenges.length === 0 || innerWidth === 0) return

    const id = getDeepLinkId(page.url, challengeIds)
    if (id) {
      selectedId = id
      deepLinkTarget = id
      if (isMobile) {
        pendingDrawerId = id
      } else {
        launchOpen = true
      }
      void tick().then(() => scrollToRow(id))
    }
    latched = true
  })

  afterNavigate(() => {
    routerReady = true
    if (pendingDrawerId && isMobile && page.state.challengeDrawer !== true) {
      const id = pendingDrawerId
      pendingDrawerId = null
      openDrawer(id)
    }
  })

  let wasMobile = $state(false)
  $effect(() => {
    const mobile = isMobile
    if (wasMobile === mobile) return
    wasMobile = mobile
    if (!mobile) {
      if (page.state.challengeDrawer === true) closeDrawer('resize-to-desktop')
    } else if (
      routerReady &&
      selectedId &&
      launchOpen &&
      page.state.challengeDrawer !== true
    ) {
      openDrawer(selectedId)
    }
  })

  const listProps = $derived<ChallengeListProps>({
    challenges,
    solvedIds,
    bloodIds,
    selectedId: selectedChallenge?.id ?? null,
    onSelect: handleSelect,
    onOpen: handleOpen,
    deepLinkTarget,
  })
  const detailProps = $derived<ChallengeDetailProps>({
    challenge: selectedChallenge,
    isSolved: selectedIsSolved,
    onSolve: handleSolve,
    tab: detailsTab,
    onTabChange: tab => (detailsTab = tab),
  })
</script>

<svelte:window bind:innerWidth />

<challenges-page data-form={isMobile ? 'mobile' : 'desktop'}>
  <library-shell>
    <ChallengesList {...listProps} />
  </library-shell>

  <Dialog
    open={modalOpen}
    onOpenChange={handleDialogOpenChange}
    title={selectedChallenge?.name ?? 'Challenge details'}
    titleHidden
    presentation={isMobile ? 'drawer' : 'center'}
    flush
    skin="handheld"
  >
    {#snippet children({ closeProps })}
      <launch-dialog-body tabindex="-1">
        {#key detailProps.challenge?.id}
          <ChallengeDetails {...detailProps} {closeProps} />
        {/key}
      </launch-dialog-body>
    {/snippet}
  </Dialog>
</challenges-page>

<style>
  challenges-page {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-block-size: 0;
    inline-size: 100%;
    max-inline-size: 98rem;
    margin-inline: auto;
    padding: 0.75rem var(--space-s-m) var(--space-m);
    --dialog-max-inline-size: 56rem;
    --dialog-max-block-size: 88dvh;
    --dialog-block-size: min(86dvh, 46rem);
  }

  library-shell {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-block-size: 0;
  }

  launch-dialog-body {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-block-size: 0;
    block-size: 100%;
    outline: none;
  }
</style>
