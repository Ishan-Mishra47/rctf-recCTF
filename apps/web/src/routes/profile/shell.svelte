<script lang="ts">
  import Spinner from '$lib/ui/spinner.svelte'
  import { createRovingFocus } from '$lib/utils/roving'
  import { untrack, type Snippet } from 'svelte'

  type Tab = { value: string; label: string }

  type Props = {
    tabs: Tab[]
    desktopColumn: string
    hideTablistOnDesktop?: boolean
    status: 'loading' | 'unavailable' | 'ready'
    header: Snippet
    panel: Snippet<[string]>
    unavailable: Snippet
  }

  let {
    tabs,
    desktopColumn,
    hideTablistOnDesktop = false,
    status,
    header,
    panel,
    unavailable,
  }: Props = $props()

  let activeTab = $state(untrack(() => tabs[0]?.value ?? ''))

  const revealAfterLoading = untrack(() => status) === 'loading'

  const rovingFocus = createRovingFocus()
</script>

{#if status === 'loading'}
  <profile-status>
    <Spinner />
  </profile-status>
{:else if status === 'unavailable'}
  <profile-status>
    {@render unavailable()}
  </profile-status>
{:else}
  <profile-page
    data-active-tab={activeTab}
    data-desktop-column={desktopColumn}
    data-hide-tablist={hideTablistOnDesktop || undefined}
    data-reveal={revealAfterLoading || undefined}
  >
    <column-surface data-main></column-surface>
    <column-surface data-aside></column-surface>

    <profile-header-slot>
      {@render header()}
    </profile-header-slot>

    <profile-tabbar
      role="tablist"
      aria-label="Profile sections"
      {@attach rovingFocus}
    >
      {#each tabs as tab (tab.value)}
        <button
          type="button"
          role="tab"
          data-roving
          id="profile-tab-{tab.value}"
          aria-controls="profile-panel-{tab.value}"
          aria-selected={activeTab === tab.value}
          data-tab={tab.value}
          data-selected={activeTab === tab.value || undefined}
          onclick={() => (activeTab = tab.value)}
        >
          {tab.label}
        </button>
      {/each}
    </profile-tabbar>

    {#each tabs as tab (tab.value)}
      <profile-panel
        role="tabpanel"
        tabindex="-1"
        id="profile-panel-{tab.value}"
        aria-labelledby="profile-tab-{tab.value}"
        data-tab={tab.value}
      >
        {@render panel(tab.value)}
      </profile-panel>
    {/each}
  </profile-page>
{/if}

<style>
  profile-status {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    padding: var(--space-l);
  }

  profile-page {
    display: grid;
    grid-template:
      'header' auto
      'tabbar' auto
      'content' 1fr
      / minmax(0, 1fr);
    row-gap: var(--space-s);
    inline-size: 100%;
    max-inline-size: 48rem;
    margin-inline: auto;
    padding-inline: 1rem;
    block-size: calc(100dvh - var(--header-height));
    max-block-size: calc(100dvh - var(--header-height));
    overflow: hidden;

    @media (width >= 48rem) {
      padding-inline: 2.25rem;
    }
  }

  column-surface {
    position: relative;
    display: block;
    background:
      radial-gradient(
        ellipse at 100% 0%,
        color-mix(in srgb, var(--arcade-cyan) 4%, transparent),
        transparent 44%
      ),
      var(--surface-gradient-1);
    border: 1px solid var(--cabinet-edge);
    border-block-end: none;
    border-radius: var(--radius-2xl) var(--radius-2xl) 0 0;
    box-shadow:
      var(--bevel-panel),
      inset 0 0 2rem color-mix(in srgb, var(--arcade-cyan) 2.5%, transparent);

    &[data-main] {
      grid-area: 1 / 1 / -1 / 2;
    }

    &[data-aside] {
      display: none;
    }
  }

  profile-header-slot {
    grid-area: header;
    display: block;
    padding-block-start: var(--space-m);
    padding-inline: var(--space-l);
  }

  profile-tabbar {
    grid-area: tabbar;
    display: flex;
    gap: 0.25rem;
    margin-inline: var(--space-s);
    padding: 0.25rem;
    background: var(--surface-inset);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    box-shadow: var(--bevel-inset);

    button {
      flex: 1;
      min-block-size: 2.25rem;
      padding-block: var(--space-2xs);
      font-family: var(--font-display);
      font-size: var(--step--1);
      font-weight: var(--font-weight-medium);
      color: var(--text-3);
      background: transparent;
      border: 1px solid transparent;
      cursor: pointer;
      border-radius: var(--radius-md);
      transition:
        color var(--motion-fast) var(--ease-spring),
        background var(--motion-fast) var(--ease-spring),
        border-color var(--motion-fast) var(--ease-spring);

      &:hover {
        color: var(--text-1);
      }

      &[data-selected] {
        color: var(--accent);
        background: var(--accent-soft);
        border-color: color-mix(
          in srgb,
          var(--arcade-lavender) 34%,
          transparent
        );
        box-shadow: inset 0 1px 0 var(--highlight);
      }
    }
  }

  profile-panel {
    grid-area: content;
    display: none;
    min-block-size: 0;

    &[data-tab='challenges'] {
      overflow: hidden;
    }

    &[data-tab='analytics'],
    &[data-tab='settings'] {
      gap: var(--space-m);
      padding-inline: var(--space-m);
      padding-block-end: var(--space-m);
      overflow-y: auto;
      overscroll-behavior: none;
    }
  }

  profile-page[data-active-tab='challenges']
    profile-panel[data-tab='challenges'],
  profile-page[data-active-tab='analytics'] profile-panel[data-tab='analytics'],
  profile-page[data-active-tab='settings'] profile-panel[data-tab='settings'] {
    display: flex;
    flex-direction: column;
  }

  @media (width >= 64rem) {
    profile-page {
      max-inline-size: 100rem;
      grid-template:
        'header  aside' auto
        'tabbar  aside' auto
        'content aside' 1fr
        / minmax(0, 1fr) minmax(0, 1fr);
      column-gap: var(--space-2xs);
    }

    column-surface[data-main] {
      grid-area: 1 / 1 / -1 / 2;
    }

    column-surface[data-aside] {
      display: block;
      grid-area: 1 / 2 / -1 / 3;
    }

    profile-page[data-desktop-column='settings']
      profile-panel[data-tab='settings'],
    profile-page[data-desktop-column='analytics']
      profile-panel[data-tab='analytics'] {
      padding-block-start: var(--space-m);
    }

    profile-page[data-hide-tablist] profile-tabbar {
      display: none;
    }

    profile-tabbar button[data-tab='settings'] {
      display: none;
    }

    profile-page[data-desktop-column='settings']
      profile-panel[data-tab='settings'],
    profile-page[data-desktop-column='analytics']
      profile-panel[data-tab='analytics'] {
      grid-area: aside;
      display: flex;
      flex-direction: column;
    }

    profile-page profile-panel[data-tab='challenges'] {
      display: flex;
      flex-direction: column;
    }

    profile-page[data-desktop-column='settings']
      profile-panel[data-tab='analytics'] {
      display: none;
    }

    profile-page[data-desktop-column='settings'][data-active-tab='analytics']
      profile-panel[data-tab='challenges'] {
      display: none;
    }

    profile-page[data-desktop-column='settings'][data-active-tab='analytics']
      profile-panel[data-tab='analytics'] {
      display: flex;
      flex-direction: column;
    }
  }
</style>
