<ambient-mist aria-hidden="true">
  <mist-wash></mist-wash>
  <svg viewBox="0 0 1440 900" preserveAspectRatio="none">
    <defs>
      <linearGradient id="mist-stroke-wide" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="var(--mist-stroke)" stop-opacity="0" />
        <stop offset=".18" stop-color="var(--mist-stroke)" stop-opacity=".3" />
        <stop offset=".55" stop-color="var(--mist-stroke)" stop-opacity=".24" />
        <stop offset=".84" stop-color="var(--mist-stroke)" stop-opacity=".12" />
        <stop offset="1" stop-color="var(--mist-stroke)" stop-opacity="0" />
      </linearGradient>
      <linearGradient id="mist-stroke-light" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="var(--mist-highlight)" stop-opacity="0" />
        <stop
          offset=".18"
          stop-color="var(--mist-highlight)"
          stop-opacity=".5"
        />
        <stop
          offset=".64"
          stop-color="var(--mist-highlight)"
          stop-opacity=".34"
        />
        <stop offset="1" stop-color="var(--mist-highlight)" stop-opacity="0" />
      </linearGradient>
      <filter id="mist-soft-edge" x="-10%" y="-100%" width="120%" height="300%">
        <feGaussianBlur stdDeviation="8" />
      </filter>
    </defs>

    <g class="wide-strokes" fill="none" stroke-linecap="round">
      <path
        d="M-110 776C71 702 122 600 285 595c135-4 179 96 302 75 117-20 157-145 298-154 102-7 153 48 242 34 111-17 141-118 350-149"
        stroke="url(#mist-stroke-wide)"
        stroke-width="82"
        filter="url(#mist-soft-edge)"
      />
      <path
        d="M-92 818c158-47 232-142 356-137 113 4 152 78 259 57 103-20 143-110 256-122 90-9 142 32 226 12 105-24 146-93 294-120"
        stroke="url(#mist-stroke-wide)"
        stroke-width="49"
      />
      <path
        d="M-70 707c121-35 152-95 255-103 94-7 134 51 213 48 73-3 113-58 177-72"
        stroke="url(#mist-stroke-light)"
        stroke-width="17"
      />
      <path
        d="M120 850c117-62 179-94 276-91 77 2 100 35 166 29 72-7 105-56 149-84"
        stroke="url(#mist-stroke-light)"
        stroke-width="12"
      />
      <path
        d="M658 702c68-58 95-109 177-127 59-13 105 8 149 1 54-8 79-36 119-66"
        stroke="url(#mist-stroke-light)"
        stroke-width="10"
      />
    </g>
  </svg>
</ambient-mist>

<style>
  ambient-mist {
    position: fixed;
    z-index: 2;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    opacity: 0.88;
    mix-blend-mode: multiply;
    --mist-stroke: #858d8d;
    --mist-highlight: #f5f5f1;
    --mist-cloud-a: rgb(130 138 138 / 0.34);
    --mist-cloud-b: rgb(157 164 162 / 0.28);
    mask-image: linear-gradient(
      180deg,
      transparent 18%,
      rgb(0 0 0 / 0.14) 42%,
      #000 78%
    );
  }

  :global(html[data-theme='dark']) ambient-mist {
    --mist-stroke: #ffffff;
    --mist-highlight: #ffffff;
    --mist-cloud-a: rgb(255 255 255 / 0.34);
    --mist-cloud-b: rgb(255 255 255 / 0.24);
    mix-blend-mode: screen;
    opacity: 0.64;
  }

  ambient-mist svg {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    overflow: visible;
    animation: mist-sweep 34s ease-in-out infinite alternate;
  }

  .wide-strokes {
    transform-box: fill-box;
    transform-origin: center;
    animation: wave-stroke-drift 18s ease-in-out infinite alternate;
  }

  mist-wash {
    position: absolute;
    inset-inline-start: -12vw;
    inset-block-end: -8vh;
    inline-size: min(76vw, 72rem);
    block-size: 54vh;
    border-radius: 50%;
    filter: blur(26px);
    background:
      radial-gradient(
        ellipse 58% 47% at 34% 70%,
        var(--mist-cloud-a),
        transparent 100%
      ),
      radial-gradient(
        ellipse 56% 42% at 67% 77%,
        var(--mist-cloud-b),
        transparent 100%
      );
    animation: wash-breathe 22s ease-in-out infinite alternate;
  }

  @keyframes mist-sweep {
    from {
      transform: translate3d(-0.8vw, 0, 0);
    }
    to {
      transform: translate3d(1.4vw, -1vh, 0);
    }
  }

  @keyframes wave-stroke-drift {
    from {
      transform: translate3d(-3px, 1px, 0);
    }
    to {
      transform: translate3d(3px, -2px, 0);
    }
  }

  @keyframes wash-breathe {
    from {
      opacity: 0.76;
      transform: scale(1);
    }
    to {
      opacity: 1;
      transform: scale(1.05);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    ambient-mist svg,
    .wide-strokes,
    mist-wash {
      animation: none;
    }
  }

  @media (forced-colors: active) {
    ambient-mist {
      display: none;
    }
  }
</style>
