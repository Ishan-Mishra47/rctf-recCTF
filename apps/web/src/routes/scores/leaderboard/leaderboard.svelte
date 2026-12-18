<script lang="ts">
  import { captureElement } from '$lib/attachments/capture-element'
  import { createScrollGeometry } from '$lib/components/scroll-geometry.svelte'
  import type { LeaderboardEntry } from '$lib/query/leaderboard'
  import ConsolePagination from '$lib/ui/console-pagination.svelte'
  import Divider from '$lib/ui/divider.svelte'
  import Panel from '$lib/ui/panel.svelte'
  import Pedestal from '$lib/ui/pedestal.svelte'
  import PlayerCard from '$lib/ui/player-card.svelte'
  import Skeleton from '$lib/ui/skeleton.svelte'
  import { getCategoryConfig } from '$lib/utils/categories'
  import { getCategoryHueIndex, getNameHueIndex } from '$lib/utils/category-hue'
  import { countryCodeToFlagFilename } from '$lib/utils/flags'
  import { useHorizonTint } from '$lib/utils/horizon-tint.svelte'
  import { formatLocalTime } from '$lib/utils/time'
  import { createVirtualizer } from '$lib/virtual/virtualizer.svelte'
  import { createSlotRows } from '$lib/virtual/slot-rows.svelte'
  import ScoresGraph from '../graph/graph.svelte'
  import type { ScoresData } from '../model/data.svelte'
  import {
    getCategoryCellsInnerWidth,
    getChallengeCellsInnerWidth,
    getGraphVisibility,
    getRankTier,
    getRankVariant,
    getVisibleSolveCount,
  } from '../model/transforms'
  import type { ScoresUrlState } from '../model/url-state.svelte'
  import { BLOOD_PATHS } from './cell-icons'
  import {
    PAGE_SIZE,
    SCORE_DIAGONAL_OVERFLOW_PX,
    SCORE_HEADER_HEIGHT_PX,
    SCORE_ROW_GAP_PX,
    SCORE_ROW_HEIGHT_FULL_PX,
    SCORE_TELEPORT_REFRESH_MS,
    SCORE_VIRTUAL_OVERSCAN,
  } from './constants'
  import { createHoverController } from './hover-controller.svelte'
  import ScoresHeader from './leaderboard-header.svelte'
  import ScoresScrollbars from './scrollbars.svelte'
  import ScoresSolveCells from './solve-cells.svelte'
  import ScoresTeamRow from './team-row.svelte'

  interface Props {
    data: ScoresData
    urlState: ScoresUrlState
    divisions: Record<string, string>
    startTime: number
  }

  let { data, urlState, divisions, startTime }: Props = $props()

  const showDivision = $derived(Object.keys(divisions).length > 1)

  let currentPage = $state(1)
  let showSolveMatrix = $state(false)
  let hoveredTeamId = $state<string | null>(null)
  let pendingPage = $state<number | null>(null)

  // Reset to page 1 when filters/search/division change (pure UI pagination state)
  $effect(() => {
    void urlState.division
    void urlState.search
    void urlState.focusedChallengeId
    currentPage = 1
    pendingPage = null
  })

  const totalItems = $derived(Math.max(data.total, data.entries.length))
  const totalPages = $derived(Math.max(1, Math.ceil(totalItems / PAGE_SIZE)))
  const safePage = $derived(Math.min(currentPage, totalPages))

  const pageStartIdx = $derived((safePage - 1) * PAGE_SIZE)
  const pageEntries = $derived(
    data.entries.slice(pageStartIdx, pageStartIdx + PAGE_SIZE)
  )

  // Advance pending page once the next 100-item chunk arrives
  $effect(() => {
    if (pendingPage === null) return
    const targetStart = (pendingPage - 1) * PAGE_SIZE
    if (data.entries.length > targetStart || !data.hasNextPage) {
      currentPage = Math.min(pendingPage, totalPages)
      pendingPage = null
    }
  })

  async function handlePageChange(nextPage: number) {
    if (nextPage < 1 || nextPage > totalPages) return
    const neededStart = (nextPage - 1) * PAGE_SIZE
    if (neededStart >= data.entries.length && data.hasNextPage) {
      pendingPage = nextPage
      if (!data.isFetchingNextPage) {
        await data.fetchNextPage()
      }
      return
    }
    currentPage = nextPage
  }

  const canGoNext = $derived(
    safePage < totalPages &&
      (pageStartIdx + PAGE_SIZE < data.entries.length || data.hasNextPage)
  )

  // Horizon hue reflects focused challenge or the page's top contender
  const hallHue = $derived.by(() => {
    if (urlState.focusedChallengeId) {
      const challenge = data.challengesData[urlState.focusedChallengeId]
      if (challenge) return getCategoryHueIndex(challenge.category)
    }
    const leader = data.entries[0]
    if (leader) return getNameHueIndex(leader.name)
    return 2
  })

  useHorizonTint(() => hallHue)

  // Purely derive top-3 podium only when rank 1..3 are actually present on the current page
  const podiumEntries = $derived.by(() => {
    if (safePage !== 1 || urlState.search) return []
    const top: Array<{ place: 1 | 2 | 3; entry: LeaderboardEntry }> = []
    for (let i = 0; i < pageEntries.length && i < 3; i++) {
      const entry = pageEntries[i]!
      const rank = entry.globalPlace ?? pageStartIdx + i + 1
      if (rank === 1 || rank === 2 || rank === 3) {
        top.push({ place: rank, entry })
      }
    }
    return top
  })

  const podiumIds = $derived(new Set(podiumEntries.map(p => p.entry.id)))
  const rosterEntries = $derived(
    podiumEntries.length > 0
      ? pageEntries.filter(entry => !podiumIds.has(entry.id))
      : pageEntries
  )

  // Order podium visually on desktop as [2nd, 1st, 3rd]
  const visualPodium = $derived.by(() => {
    const first = podiumEntries.find(p => p.place === 1)
    const second = podiumEntries.find(p => p.place === 2)
    const third = podiumEntries.find(p => p.place === 3)
    return [second, first, third].filter(
      (item): item is { place: 1 | 2 | 3; entry: LeaderboardEntry } => !!item
    )
  })

  const leaderScore = $derived(Math.max(1, data.entries[0]?.score ?? 0))

  function lastSolveTextOf(entry: LeaderboardEntry): string | null {
    let latest = 0
    for (const solve of entry.solves) {
      if (solve.solveTime > latest) latest = solve.solveTime
    }
    return latest > 0 ? formatLocalTime(latest) : null
  }

  function flagOf(entry: LeaderboardEntry): string | null {
    return entry.countryCode
      ? countryCodeToFlagFilename(entry.countryCode)
      : null
  }

  function divisionNameOf(entry: LeaderboardEntry): string | undefined {
    return showDivision && entry.division
      ? divisions[entry.division]
      : undefined
  }

  // Self sticky bar when current user is outside current page slice (purely from already-loaded data)
  const selfOnCurrentPage = $derived(
    data.currentUserId
      ? pageEntries.some(e => e.id === data.currentUserId)
      : false
  )

  const selfEntryInfo = $derived.by(
    (): { entry: LeaderboardEntry; rank: number } | null => {
      const user = data.currentUser
      if (!user || urlState.search || selfOnCurrentPage) return null
      const loadedIdx = data.entries.findIndex(e => e.id === user.id)
      if (loadedIdx !== -1) {
        const entry = data.entries[loadedIdx]!
        return { entry, rank: entry.globalPlace ?? loadedIdx + 1 }
      }
      if (user.globalPlace === null) return null
      return {
        entry: {
          id: user.id,
          name: user.name,
          score: user.score,
          avatarUrl: user.avatarUrl,
          countryCode: user.countryCode,
          statusText: user.statusText,
          solves: user.solves.map(solve => ({
            id: solve.id,
            solveTime: solve.createdAt,
          })),
          dynamicScores: user.dynamicScores,
          division: user.division,
          divisionPlace: user.divisionPlace ?? 0,
          globalPlace: user.globalPlace,
        },
        rank: user.globalPlace,
      }
    }
  )

  const graphVisibility = $derived(
    getGraphVisibility({
      entries: data.entries,
      isLoading: data.isLoading,
      minRank: pageStartIdx,
      maxRank: Math.max(pageStartIdx, pageStartIdx + pageEntries.length - 1),
      showTop3Context: data.showTop3Context,
      showSelfContext: data.showSelfContext,
      currentUserId: data.currentUserId,
      teamRanks: data.teamRanks,
    })
  )

  const legendSeries = $derived.by(() =>
    data.graphData
      .filter(s => graphVisibility.visibleTeamIds.has(s.id))
      .slice(0, 10)
      .map(series => {
        const rank = data.teamRanks.get(series.id) ?? 0
        const isSelf = series.id === data.currentUserId
        return {
          id: series.id,
          name: series.name,
          rank,
          isSelf,
          role: getRankTier(isSelf, rank, series.id),
        }
      })
  )

  // Optional classic solve-matrix drawer preserves ScoresHeader + ScoresSolveCells
  function focusChallenge(id: string) {
    const wasFocused = urlState.focusedChallengeId === id
    urlState.setFocusedChallenge(wasFocused ? null : id)
  }

  let scrollRoot = $state<HTMLElement | null>(null)
  const geometry = createScrollGeometry(() => scrollRoot)
  const captureScroll = captureElement<HTMLElement>(node => (scrollRoot = node))
  const hover = createHoverController({
    scrollRoot: () => scrollRoot,
    entries: () => pageEntries,
    startTime: () => startTime,
  })
  const headerOffset = SCORE_HEADER_HEIGHT_PX
  const virtual = createVirtualizer(() => ({
    count: pageEntries.length,
    rowHeight: SCORE_ROW_HEIGHT_FULL_PX,
    overscan: SCORE_VIRTUAL_OVERSCAN,
    scrollMargin: headerOffset,
  }))
  const slotRows = createSlotRows({
    items: () => virtual.virtualItems,
    isScrolling: () => virtual.isScrolling,
    count: () => pageEntries.length,
    refreshMs: SCORE_TELEPORT_REFRESH_MS,
  })
  const contentWidth = $derived(
    (urlState.viewMode === 'categories'
      ? getCategoryCellsInnerWidth(data.categoryGroups.length)
      : getChallengeCellsInnerWidth(data.challenges)) +
      SCORE_ROW_GAP_PX +
      SCORE_DIAGONAL_OVERFLOW_PX
  )

  const activeHoveredTeamId = $derived(hover.hoveredTeamId ?? hoveredTeamId)
