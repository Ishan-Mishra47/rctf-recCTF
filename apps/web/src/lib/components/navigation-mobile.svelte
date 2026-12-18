<script lang="ts">
  import { Permissions } from '@rctf/types'
  import { useQueryClient } from '@tanstack/svelte-query'
  import { mergeProps } from '@zag-js/svelte'
  import { afterNavigate } from '$app/navigation'
  import { page } from '$app/state'
  import wordmarkDark from '$lib/assets/wordmark-dark.svg'
  import wordmarkLight from '$lib/assets/wordmark-light.svg'
  import {
    IconCopy,
    IconFlagBannerFold,
    IconGear,
    IconGlobeHemisphereWest,
    IconHouse,
    IconMenu2,
    IconSignIn,
    IconSignOut,
    IconTableFilled,
    IconUserGear,
    IconX,
  } from '$lib/icons'
  import { useClientConfig } from '$lib/query/config'
  import { useCurrentUser } from '$lib/query/user'
  import Dialog from '$lib/ui/dialog.svelte'
  import ThemeToggle from '$lib/components/theme-toggle.svelte'
  import Tooltip from '$lib/ui/tooltip.svelte'
  import { copyLoginUrl, logout } from '$lib/utils/auth'
  import {
    ADMIN_PANEL_PERMISSIONS,
    hasAnyPermission,
    hasPermissions,
  } from '$lib/utils/permissions'

  const queryClient = useQueryClient()
  const configQuery = useClientConfig()
  const clientConfig = $derived(configQuery.data)
  const userQuery = useCurrentUser()
  const user = $derived(userQuery.data)

  const isArchived = $derived(clientConfig?.isArchived ?? false)
  const canReadChallenges = $derived(
    hasPermissions(user, Permissions.challsRead)
  )
  const canManageUsers = $derived(hasPermissions(user, Permissions.usersWrite))
  const canManageSettings = $derived(
    hasPermissions(user, Permissions.settingsWrite)
  )
  const isAdmin = $derived(hasAnyPermission(user, ADMIN_PANEL_PERMISSIONS))

  const lightLogo = $derived(clientConfig?.logoLightUrl || wordmarkLight)
  const darkLogo = $derived(clientConfig?.logoDarkUrl || wordmarkDark)

  let open = $state(false)

  afterNavigate(() => {
    open = false
  })

  const navItems = $derived(
    [
      {
        href: '/',
        activePath: '/',
        label: 'Home',
        icon: IconHouse,
        show: true,
      },
      {
        href: '/challenges',
        activePath: '/challenges',
        label: 'Challenges',
        icon: IconFlagBannerFold,
        show: true,
      },
      {
        href: '/scores',
        activePath: '/scores',
        label: 'Scoreboard',
        icon: IconGlobeHemisphereWest,
        show: true,
      },
      {
        href: '/profile',
        activePath: '/profile',
        label: 'Manage team',
        icon: IconUserGear,
        show: !!user && !isArchived,
      },
      {
        href: '/admin/challenges',
        activePath: '/admin/challenges',
        label: 'Manage challenges',
        icon: IconFlagBannerFold,
        show: isAdmin && canReadChallenges,
      },
      {
        href: '/admin/teams',
        activePath: '/admin/teams',
        label: 'Manage teams',
        icon: IconUserGear,
        show: isAdmin && canManageUsers,
      },
      {
        href: '/admin/submissions',
        activePath: '/admin/submissions',
        label: 'Submissions',
        icon: IconTableFilled,
        show: isAdmin && canReadChallenges && canManageUsers,
      },
      {
        href: '/admin/settings',
        activePath: '/admin/settings',
        label: 'Settings',
        icon: IconGear,
        show: isAdmin && (canManageSettings || canManageUsers),
      },
    ].filter(item => item.show)
  )

  const isActive = (activePath: string) =>
    activePath === '/'
      ? page.url.pathname === '/'
      : page.url.pathname.startsWith(activePath)
</script>

