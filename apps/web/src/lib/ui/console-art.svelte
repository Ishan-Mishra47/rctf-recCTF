<script lang="ts">
  type Props = {
    tone?: 'cyan' | 'pink' | 'hue'
    scale?: 'full' | 'compact'
  }

  let { tone = 'hue', scale = 'full' }: Props = $props()
  const id = $props.id()
</script>

<console-art data-tone={tone} data-scale={scale} aria-hidden="true">
  <svg viewBox="0 0 240 280" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient
        id={`${id}-cabinet-face`}
        x1="38"
        y1="12"
        x2="201"
        y2="265"
        gradientUnits="userSpaceOnUse"
      >
        <stop stop-color="var(--cabinet-case)" />
        <stop offset=".48" stop-color="var(--cabinet-dark)" />
        <stop offset="1" stop-color="var(--surface-2)" />
      </linearGradient>
      <linearGradient
        id={`${id}-screen-glass`}
        x1="52"
        y1="42"
        x2="188"
        y2="167"
        gradientUnits="userSpaceOnUse"
      >
        <stop stop-color="var(--cabinet-dark)" />
        <stop offset="1" stop-color="var(--screen-deep)" />
      </linearGradient>
      <linearGradient
        id={`${id}-screen-light`}
        x1="73"
        y1="68"
        x2="166"
        y2="133"
        gradientUnits="userSpaceOnUse"
      >
        <stop stop-color="currentColor" stop-opacity=".36" />
        <stop offset="1" stop-color="currentColor" stop-opacity=".04" />
      </linearGradient>
    </defs>

    <path
      d="M51 10h138c13.3 0 24 10.7 24 24v209c0 13.3-10.7 24-24 24H51c-13.3 0-24-10.7-24-24V34c0-13.3 10.7-24 24-24Z"
      fill="var(--bg)"
      fill-opacity=".7"
    />
    <path
      d="M50 5h140c14.4 0 26 11.6 26 26v207c0 14.4-11.6 26-26 26H50c-14.4 0-26-11.6-26-26V31C24 16.6 35.6 5 50 5Z"
      fill={`url(#${id}-cabinet-face)`}
      stroke="currentColor"
      stroke-opacity=".72"
      stroke-width="2"
    />
    <path
      d="M43 19c4.2-4.7 10.5-7 17.2-7h119.6c6.6 0 12.8 2.5 17.1 7"
      stroke="var(--text-1)"
      stroke-opacity=".24"
      stroke-width="2"
      stroke-linecap="round"
    />
    <rect
      x="42"
      y="28"
      width="156"
      height="148"
      rx="17"
      fill="var(--screen-deep)"
      stroke="var(--arcade-lavender)"
      stroke-opacity=".58"
      stroke-width="2"
    />
    <rect
      x="51"
      y="37"
      width="138"
      height="130"
      rx="11"
      fill={`url(#${id}-screen-glass)`}
    />
    <rect
      x="59"
      y="45"
      width="122"
      height="114"
      rx="8"
      fill={`url(#${id}-screen-light)`}
    />
    <path
      d="M75 123c17-24 26-9 39-25 12-15 21-15 43-36"
      stroke="currentColor"
      stroke-opacity=".82"
      stroke-width="2.4"
      stroke-linecap="round"
    />
    <path
      d="M74 138h35m10 0h20"
      stroke="currentColor"
      stroke-opacity=".47"
      stroke-width="2"
      stroke-linecap="round"
    />
    <circle cx="76" cy="122" r="4" fill="currentColor" />
    <circle cx="114" cy="99" r="3.5" fill="currentColor" fill-opacity=".78" />
    <circle cx="157" cy="63" r="4" fill="currentColor" />
    <path
      d="M71 65h22M71 72h13"
      stroke="var(--text-1)"
      stroke-opacity=".34"
      stroke-width="2"
      stroke-linecap="round"
    />
    <rect
      x="50"
      y="195"
      width="51"
      height="48"
      rx="14"
      fill="var(--cabinet-dark)"
      stroke="var(--arcade-lavender)"
      stroke-opacity=".42"
    />
    <path
      d="M70 202h11v12h12v11H81v12H70v-12H58v-11h12v-12Z"
      fill="var(--arcade-lavender)"
      fill-opacity=".88"
    />
    <rect
      x="138"
      y="203"
      width="44"
      height="38"
      rx="13"
      fill="var(--cabinet-dark)"
      stroke="var(--arcade-lavender)"
      stroke-opacity=".42"
    />
    <circle cx="151" cy="222" r="7" fill="var(--arcade-pink)" />
    <circle cx="170" cy="222" r="7" fill="var(--arcade-cyan)" />
    <path
      d="M108 211h17m-17 7h17m-17 7h17"
      stroke="var(--arcade-lavender)"
      stroke-opacity=".68"
      stroke-width="2"
      stroke-linecap="round"
    />
    <circle
      cx="116.5"
      cy="238"
      r="3.5"
      fill="currentColor"
      fill-opacity=".86"
    />
    <path
      d="M49 258h142"
      stroke="var(--bg)"
      stroke-opacity=".62"
      stroke-width="3"
      stroke-linecap="round"
    />
  </svg>
</console-art>

<style>
  console-art {
    display: block;
    inline-size: min(100%, 11rem);
    color: var(--arcade-cyan, #65e5f2);
    filter: drop-shadow(0 0.8rem 1rem rgb(4 6 20 / 0.38));
    transform: rotate(3deg);
    transition:
      transform 260ms cubic-bezier(0.2, 0.7, 0.2, 1),
      filter 260ms ease;

    &[data-tone='pink'] {
      color: var(--arcade-pink, #e2c0cf);
    }
    &[data-tone='hue'] {
      color: var(--hue-fg, var(--arcade-cyan, #65e5f2));
    }
    &[data-scale='compact'] {
      inline-size: 100%;
      transform: none;
      filter: drop-shadow(0 0.2rem 0.3rem rgb(4 6 20 / 0.3));
    }

    svg {
      display: block;
      inline-size: 100%;
      block-size: auto;
      overflow: visible;
    }
  }

  :global(.portal-link:hover) console-art {
    transform: translateY(-0.3rem) rotate(0deg);
    filter: drop-shadow(0 1rem 1.2rem rgb(4 6 20 / 0.48));
  }
  @media (prefers-reduced-motion: reduce) {
    console-art {
      transition: none;
    }
  }
</style>
