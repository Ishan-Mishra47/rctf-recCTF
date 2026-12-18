<script lang="ts">
  import { ChallengeScoringKind, type Challenge } from '@rctf/types'
  import CartridgeTile from '$lib/ui/cartridge-tile.svelte'
  import { getCategoryConfig } from '$lib/utils/categories'
  import { getCategoryHueIndex } from '$lib/utils/category-hue'

  type BloodTier = 'gold' | 'silver' | 'bronze'

  interface Props {
    challenge: Challenge
    category: string
    solved: boolean
    bloodTier: BloodTier | null
    selected: boolean
    focused?: boolean
    featured?: boolean
    tabindex?: number
    deferred?: boolean
    onSelect: () => void
    onFocusTile?: () => void
  }

  let {
    challenge,
    category,
    solved,
    bloodTier,
    selected,
    focused = false,
    featured = false,
    tabindex = 0,
    deferred = false,
    onSelect,
    onFocusTile,
  }: Props = $props()

  const cfg = $derived(getCategoryConfig(category))
  const hue = $derived(getCategoryHueIndex(category))
  const isDynamic = $derived(
    challenge.scoringKind === ChallengeScoringKind.DYNAMIC
  )
  const showsScore = $derived(challenge.hasFlag || isDynamic)
  const displayPoints = $derived(
    isDynamic ? (challenge.yourScore ?? 0) : challenge.points
  )
  const solvesLabel = $derived(
    `${challenge.solves.toLocaleString()} ${challenge.solves === 1 ? 'solve' : 'solves'}`
  )
  const ariaLabel = $derived.by(() => {
    const scorePart = showsScore
      ? `${displayPoints.toLocaleString()} points`
      : 'unscored'
    const statePart = bloodTier
      ? `${bloodTier} blood`
      : solved
        ? 'solved'
        : 'unsolved'
    return `${cfg.name}, ${challenge.name}, ${scorePart}, ${statePart}`
  })
</script>

<li id="chall-{challenge.id}" data-deferred={deferred ? '' : undefined}>
  <CartridgeTile
    name={challenge.name}
    categoryLabel={cfg.name}
    categoryIcon={cfg.icon}
    {hue}
    author={challenge.author}
    {showsScore}
    {isDynamic}
    {displayPoints}
    pointDelta={challenge.yourPointDelta ?? 0}
    {solvesLabel}
    {solved}
    {bloodTier}
    {focused}
    {selected}
    {featured}
    {tabindex}
    {ariaLabel}
    onclick={onSelect}
    onfocus={onFocusTile}
  />
</li>

<style>
  li {
    display: block;
    min-inline-size: 0;

    &[data-deferred] {
      content-visibility: auto;
      contain-intrinsic-size: auto 13.75rem;
    }
  }
</style>