<mobile-nav>
  <ThemeToggle />
  <Dialog bind:open title="Navigation" titleHidden presentation="sheet">
    {#snippet trigger({ props })}
      <button {...props} aria-label="Open navigation">
        <IconMenu2 />
      </button>
    {/snippet}
    {#snippet children({ closeProps })}
      <sheet-header>
        <a href="/" aria-label="Home">
          <logo-light data-theme-visible="light"
            ><img src={lightLogo} alt={clientConfig?.ctfName} /></logo-light
          >
          <logo-dark data-theme-visible="dark"
            ><img src={darkLogo} alt={clientConfig?.ctfName} /></logo-dark
          >
        </a>
        <button {...closeProps} aria-label="Close navigation">
          <IconX />
        </button>
      </sheet-header>
      <nav aria-label="Main">
        {#each navItems as item (item.href)}
          {@const Icon = item.icon}
          <a
            href={item.href}
            data-active={isActive(item.activePath) ? '' : undefined}
          >
            <Icon />
            {item.label}
          </a>
        {/each}
      </nav>
      <sheet-footer>
        {#if user && !isArchived}
          {@const currentUser = user}
          <footer-actions>
            <Tooltip label="Copy login URL">
              {#snippet children({ props })}
                <button
                  {...mergeProps(props, {
                    onclick: () => {
                      if (currentUser.teamToken)
                        copyLoginUrl(currentUser.teamToken)
                    },
                  })}
                  aria-label="Copy login URL"
                >
                  <IconCopy />
                </button>
              {/snippet}
            </Tooltip>
            <Tooltip label="Log out">
              {#snippet children({ props })}
                <button
                  {...mergeProps(props, { onclick: () => logout(queryClient) })}
                  aria-label="Log out"
                >
                  <IconSignOut />
                </button>
              {/snippet}
            </Tooltip>
          </footer-actions>
        {:else if !isArchived}
          <a href="/login" aria-label="Login">
            <IconSignIn />
          </a>
        {/if}
      </sheet-footer>
    {/snippet}
  </Dialog>
</mobile-nav>

<style>
  mobile-nav {
    display: flex;
    align-items: center;
    gap: var(--space-2xs);

    @media (width >= 48rem) {
      display: none;
    }
  }

  button,
  sheet-footer a {
    display: flex;
    align-items: center;
    justify-content: center;
    min-inline-size: 2.75rem;
    min-block-size: 2.75rem;
    padding: 0.625rem 0.875rem;
    font-size: 1.375rem;
    color: var(--text-2);
    background: var(--surface-gradient-2);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--bevel-button);
    cursor: pointer;

    &:hover {
      color: var(--text-1);
      border-color: var(--border-strong);
    }

    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
  }

  sheet-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2xs);
    padding-block-end: var(--space-xs);
    border-block-end: 1px solid var(--border-subtle);

    > a img {
      display: block;
      block-size: 1.875rem;
    }
  }

  nav {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--space-3xs);

    a {
      display: flex;
      align-items: center;
      gap: var(--space-2xs);
      min-block-size: 2.75rem;
      padding: var(--space-2xs) var(--space-xs);
      font-family: var(--font-display);
      color: var(--text-2);
      text-decoration: none;
      border: 1px solid transparent;
      border-radius: var(--radius-md);

      &:hover {
        color: var(--text-1);
        background: var(--surface-2);
      }

      &[data-active] {
        color: var(--accent);
        background: var(--accent-soft);
        border-color: color-mix(
          in srgb,
          var(--arcade-lavender) 28%,
          transparent
        );
        box-shadow: inset 0 1px 0 var(--highlight);
      }

      :global(svg) {
        flex-shrink: 0;
        font-size: 1.25rem;
      }
    }
  }

  sheet-footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: var(--space-2xs);
    padding-block-start: var(--space-xs);
    border-block-start: 1px solid var(--border-subtle);
  }

  footer-actions {
    display: flex;
    align-items: center;
    gap: var(--space-2xs);
  }
</style>
