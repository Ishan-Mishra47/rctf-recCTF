<script lang="ts">
  import { onMount } from 'svelte'
  import { IconMoonStars, IconSun } from '$lib/icons'

  let dark = $state(false)

  onMount(() => {
    const setBrowserThemeColor = (theme: string) => {
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', theme === 'dark' ? '#171a18' : '#f1f0e9')
    }
    const sync = () => {
      dark = document.documentElement.dataset.theme === 'dark'
      setBrowserThemeColor(dark ? 'dark' : 'light')
    }
    const saved = localStorage.getItem('theme')
    document.documentElement.dataset.theme = saved === 'dark' ? 'dark' : 'light'
    sync()
    window.addEventListener('rctf-theme-change', sync)
    return () => window.removeEventListener('rctf-theme-change', sync)
  })

  function toggle() {
    dark = !dark
    const theme = dark ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? '#171a18' : '#f1f0e9')
    localStorage.setItem('theme', theme)
    window.dispatchEvent(new Event('rctf-theme-change'))
  }
</script>

<button
  class="theme-toggle"
  type="button"
  onclick={toggle}
  aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
  title={dark ? 'Light theme' : 'Dark theme'}
>
  {#if dark}<IconSun />{:else}<IconMoonStars />{/if}
</button>

<style>
  button.theme-toggle {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 2.75rem;
    inline-size: 2.75rem;
    min-inline-size: 2.75rem;
    block-size: 2.75rem;
    min-block-size: 2.75rem;
    box-sizing: border-box;
    padding: 0;
    line-height: 1;
    font-size: 1.15rem;
    color: var(--text-2);
    background: var(--surface-2);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--bevel-button);
    cursor: pointer;
    pointer-events: auto;
    touch-action: manipulation;

    &:hover {
      color: var(--text-1);
      background: var(--surface-3);
      border-color: var(--border-strong);
    }

    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }

    :global(svg) {
      inline-size: 1.1rem;
      block-size: 1.1rem;
      pointer-events: none;
    }
  }
</style>