</script>

<high-score-hall data-hue={hallHue}>
  <!-- Score history stays alongside the current rankings. -->
  <Panel elevation={1} registration padding="md">
    <timeline-head>
      <timeline-title>
        <span class="ui-chrome-label">SCORE HISTORY</span>
        <span data-part="sub">
          Rank window #{pageStartIdx + 1}&ndash;#{Math.max(
            pageStartIdx + 1,
            pageStartIdx + pageEntries.length
          )}
        </span>
      </timeline-title>

      {#if legendSeries.length > 0}
        <legend-strip aria-label="Plotted team series">
          {#each legendSeries as item (item.id)}
            <button
              type="button"
              class="legend-chip"
              data-series-role={item.role}
              data-active={activeHoveredTeamId === item.id ? '' : undefined}
              onpointerenter={() => (hoveredTeamId = item.id)}
              onpointerleave={() => (hoveredTeamId = null)}
              onfocus={() => (hoveredTeamId = item.id)}
              onblur={() => (hoveredTeamId = null)}
            >
              <legend-swatch aria-hidden="true"></legend-swatch>
              <span>{item.name}</span>
            </button>
          {/each}
        </legend-strip>
      {/if}
    </timeline-head>

    <timeline-canvas>
      <ScoresGraph
        graphData={data.graphData}
        visibleTeamIds={graphVisibility.visibleTeamIds}
        contextTeamIds={graphVisibility.contextTeamIds}
        teamRanks={data.teamRanks}
        selfId={data.currentUserId}
        {startTime}
        hoveredTeamId={activeHoveredTeamId}
        solveHighlight={hover.solveHighlight}
        showTop3Context={data.showTop3Context}
        showSelfContext={data.showSelfContext}
        onToggleTop3={() => urlState.setShowTop3Context(!data.showTop3Context)}
        onToggleSelf={() => urlState.setShowSelfContext(!data.showSelfContext)}
      />
    </timeline-canvas>
  </Panel>

  <!-- Highlight the top teams when they appear in the loaded slice. -->
  {#if podiumEntries.length > 0}
    <podium-section aria-label="Top ranked podium">
      <section-head>
        <span class="ui-chrome-label">TOP TEAMS</span>
      </section-head>

      <podium-stage>
        {#each visualPodium as item (item.entry.id)}
          {@const count = getVisibleSolveCount(
            item.entry.solves,
            data.challengesData
          )}
          <div class="pedestal-slot" data-place={item.place}>
            <Pedestal
              place={item.place}
              teamId={item.entry.id}
              name={item.entry.name}
              score={item.entry.score}
              solvesCount={count}
              avatarUrl={item.entry.avatarUrl}
              countryCode={item.entry.countryCode}
              flagFilename={flagOf(item.entry)}
              divisionName={divisionNameOf(item.entry)}
              divisionPlace={item.entry.divisionPlace}
              lastSolveText={lastSolveTextOf(item.entry)}
              isSelf={item.entry.id === data.currentUserId}
              onHover={on => (hoveredTeamId = on ? item.entry.id : null)}
            />
          </div>
        {/each}
      </podium-stage>
    </podium-section>
  {/if}

  <!-- Rankings and the optional solve matrix retain their existing controls. -->
  <roster-section>
    <roster-head>
      <roster-title>
        <span class="ui-chrome-label">RANKINGS</span>
        {#if rosterEntries.length > 0}
          <span class="roster-count">
            {rosterEntries.length} shown on page {safePage}
          </span>
        {/if}
      </roster-title>

      {#if data.challenges.length > 0}
        <button
          type="button"
          class="matrix-toggle"
          data-active={showSolveMatrix ? '' : undefined}
          aria-pressed={showSolveMatrix}
          onclick={() => (showSolveMatrix = !showSolveMatrix)}
        >
          {showSolveMatrix ? 'HIDE SOLVE MATRIX' : 'INSPECT SOLVE MATRIX'}
        </button>
      {/if}
    </roster-head>

    <Divider ticks />

    {#if showSolveMatrix && data.challenges.length > 0}
      <matrix-panel style:--score-content-width={`${contentWidth}px`}>
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <scores-scroll
          {@attach virtual.scrollContainer}
          {@attach captureScroll}
          tabindex="-1"
          onpointermove={hover.handlePointerMove}
          onpointerleave={hover.handlePointerLeave}
        >
          <scores-table>
            <header-row>
              <header-corner>
                <span class="ui-chrome-label">MATRIX // PAGE {safePage}</span>
              </header-corner>
              <header-content>
                <ScoresHeader
                  viewMode={urlState.viewMode}
                  sortMode={urlState.sortMode}
                  categoryGroups={data.categoryGroups}
                  challenges={data.challenges}
                  focusedChallengeId={urlState.focusedChallengeId}
                  onFocus={focusChallenge}
                  hoveredColumnId={hover.hoveredColumnId}
                />
              </header-content>
            </header-row>

            <virtual-list style:block-size={`${virtual.totalSize}px`}>
              {#each slotRows.rows as { slot, item } (slot)}
                {@const entry = pageEntries[item.index]}
                {#if entry}
                  {@const isSelf = data.currentUserId === entry.id}
                  {@const variant = getRankVariant(
                    entry.globalPlace ?? pageStartIdx + item.index + 1,
                    isSelf
                  )}
                  <virtual-row
                    data-team-id={entry.id}
                    style:translate={`0 ${item.start - headerOffset}px`}
                  >
                    <row-team
                      data-rank={variant}
                      data-ranked={variant !== 'nth' || undefined}
                      data-current={isSelf || undefined}
                      data-hovered={hover.hoveredRowId === entry.id ||
                        undefined}
                    >
                      <ScoresTeamRow
                        {data}
                        {entry}
                        index={pageStartIdx + item.index}
                        {divisions}
                        {showDivision}
                      />
                    </row-team>
                    <row-content
                      data-current={isSelf || undefined}
                      data-hovered={hover.hoveredRowId === entry.id ||
                        undefined}
                    >
                      <ScoresSolveCells
                        {data}
                        {entry}
                        viewMode={urlState.viewMode}
                        sortMode={urlState.sortMode}
                        focusedChallengeId={urlState.focusedChallengeId}
                        hoveredColumnId={hover.hoveredColumnId}
                      />
                    </row-content>
                  </virtual-row>
                {/if}
              {/each}
            </virtual-list>
          </scores-table>
        </scores-scroll>

        <ScoresScrollbars root={scrollRoot} {geometry} />

        {#if hover.tooltip}
          <cell-tooltip
            aria-hidden="true"
            data-place={hover.tooltipPlace}
            style:left={`${hover.tooltipX}px`}
            style:top={`${hover.tooltipY}px`}
          >
            <strong data-capitalize={hover.tooltip.capitalize || undefined}>
              {hover.tooltip.title}
            </strong>
            {#each hover.tooltip.lines as line, index (index)}
              {#if line.icon?.kind === 'category'}
                {@const category = getCategoryConfig(line.icon.category)}
                <span
                  data-trend={line.trend}
                  data-category-color={category.color}
                >
                  <category.icon data-icon="category" aria-hidden="true" />
                  <span data-category-name>{line.iconLabel}</span>
                  &middot;
                  {line.text}
                </span>
              {:else}
                <span data-trend={line.trend}>
                  {line.text}
                  {#if line.icon}
                    {#if line.icon.kind === 'blood'}
                      <svg
                        viewBox="0 0 24 24"
                        data-icon="blood"
                        data-medal={line.icon.medal}
                      >
                        <path
                          fill="currentColor"
                          d={BLOOD_PATHS[line.icon.medal - 1]}
                        />
                      </svg>
                    {:else}
                      <svg viewBox="0 0 24 24" data-icon="solved">
                        <circle cx="12" cy="12" r="10.5" />
                      </svg>
                    {/if}
                    {line.iconLabel}
                  {/if}
                </span>
              {/if}
            {/each}
          </cell-tooltip>
        {/if}
      </matrix-panel>
    {:else if data.isFetchingNextPage && pageEntries.length === 0}
      <roster-skeletons>
        {#each Array.from({ length: 6 }, (_, i) => i) as idx (idx)}
          <Skeleton height="4.25rem" radius="var(--radius-lg)" />
        {/each}
      </roster-skeletons>
    {:else}
      <roster-list role="list" aria-label="Leaderboard roster">
        {#each rosterEntries as entry, idx (entry.id)}
          {@const absoluteIdx =
            pageStartIdx +
            idx +
            (podiumEntries.length > 0 ? podiumEntries.length : 0)}
          {@const rank = entry.globalPlace ?? absoluteIdx + 1}
          {@const isSelf = data.currentUserId === entry.id}
          <div role="listitem">
            <PlayerCard
              teamId={entry.id}
              name={entry.name}
              {rank}
              score={entry.score}
              {leaderScore}
              solvesCount={getVisibleSolveCount(
                entry.solves,
                data.challengesData
              )}
              lastSolveText={lastSolveTextOf(entry)}
              avatarUrl={entry.avatarUrl}
              countryCode={entry.countryCode}
              flagFilename={flagOf(entry)}
              statusText={entry.statusText}
              divisionName={divisionNameOf(entry)}
              divisionPlace={entry.divisionPlace}
              delta={data.rankDeltaByTeam.get(entry.id)}
              sparkline={data.sparklineDataByTeam.get(entry.id) ?? []}
              seriesColor={data.teamColorMap.get(entry.id)}
              {isSelf}
              altRow={idx % 2 === 1}
              onHover={on => (hoveredTeamId = on ? entry.id : null)}
            />
          </div>
        {/each}
      </roster-list>
    {/if}

    {#if selfEntryInfo}
      <sticky-self-dock aria-label="Your team ranking">
        <self-dock-head>
          <span class="ui-chrome-label">YOUR POSITION</span>
        </self-dock-head>
        <PlayerCard
          teamId={selfEntryInfo.entry.id}
          name={selfEntryInfo.entry.name}
          rank={selfEntryInfo.rank}
          score={selfEntryInfo.entry.score}
          {leaderScore}
          solvesCount={getVisibleSolveCount(
            selfEntryInfo.entry.solves,
            data.challengesData
          )}
          lastSolveText={lastSolveTextOf(selfEntryInfo.entry)}
          avatarUrl={selfEntryInfo.entry.avatarUrl}
          countryCode={selfEntryInfo.entry.countryCode}
          flagFilename={flagOf(selfEntryInfo.entry)}
          statusText={selfEntryInfo.entry.statusText}
          divisionName={divisionNameOf(selfEntryInfo.entry)}
          divisionPlace={selfEntryInfo.entry.divisionPlace}
          delta={data.rankDeltaByTeam.get(selfEntryInfo.entry.id)}
          sparkline={data.sparklineDataByTeam.get(selfEntryInfo.entry.id) ?? []}
          seriesColor={data.teamColorMap.get(selfEntryInfo.entry.id)}
          isSelf
          pinned
          onHover={on => (hoveredTeamId = on ? selfEntryInfo.entry.id : null)}
        />
      </sticky-self-dock>
    {/if}
  </roster-section>

  <!-- 4. CONSOLE PAGINATION -->
  {#if totalPages > 1}
    <ConsolePagination
      page={safePage}
      {totalPages}
      startRank={pageStartIdx + 1}
      endRank={Math.max(pageStartIdx + 1, pageStartIdx + pageEntries.length)}
      {totalItems}
      {canGoNext}
      loadingNext={data.isFetchingNextPage}
      onPageChange={handlePageChange}
    />
  {/if}
</high-score-hall>

<style>
  high-score-hall {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      'dais'
      'roster'
      'chronicle'
      'pages';
    align-items: start;
    gap: clamp(1rem, 2vw, 1.5rem);
    min-block-size: 0;

    @media (width >= 72rem) {
      grid-template-columns: minmax(0, 1.5fr) minmax(21rem, 0.8fr);
      grid-template-areas:
        'dais dais'
        'roster chronicle'
        'pages pages';
    }
  }

  high-score-hall:not(:has(podium-section)) {
    grid-template-areas:
      'roster'
      'chronicle'
      'pages';
    @media (width >= 72rem) {
      grid-template-areas:
        'roster chronicle'
        'pages pages';
    }
  }

  high-score-hall > :global(ui-panel) {
    grid-area: chronicle;
    min-inline-size: 0;
  }
  high-score-hall > podium-section {
    grid-area: dais;
  }
  high-score-hall > roster-section {
    grid-area: roster;
    min-inline-size: 0;
  }
  high-score-hall > :global(.console-pagination) {
    grid-area: pages;
  }

  timeline-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
  }

  timeline-title {
    display: flex;
    align-items: baseline;
    gap: 0.625rem;

    [data-part='sub'] {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      font-variant-numeric: tabular-nums;
      color: var(--text-3);
    }
  }

  legend-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
  }

  .legend-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.3125rem;
    padding: 0.1875rem 0.5rem;
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    background: var(--surface-inset);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-full);
    box-shadow: var(--bevel-inset);
    cursor: pointer;
    max-inline-size: 11rem;
    transition:
      border-color var(--motion-fast) var(--ease-spring),
      background var(--motion-fast) var(--ease-spring);

    span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--text-2);
    }

    &:hover,
    &[data-active] {
      border-color: currentColor;
      background: var(--surface-2);
    }

    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
  }

  legend-swatch {
    flex-shrink: 0;
    inline-size: 0.5rem;
    block-size: 0.5rem;
    border-radius: 9999px;
    background: currentColor;
    box-shadow: 0 0 6px currentColor;
  }

  timeline-canvas {
    display: block;
    block-size: 15rem;

    @media (width >= 48rem) {
      block-size: 18rem;
    }
  }

  podium-section,
  roster-section {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  section-head,
  roster-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
  }

  roster-title {
    display: flex;
    align-items: baseline;
    gap: 0.625rem;
  }

  .roster-count {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-3);
  }

  .matrix-toggle {
    display: inline-flex;
    align-items: center;
    min-block-size: 2.375rem;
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

    &:hover {
      color: var(--text-1);
      border-color: var(--border-strong);
    }

    &[data-active] {
      color: var(--accent);
      background: var(--accent-soft);
      border-color: color-mix(in srgb, var(--arcade-lavender) 45%, transparent);
    }

    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
      box-shadow: var(--focus-ring-glow);
    }
  }

  podium-stage {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.875rem;

    @media (width >= 48rem) {
      grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.08fr) minmax(
          0,
          0.94fr
        );
      align-items: end;
    }
  }

  .pedestal-slot {
    min-inline-size: 0;

    @media (width < 48rem) {
      &[data-place='1'] {
        order: 1;
      }
      &[data-place='2'] {
        order: 2;
      }
      &[data-place='3'] {
        order: 3;
      }
    }
  }

  roster-list,
  roster-skeletons {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  sticky-self-dock {
    position: sticky;
    inset-block-end: 0.75rem;
    z-index: 6;
    display: flex;
    flex-direction: column;
    gap: 0.3125rem;
    padding: 0.5rem;
    background: var(--surface-1);
    backdrop-filter: blur(8px);
    border: 1px solid color-mix(in oklab, var(--success) 38%, transparent);
    border-radius: var(--radius-xl);
    box-shadow: var(--shadow-hi);
  }

  self-dock-head {
    padding-inline: 0.375rem;
  }

  /* Preserved optional Solve Matrix styling */
  matrix-panel {
    position: relative;
    display: block;
    block-size: min(34rem, 70dvh);
    overflow: hidden;
    background: var(--surface-1);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-xl);
    box-shadow: var(--bevel-panel);
    --score-row-gap: 4px;
    --score-row-height-full: 68px;
    --score-row-height: calc(
      var(--score-row-height-full) - var(--score-row-gap)
    );
    --score-header-height: 188px;
    --score-name-row-height: 128px;
    --score-diagonal-overflow: 96px;
    --score-team-column-width: 100%;

    @media (width >= 48rem) {
      --score-team-column-width: min(50cqw, 26rem);
    }
  }

  scores-scroll {
    display: block;
    block-size: 100%;
    overflow: auto;
    overscroll-behavior: none;
    outline: none;
    container-type: inline-size;
  }

  scores-table {
    display: block;
    inline-size: max(100%, var(--score-team-column-width));

    @media (width >= 48rem) {
      inline-size: calc(
        var(--score-team-column-width) + var(--score-content-width)
      );
    }
  }

  header-row {
    display: none;

    @media (width >= 48rem) {
      position: sticky;
      inset-block-start: 0;
      z-index: 20;
      display: flex;
      block-size: var(--score-header-height);
      background: var(--surface-1);
      border-block-end: 1px solid var(--border-subtle);
    }
  }

  header-corner {
    position: sticky;
    inset-inline-start: 0;
    z-index: 2;
    display: flex;
    flex-shrink: 0;
    align-items: flex-end;
    inline-size: var(--score-team-column-width);
    padding: 0.75rem 1rem;
    background: var(--surface-1);
    border-inline-end: 1px solid var(--border-subtle);
  }

  header-content {
    display: flex;
    flex: 1;
    min-inline-size: 0;
  }

  virtual-list {
    position: relative;
    display: block;
  }

  virtual-row {
    position: absolute;
    inset-block-start: 0;
    inset-inline: 0;
    display: flex;
    block-size: var(--score-row-height-full);
    padding-block-end: var(--score-row-gap);
  }

  row-team {
    display: flex;
    align-items: center;
    gap: var(--space-2xs);
    flex-shrink: 0;
    inline-size: var(--score-team-column-width);
    block-size: var(--score-row-height);
    padding-inline: 1rem;
    background: var(--surface-1);
    border-radius: var(--radius-lg);

    @media (width >= 48rem) {
      position: sticky;
      inset-inline-start: 0;
      z-index: 1;
    }
  }

  row-content {
    display: none;

    @media (width >= 48rem) {
      display: flex;
      align-items: center;
      flex: 1;
      block-size: var(--score-row-height);
    }
  }

  cell-tooltip {
    position: fixed;
    z-index: var(--layer-tooltip);
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    padding: 0.375rem 0.625rem;
    font-size: 0.75rem;
    pointer-events: none;
    background: var(--surface-3);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-md);
    box-shadow: var(--bevel-panel), var(--shadow-md);
    transform: translate(-50%, calc(-100% - 8px));
  }
</style>
