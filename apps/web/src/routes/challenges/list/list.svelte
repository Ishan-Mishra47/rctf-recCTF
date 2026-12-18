<script lang="ts">
  import { ChallengeScoringKind, type Challenge } from '@rctf/types'
  import {
    IconEye,
    IconEyeClosed,
    IconFlagBanner,
    IconQuestion,
  } from '$lib/icons'
  import CategoryTab from '$lib/ui/category-tab.svelte'
  import EmptyState from '$lib/ui/empty-state.svelte'
  import HudStrip from '$lib/ui/hud-strip.svelte'
  import InfoPanel from '$lib/ui/info-panel.svelte'
  import Tooltip from '$lib/ui/tooltip.svelte'
  import { getCategoryConfig } from '$lib/utils/categories'
  import { getCategoryHueIndex } from '$lib/utils/category-hue'
  import { useHorizonTint } from '$lib/utils/horizon-tint.svelte'
  import { mergeProps } from '@zag-js/svelte'
  import ChallengesListItem from './list-item.svelte'
  import {
    computeStats,
    filterChallenges,
    groupChallenges,
    resolveCategory,
  } from './list-logic'
  import { loadPreferences, savePreferences } from './preferences'

  interface Props {
    challenges: Challenge[]
    solvedIds: ReadonlySet<string>
    bloodIds: { gold: Set<string>; silver: Set<string>; bronze: Set<string> }
    selectedId: string | null
    onSelect: (challenge: Challenge) => void
    onOpen: (challenge: Challenge) => void
    deepLinkTarget: string | null
  }

  let {
    challenges,
    solvedIds,
    bloodIds,
    selectedId,
    onSelect,
    onOpen,
    deepLinkTarget,
  }: Props = $props()

  const initialPrefs = loadPreferences()
  let searchQuery = $state('')
  let hideSolved = $state(initialPrefs.hideSolved)
  let collapsedCategories = $state<string[]>(initialPrefs.collapsedCategories)
  let selectedCategory = $state<string | null>(null)
  let focusedId = $state<string | null>(null)
  let searchInputEl = $state<HTMLInputElement | null>(null)
  let shelfEl = $state<HTMLElement | null>(null)

  const searching = $derived(searchQuery.trim().length > 0)

  const baseGroups = $derived(groupChallenges(challenges))
  const filterCategories = $derived(baseGroups.map(g => g.category))

  const visibleChallenges = $derived.by(() => {
    const searched = filterChallenges(challenges, {
      query: searchQuery,
      hideSolved: false,
      solvedIds,
    })
    return searched.filter(challenge => {
      if (challenge.id === deepLinkTarget) return true
      if (hideSolved && solvedIds.has(challenge.id)) return false
      if (
        selectedCategory &&
        resolveCategory(challenge.category) !== selectedCategory
      ) {
        return false
      }
      return true
    })
  })

  const groups = $derived(groupChallenges(visibleChallenges))
  const visibleOrdered = $derived(groups.flatMap(g => g.challenges))
  const stats = $derived(computeStats(challenges, solvedIds))

  // Keep the active challenge valid across filters and sync external selection.
  $effect(() => {
    if (selectedId && visibleOrdered.some(c => c.id === selectedId)) {
      focusedId = selectedId
    }
  })

  const focusedChallenge = $derived.by(() => {
    if (visibleOrdered.length === 0) return null
    if (focusedId) {
      const match = visibleOrdered.find(c => c.id === focusedId)
      if (match) return match
    }
    return visibleOrdered[0] ?? null
  })

  const activeHue = $derived(
    focusedChallenge
      ? getCategoryHueIndex(focusedChallenge.category)
      : selectedCategory
        ? getCategoryHueIndex(selectedCategory)
        : 2
  )

  useHorizonTint(() => activeHue)

  const emptySubtitle = $derived.by(() => {
    if (searching && hideSolved)
      return 'Try a different search or show solved challenges'
    if (searching) return 'Try a different search term'
    if (hideSolved) return 'All challenges in this category are solved.'
    return 'No challenges available'
  })

  function bloodTierOf(id: string): 'gold' | 'silver' | 'bronze' | null {
    if (bloodIds.gold.has(id)) return 'gold'
    if (bloodIds.silver.has(id)) return 'silver'
    if (bloodIds.bronze.has(id)) return 'bronze'
    return null
  }

  function toggleHideSolved() {
    hideSolved = !hideSolved
    savePreferences({ hideSolved, collapsedCategories })
  }

  function handleTileClick(challenge: Challenge) {
    focusedId = challenge.id
    onSelect(challenge)
  }

  function handleCategoryCycle(direction: -1 | 1) {
    const slots: Array<string | null> = [null, ...filterCategories]
    const currentIdx = slots.indexOf(selectedCategory)
    const nextIdx = (currentIdx + direction + slots.length) % slots.length
    selectedCategory = slots[nextIdx] ?? null
  }

  function handleTabKeyDown(event: KeyboardEvent) {
    if (
      event.key !== 'ArrowUp' &&
      event.key !== 'ArrowDown' &&
      event.key !== 'ArrowLeft' &&
      event.key !== 'ArrowRight'
    ) {
      return
    }
    const list = event.currentTarget as HTMLElement
    const tabs = [...list.querySelectorAll<HTMLButtonElement>('[role="tab"]')]
    const current = event.target as HTMLButtonElement | null
    const idx = current ? tabs.indexOf(current) : -1
    if (idx === -1 || tabs.length === 0) return
    const delta = event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 1
    const next = tabs[(idx + delta + tabs.length) % tabs.length]
    if (!next) return
    event.preventDefault()
    next.focus()
    next.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  function handleShelfKeyDown(event: KeyboardEvent) {
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    ) {
      return
    }
    const target = event.target as HTMLElement | null
    if (
      event.key === 'Enter' &&
      focusedChallenge &&
      target?.matches('[data-cartridge-tile]')
    ) {
      event.preventDefault()
      onSelect(focusedChallenge)
      return
    }
    if (
      event.key !== 'ArrowLeft' &&
      event.key !== 'ArrowRight' &&
      event.key !== 'ArrowUp' &&
      event.key !== 'ArrowDown' &&
      event.key !== 'Home' &&
      event.key !== 'End'
    ) {
      return
    }
    if (!shelfEl || !target?.matches('[data-cartridge-tile]')) return

    const candidates = [
      ...shelfEl.querySelectorAll<HTMLButtonElement>('[data-cartridge-tile]'),
    ].filter(el => el.checkVisibility?.() ?? true)
    if (candidates.length === 0) return

    let nextButton: HTMLButtonElement | null = null
    if (event.key === 'Home') {
      nextButton = candidates[0] ?? null
    } else if (event.key === 'End') {
      nextButton = candidates[candidates.length - 1] ?? null
    } else {
      nextButton = findSpatialCandidate(
        target,
        candidates,
        event.key as 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown'
      )
    }

    if (!nextButton) return
    event.preventDefault()
    nextButton.focus()
    nextButton.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  function findSpatialCandidate(
    currentEl: HTMLElement,
    candidates: HTMLButtonElement[],
    dir: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown'
  ): HTMLButtonElement | null {
    const cur = currentEl.getBoundingClientRect()
    const curCx = cur.left + cur.width / 2
    const curCy = cur.top + cur.height / 2
    const tol = 4

    type Ranked = { el: HTMLButtonElement; aligned: boolean; score: number }
    const scored: Ranked[] = []

    for (const candidate of candidates) {
      if (candidate === currentEl) continue
      const r = candidate.getBoundingClientRect()
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2

      let inDirection = false
      let gap = 0
      let aligned = false
      let perpOffset = 0

      if (dir === 'ArrowRight') {
        inDirection = r.left >= cur.right - tol
        gap = Math.max(0, r.left - cur.right)
        aligned = r.bottom > cur.top && r.top < cur.bottom
        perpOffset = Math.abs(cy - curCy)
      } else if (dir === 'ArrowLeft') {
        inDirection = r.right <= cur.left + tol
        gap = Math.max(0, cur.left - r.right)
        aligned = r.bottom > cur.top && r.top < cur.bottom
        perpOffset = Math.abs(cy - curCy)
      } else if (dir === 'ArrowDown') {
        inDirection = r.top >= cur.bottom - tol
        gap = Math.max(0, r.top - cur.bottom)
        aligned = r.right > cur.left && r.left < cur.right
        perpOffset = Math.abs(cx - curCx)
      } else {
        inDirection = r.bottom <= cur.top + tol
        gap = Math.max(0, cur.top - r.bottom)
        aligned = r.right > cur.left && r.left < cur.right
        perpOffset = Math.abs(cx - curCx)
      }

      if (!inDirection) continue
      scored.push({
        el: candidate,
        aligned,
        score: aligned ? gap + perpOffset * 0.25 : gap + perpOffset * 2.5,
      })
    }

    scored.sort((a, b) => {
      if (a.aligned !== b.aligned) return a.aligned ? -1 : 1
      return a.score - b.score
    })

    return scored[0]?.el ?? null
  }

  function handleWindowKeyDown(event: KeyboardEvent) {
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return
    const activeEl = document.activeElement
    const typing =
      activeEl instanceof HTMLElement &&
      activeEl.matches('input, textarea, select, [contenteditable="true"]')
    if (typing) {
      if (event.key === 'Escape' && activeEl === searchInputEl) {
        searchInputEl?.blur()
      }
      return
    }
    if (event.key === '/') {
      event.preventDefault()
      searchInputEl?.focus()
    } else if (event.key === '[' || event.key.toLowerCase() === 'q') {
      event.preventDefault()
      handleCategoryCycle(-1)
    } else if (event.key === ']' || event.key.toLowerCase() === 'e') {
      event.preventDefault()
      handleCategoryCycle(1)
    }
  }

  function tileMetrics(c: Challenge) {
    const isDynamic = c.scoringKind === ChallengeScoringKind.DYNAMIC
    const showsScore = c.hasFlag || isDynamic
    const displayPoints = isDynamic ? (c.yourScore ?? 0) : c.points
    const solvesLabel = `${c.solves.toLocaleString()} ${c.solves === 1 ? 'solve' : 'solves'}`
    const cfg = getCategoryConfig(c.category)
    const hue = getCategoryHueIndex(c.category)
    const solved = solvedIds.has(c.id)
    const bloodTier = bloodTierOf(c.id)
    return {
      isDynamic,
      showsScore,
      displayPoints,
      solvesLabel,
      cfg,
      hue,
      solved,
      bloodTier,
    }
  }

  const announcement = $derived.by(() => {
    if (!focusedChallenge) return 'No challenge selected'
    const m = tileMetrics(focusedChallenge)
    const status = m.bloodTier
      ? `${m.bloodTier} blood`
      : m.solved
        ? 'solved'
        : 'unsolved'
    const pts = m.showsScore ? `${m.displayPoints} points` : 'unscored'
    return `${m.cfg.name}, ${focusedChallenge.name}, ${pts}, ${status}`
  })
</script>

<svelte:window onkeydown={handleWindowKeyDown} />

<library-layout data-hue={activeHue}>
  <span class="visually-hidden" role="status" aria-live="polite">
    {announcement}
  </span>

  <HudStrip
    pointsEarned={stats.pointsEarned}
    pointsTotal={stats.pointsTotal}
    solvedCount={stats.solvedCount}
    totalCount={stats.totalCount}
    {searchQuery}
    onSearchChange={value => (searchQuery = value)}
    bind:searchInputEl
    hue={activeHue}
  >
    {#snippet controls()}
      <Tooltip label={hideSolved ? 'Show solved' : 'Hide solved'}>
        {#snippet children({ props })}
          <button
            {...mergeProps(props, { onclick: toggleHideSolved })}
            type="button"
            class="hud-toggle"
            data-active={hideSolved || undefined}
            aria-pressed={hideSolved}
            aria-label={hideSolved
              ? 'Show solved challenges'
              : 'Hide solved challenges'}
          >
            {#if hideSolved}
              <IconEyeClosed aria-hidden="true" />
            {:else}
              <IconEye aria-hidden="true" />
            {/if}
            <span>{hideSolved ? 'CLEARED HIDDEN' : 'ALL STATES'}</span>
          </button>
        {/snippet}
      </Tooltip>
    {/snippet}
  </HudStrip>

  <library-workspace>
    <!-- Category navigation stays beside the searchable challenge list. -->
    <console-rail>
      <rail-head>
        <span class="ui-chrome-label">CATEGORIES</span>
        <span class="rail-hint">[ / ]</span>
      </rail-head>
      <!-- svelte-ignore a11y_interactive_supports_focus -->
      <tab-list
        role="tablist"
        aria-label="Challenge categories"
        onkeydown={handleTabKeyDown}
      >
        <CategoryTab
          label="All Shelves"
          hue={2}
          icon={IconFlagBanner}
          solved={stats.solvedCount}
          total={stats.totalCount}
          active={selectedCategory === null}
          tabindex={selectedCategory === null ? 0 : -1}
          onclick={() => (selectedCategory = null)}
        />
        {#each filterCategories as cat (cat)}
          {@const cfg = getCategoryConfig(cat)}
          {@const hue = getCategoryHueIndex(cat)}
          {@const entries =
            baseGroups.find(g => g.category === cat)?.challenges ?? []}
          {@const solvedCount = entries.filter(c => solvedIds.has(c.id)).length}
          <CategoryTab
            label={cfg.name}
            {hue}
            icon={cfg.icon}
            solved={solvedCount}
            total={entries.length}
            active={selectedCategory === cat}
            tabindex={selectedCategory === cat ? 0 : -1}
            onclick={() =>
              (selectedCategory = selectedCategory === cat ? null : cat)}
          />
        {/each}
      </tab-list>
    </console-rail>

    <!-- Search results and category groups share the main scrolling pane. -->
    <shelf-column>
      {#if visibleOrdered.length === 0}
        <shelf-empty>
          <EmptyState
            icon={IconQuestion}
            title="No challenges found"
            subtitle={emptySubtitle}
          />
        </shelf-empty>
      {:else}
        <!-- svelte-ignore a11y_interactive_supports_focus -->
        <shelf-bay
          bind:this={shelfEl}
          role="listbox"
          aria-label="Challenges"
          onkeydown={handleShelfKeyDown}
        >
          {#each groups as group, groupIdx (group.category)}
            {@const cfg = getCategoryConfig(group.category)}
            {@const hue = getCategoryHueIndex(group.category)}
            {@const clearedInGroup = group.challenges.filter(c =>
              solvedIds.has(c.id)
            ).length}
            <shelf-group data-hue={hue}>
              <shelf-header>
                <shelf-label>
                  <shelf-marker aria-hidden="true"></shelf-marker>
                  <cfg.icon aria-hidden="true" />
                  <h2>{cfg.name}</h2>
                </shelf-label>
                <span class="ui-chrome-label" data-part="ratio">
                  {clearedInGroup}/{group.challenges.length} CLEARED
                </span>
              </shelf-header>

              <ul class="cartridge-grid">
                {#each group.challenges as challenge, itemIdx (challenge.id)}
                  {@const isFocused = focusedChallenge?.id === challenge.id}
                  <ChallengesListItem
                    {challenge}
                    category={group.category}
                    solved={solvedIds.has(challenge.id)}
                    bloodTier={bloodTierOf(challenge.id)}
                    selected={selectedId === challenge.id}
                    focused={isFocused}
                    tabindex={isFocused ? 0 : -1}
                    deferred={groupIdx > 0 || itemIdx >= 6}
                    onSelect={() => handleTileClick(challenge)}
                    onFocusTile={() => (focusedId = challenge.id)}
                  />
                {/each}
              </ul>
            </shelf-group>
          {/each}
        </shelf-bay>
      {/if}
    </shelf-column>

    <!-- Selected challenge preview -->
    <info-rail>
      <InfoPanel
        challenge={focusedChallenge}
        isSolved={focusedChallenge ? solvedIds.has(focusedChallenge.id) : false}
        bloodTier={focusedChallenge ? bloodTierOf(focusedChallenge.id) : null}
        {onOpen}
      />
    </info-rail>
  </library-workspace>
</library-layout>

<style>
  library-layout {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 1rem;
    min-block-size: 0;
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .hud-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    min-block-size: 2.75rem;
    padding-inline: 0.75rem;
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    letter-spacing: 0.08em;
    color: var(--text-2);
    background: var(--surface-gradient-2);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--bevel-button);
    cursor: pointer;
    transition:
      border-color var(--motion-fast) var(--ease-spring),
      color var(--motion-fast) var(--ease-spring),
      background var(--motion-fast) var(--ease-spring);

    :global(svg) {
      inline-size: 0.9375rem;
      block-size: 0.9375rem;
    }

    &:hover {
      color: var(--text-1);
      border-color: var(--border-strong);
    }

    &[data-active] {
      color: var(--hue-fg, var(--accent));
      background: var(--hue-fill, var(--accent-soft));
      border-color: var(--hue-edge, var(--border-strong));
    }

    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
      box-shadow: var(--focus-ring-glow);
    }
  }

  library-workspace {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-items: start;
    gap: 1rem;
    min-block-size: 0;

    @media (width >= 48rem) {
      grid-template-columns: minmax(11rem, 0.72fr) minmax(0, 1.45fr) minmax(
          15rem,
          0.95fr
        );
      gap: 0.9rem;
    }

    @media (width >= 72rem) {
      grid-template-columns: 15rem minmax(0, 1fr) 21.5rem;
      gap: 1.25rem;
    }
  }

  console-rail {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    min-inline-size: 0;

    @media (width >= 48rem) {
      position: sticky;
      inset-block-start: calc(var(--header-height) + 0.75rem);
      max-block-size: calc(100dvh - var(--header-height) - 1.5rem);
    }
  }

  rail-head {
    display: none;
    align-items: center;
    justify-content: space-between;
    padding-inline: 0.25rem;

    @media (width >= 48rem) {
      display: flex;
    }
  }

  .rail-hint {
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    color: var(--text-4);
  }

  tab-list {
    display: flex;
    gap: 0.5rem;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    padding-block-end: 0.25rem;
    scrollbar-width: none;

    @media (width >= 48rem) {
      flex-direction: column;
      overflow-x: visible;
      overflow-y: auto;
      padding-block-end: 0;
      padding-inline-end: 0.25rem;
    }
  }

  shelf-column {
    display: flex;
    flex-direction: column;
    gap: 1.125rem;
    min-inline-size: 0;
  }

  shelf-bay {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    outline: none;
  }

  shelf-group {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  shelf-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding-block-end: 0.5rem;
    border-block-end: 1px solid var(--border-subtle);
  }

  shelf-label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-inline-size: 0;
    color: var(--hue-fg);

    :global(svg) {
      flex-shrink: 0;
      inline-size: 1.125rem;
      block-size: 1.125rem;
    }

    h2 {
      margin: 0;
      overflow: hidden;
      font-family: var(--font-display);
      font-size: 1rem;
      font-weight: var(--font-weight-semibold);
      color: var(--text-1);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  shelf-marker {
    display: inline-block;
    flex-shrink: 0;
    inline-size: 0.625rem;
    block-size: 0.625rem;
    border-radius: 2px;
    background: var(--hue-fg);
    box-shadow: 0 0 10px var(--hue-glow);
  }

  .cartridge-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  info-rail {
    display: none;
    min-inline-size: 0;

    @media (width >= 48rem) {
      display: block;
      position: sticky;
      inset-block-start: calc(var(--header-height) + 0.75rem);
      z-index: 5;
    }
  }

  shelf-empty {
    display: flex;
    align-items: center;
    justify-content: center;
    min-block-size: 20rem;
    padding: var(--space-m);
    background: var(--surface-gradient-1);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-xl);
    box-shadow: var(--bevel-panel);
  }
</style>
