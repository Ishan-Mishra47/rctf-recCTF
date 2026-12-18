<script lang="ts">
  import { getHorizonHue } from '$lib/utils/horizon-tint.svelte'
  import { onMount } from 'svelte'

  let paused = $state(false)
  const horizonHue = $derived(getHorizonHue())

  onMount(() => {
    const syncVisibility = () => {
      paused = document.hidden
    }
    syncVisibility()
    document.addEventListener('visibilitychange', syncVisibility)
    return () => {
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  })

  // Smooth perspective grid lines converge toward a distant horizon.
  const verticalRays = Array.from({ length: 19 }, (_, idx) => {
    const offset = idx - 9
    const topX = 720 + offset * 28
    const bottomX = 720 + offset * 155
    return { topX, bottomX }
  })

  // Progressively spaced lines create depth without pixel-grid styling.
  const horizontalRows = [
    0.04, 0.08, 0.13, 0.19, 0.27, 0.37, 0.49, 0.63, 0.79, 0.96,
  ].map(t => 40 + t * t * 480)
</script>

<retro-backdrop
  aria-hidden="true"
  data-paused={paused ? '' : undefined}
  data-hue={horizonHue ?? undefined}
>
  <backdrop-bloom></backdrop-bloom>

  <backdrop-floor></backdrop-floor>

  <backdrop-ornament>
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <g
        class="arcade-cabinet"
        transform="translate(34 250) rotate(-3 150 300)"
      >
        <path
          class="cabinet-shell"
          d="M55 18h206l30 52 24 386-32 184H22L0 454l22-384z"
        />
        <path class="cabinet-marquee" d="M61 44h190l12 40H48z" />
        <path class="cabinet-glass" d="M48 105h220l13 170H36z" />
        <path
          class="cabinet-scene"
          d="M51 238c49-8 75 2 112-3s71-16 112-8m-207 18h163"
        />
        <path class="cabinet-control" d="m42 313 242 2 11 60-255 1z" />
        <circle class="cabinet-button" cx="225" cy="344" r="12" />
        <circle class="cabinet-button alt" cx="256" cy="344" r="12" />
        <path class="cabinet-stick" d="M85 335v26m-13-12h26" />
        <path class="cabinet-base" d="M28 476h264l-16 127H43z" />
      </g>
      <g
        class="arcade-cabinet smaller"
        transform="translate(1150 385) rotate(4 130 230)"
      >
        <path
          class="cabinet-shell"
          d="M42 12h174l26 43 20 318-25 144H18L0 374l17-319z"
        />
        <path class="cabinet-marquee" d="M47 35h163l10 32H36z" />
        <path class="cabinet-glass" d="M35 82h188l12 140H25z" />
        <path
          class="cabinet-scene"
          d="M35 199c41-6 61 2 93-3s61-14 99-7m-180 16h143"
        />
        <path class="cabinet-control" d="m30 258 207 1 8 46-218 1z" />
        <circle class="cabinet-button" cx="181" cy="281" r="10" />
        <circle class="cabinet-button alt" cx="207" cy="281" r="10" />
        <path class="cabinet-stick" d="M69 272v22m-11-11h22" />
        <path class="cabinet-base" d="M22 397h230l-12 90H35z" />
      </g>
    </svg>
  </backdrop-ornament>

  <backdrop-mist></backdrop-mist>
  <backdrop-rain></backdrop-rain>

  <backdrop-grid-layer>
    <svg
      viewBox="0 0 1440 520"
      preserveAspectRatio="none"
      shape-rendering="geometricPrecision"
    >
      <defs>
        <linearGradient id="retro-grid-fade" x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0%"
            stop-color="var(--hue-fg, var(--arcade-lavender))"
            stop-opacity="0"
          />
          <stop
            offset="24%"
            stop-color="var(--hue-fg, var(--arcade-lavender))"
            stop-opacity="0.16"
          />
          <stop
            offset="100%"
            stop-color="var(--hue-fg, var(--arcade-lavender))"
            stop-opacity="0.06"
          />
        </linearGradient>
        <radialGradient id="retro-grid-mask" cx="50%" cy="62%" r="60%">
          <stop offset="0%" stop-color="white" stop-opacity="1" />
          <stop offset="72%" stop-color="white" stop-opacity="0.45" />
          <stop offset="100%" stop-color="white" stop-opacity="0" />
        </radialGradient>
        <mask id="retro-fade-mask">
          <rect
            x="0"
            y="0"
            width="1440"
            height="520"
            fill="url(#retro-grid-mask)"
          />
        </mask>
      </defs>

      <g mask="url(#retro-fade-mask)" stroke="url(#retro-grid-fade)">
        <!-- Horizon baseline -->
        <line x1="0" y1="40" x2="1440" y2="40" stroke-width="1" />
        {#each verticalRays as ray, i (i)}
          <line
            x1={ray.topX}
            y1="40"
            x2={ray.bottomX}
            y2="520"
            stroke-width="0.9"
          />
        {/each}
        {#each horizontalRows as y, i (i)}
          <line x1="0" y1={y} x2="1440" y2={y} stroke-width="0.9" />
        {/each}
      </g>
    </svg>
  </backdrop-grid-layer>

  <backdrop-scanlines></backdrop-scanlines>
  <backdrop-grain>
    <svg width="100%" height="100%">
      <filter id="retro-grain-filter">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.72"
          numOctaves="2"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#retro-grain-filter)" />
    </svg>
  </backdrop-grain>
</retro-backdrop>

<style>
  retro-backdrop {
    position: fixed;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    overflow: hidden;
    --machine-shell: #d9dcd2;
    --machine-shell-edge: #b7bfb5;
    --machine-marquee: #cfddd5;
    --machine-marquee-edge: #b6c4ba;
    --machine-glass: #e2eae3;
    --machine-glass-edge: #aebdb4;
    --machine-control: #d0d3ca;
    --machine-control-edge: #b3b9af;
    --machine-button: #d1aeb3;
    --machine-button-edge: #b68e96;
    --machine-button-alt: #b6cec3;
    --machine-button-alt-edge: #94b09f;
    --machine-stick: #78877c;
    background:
      radial-gradient(
        ellipse 52% 42% at 50% 12%,
        rgb(255 255 255 / 0.8),
        transparent 100%
      ),
      radial-gradient(
        ellipse 56% 55% at 2% 88%,
        color-mix(in srgb, var(--arcade-cyan) 8%, transparent),
        transparent 100%
      ),
      radial-gradient(
        ellipse 54% 58% at 98% 82%,
        color-mix(in srgb, var(--arcade-pink) 7%, transparent),
        transparent 100%
      ),
      linear-gradient(180deg, #f4f3ed, var(--bg) 72%);
  }

  :global(html[data-theme='dark']) retro-backdrop {
    --machine-shell: #39413b;
    --machine-shell-edge: #566158;
    --machine-marquee: #343e38;
    --machine-marquee-edge: #59665d;
    --machine-glass: #242d28;
    --machine-glass-edge: #58665d;
    --machine-control: #333b35;
    --machine-control-edge: #5c675e;
    --machine-button: #886c77;
    --machine-button-edge: #a58b94;
    --machine-button-alt: #687e72;
    --machine-button-alt-edge: #93a69a;
    --machine-stick: #bdc6bc;
    background:
      radial-gradient(
        ellipse 52% 42% at 50% 12%,
        rgb(255 255 255 / 0.025),
        transparent 100%
      ),
      radial-gradient(
        ellipse 56% 55% at 2% 88%,
        rgb(168 208 203 / 0.04),
        transparent 100%
      ),
      radial-gradient(
        ellipse 54% 58% at 98% 82%,
        rgb(212 170 183 / 0.035),
        transparent 100%
      ),
      linear-gradient(180deg, #1a1e1b, var(--bg) 72%);
  }

  :global(html[data-theme='dark']) retro-backdrop::before {
    opacity: 0.05;
  }

  :global(html[data-theme='dark']) retro-backdrop::after {
    opacity: 0.2;
  }

  retro-backdrop::before {
    content: '';
    position: absolute;
    inset: 8% 0 0;
    opacity: 0.18;
    background: radial-gradient(
      ellipse 46% 36% at 50% 6%,
      rgb(255 255 255 / 0.65),
      transparent 100%
    );
  }

  retro-backdrop::after {
    content: '';
    position: absolute;
    inset: 20% -10% 0;
    background: linear-gradient(
      112deg,
      transparent 38%,
      rgb(255 255 255 / 0.14) 48%,
      transparent 58%
    );
    opacity: 0.55;
    animation: fog-drift 36s ease-in-out infinite alternate;
  }

  backdrop-bloom {
    display: none;
    position: absolute;
    inset-inline: 12%;
    inset-block-end: 30dvh;
    block-size: 16rem;
    border-radius: 9999px;
    background: radial-gradient(
      ellipse at center,
      color-mix(in oklab, var(--ember) 18%, transparent) 0%,
      color-mix(in oklab, var(--moon) 5%, transparent) 45%,
      transparent 75%
    );
    transform: translate3d(0, 0, 0);
    transition: background 360ms ease;
    opacity: 0.35;

    @media (prefers-reduced-motion: no-preference) {
      animation: horizon-breathe 18s ease-in-out infinite alternate;
    }
  }

  backdrop-floor {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;
    block-size: 21%;
    opacity: 0.5;
    background:
      radial-gradient(
        ellipse 21% 28% at 15% 78%,
        rgb(155 162 159 / 0.13),
        transparent 100%
      ),
      radial-gradient(
        ellipse 16% 18% at 84% 82%,
        rgb(155 162 159 / 0.1),
        transparent 100%
      ),
      linear-gradient(180deg, transparent, rgb(206 209 203 / 0.22));
  }

  backdrop-ornament {
    position: absolute;
    inset: 0;
    z-index: 1;
    opacity: 0.43;
    mask-image: linear-gradient(
      180deg,
      transparent 2%,
      #000 18% 90%,
      transparent 100%
    );

    svg {
      display: block;
      inline-size: 100%;
      block-size: 100%;
    }
    .cabinet-shell {
      fill: var(--machine-shell);
      stroke: var(--machine-shell-edge);
      stroke-width: 2;
      stroke-linejoin: round;
    }
    .cabinet-marquee {
      fill: var(--machine-marquee);
      stroke: var(--machine-marquee-edge);
      stroke-width: 1.5;
    }
    .cabinet-glass {
      fill: var(--machine-glass);
      stroke: var(--machine-glass-edge);
      stroke-width: 1.5;
    }
    .cabinet-scene {
      fill: none;
      stroke: #aebeb5;
      stroke-width: 2;
      stroke-linecap: round;
    }
    .cabinet-control {
      fill: var(--machine-control);
      stroke: var(--machine-control-edge);
      stroke-width: 1.5;
    }
    .cabinet-button {
      fill: var(--machine-button);
      stroke: var(--machine-button-edge);
      stroke-width: 1.5;
    }
    .cabinet-button.alt {
      fill: var(--machine-button-alt);
      stroke: var(--machine-button-alt-edge);
    }
    .cabinet-stick {
      stroke: var(--machine-stick);
      stroke-width: 5;
      stroke-linecap: round;
    }
    .cabinet-base {
      fill: var(--machine-shell);
      stroke: var(--machine-shell-edge);
      stroke-width: 1.5;
    }
    .smaller {
      opacity: 0.82;
    }
  }

  backdrop-mist {
    position: absolute;
    z-index: 3;
    inset-inline-start: -11vw;
    inset-block-end: -7vh;
    inline-size: clamp(30rem, 64vw, 70rem);
    block-size: clamp(15rem, 34vh, 27rem);
    border-radius: 50%;
    opacity: 1;
    filter: blur(19px);
    background:
      radial-gradient(
        ellipse 58% 52% at 36% 65%,
        rgb(129 137 136 / 0.48),
        transparent 100%
      ),
      radial-gradient(
        ellipse 66% 48% at 68% 76%,
        rgb(151 158 157 / 0.42),
        transparent 100%
      ),
      radial-gradient(
        ellipse 42% 40% at 18% 78%,
        rgb(112 121 121 / 0.34),
        transparent 100%
      );
    animation: mist-drift 28s ease-in-out infinite alternate;
    will-change: transform, opacity;
  }

  backdrop-rain {
    position: absolute;
    z-index: 2;
    inset: -18% -12%;
    opacity: 0.27;
    background-image:
      repeating-linear-gradient(
        106deg,
        transparent 0 49px,
        rgb(55 61 63 / 0.16) 50px,
        transparent 51px 112px
      ),
      repeating-linear-gradient(
        104deg,
        transparent 0 86px,
        rgb(48 53 55 / 0.58) 87px,
        transparent 88px 171px
      );
    background-size:
      180px 220px,
      250px 280px;
    mask-image: linear-gradient(
      180deg,
      transparent 0%,
      #000 18% 78%,
      transparent 100%
    );
    /* Move only vertically and end on the shared repeat interval so the
       raindrops fall straight down and the loop returns to the same frame. */
    animation: rain-fall 40s linear infinite;
  }

  :global(html[data-theme='dark']) retro-backdrop backdrop-rain {
    background-image:
      repeating-linear-gradient(
        106deg,
        transparent 0 49px,
        rgb(255 255 255 / 0.28) 50px,
        transparent 51px 112px
      ),
      repeating-linear-gradient(
        104deg,
        transparent 0 86px,
        rgb(255 255 255 / 0.4) 87px,
        transparent 88px 171px
      );
  }

  retro-backdrop[data-paused] backdrop-mist,
  retro-backdrop[data-paused] backdrop-rain {
    animation-play-state: paused;
  }

  retro-backdrop[data-paused] backdrop-bloom {
    animation-play-state: paused;
  }

  backdrop-grid-layer {
    display: none;
    position: absolute;
    inset-inline: -6%;
    inset-block-end: -2%;
    block-size: 46dvh;
    min-block-size: 15rem;
    max-block-size: 30rem;
    opacity: 0.08;

    svg {
      display: block;
      inline-size: 100%;
      block-size: 100%;
    }
  }

  backdrop-scanlines {
    display: none;
    position: absolute;
    inset: 0;
    opacity: 0.024;
    background-image: repeating-linear-gradient(
      to bottom,
      rgb(236 240 255 / 0.65) 0px,
      rgb(236 240 255 / 0.65) 1px,
      transparent 1px,
      transparent 4px
    );
  }

  backdrop-grain {
    display: none;
    position: absolute;
    inset: 0;
    opacity: 0.022;
    mix-blend-mode: soft-light;

    svg {
      display: block;
      inline-size: 100%;
      block-size: 100%;
    }
  }

  @keyframes horizon-breathe {
    from {
      opacity: 0.78;
      transform: translate3d(0, 4px, 0) scale(0.98);
    }

    to {
      opacity: 1;
      transform: translate3d(0, -4px, 0) scale(1.03);
    }
  }

  @keyframes fog-drift {
    from {
      transform: translate3d(-1%, 0, 0);
    }
    to {
      transform: translate3d(1%, -1%, 0);
    }
  }

  @keyframes mist-drift {
    from {
      transform: translate3d(-1.5%, 0, 0) scale(1);
      opacity: 0.84;
    }
    to {
      transform: translate3d(2%, -2%, 0) scale(1.04);
      opacity: 1;
    }
  }

  @keyframes rain-fall {
    from {
      background-position:
        0 0,
        0 0;
    }
    to {
      background-position:
        0 3080px,
        0 3080px;
    }
  }

  retro-backdrop[data-paused]::after {
    animation-play-state: paused;
  }

  @media (prefers-reduced-motion: reduce) {
    retro-backdrop::after,
    backdrop-mist,
    backdrop-rain {
      animation: none;
    }
  }

  @media (forced-colors: active) {
    retro-backdrop {
      display: none;
    }
  }
</style>
