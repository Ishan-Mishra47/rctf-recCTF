<script lang="ts">
  import Markdown from '$lib/components/markdown.svelte'
  import { pointerTilt } from '$lib/components/tilt'
  import Card from '$lib/ui/card.svelte'
  import Divider from '$lib/ui/divider.svelte'
  import type { PageProps } from './$types'

  const { data }: PageProps = $props()
  const status = $derived(
    data.clientConfig.isArchived
      ? 'Archived'
      : Date.now() < data.clientConfig.startTime
        ? 'Starts soon'
        : 'Live'
  )
</script>

<home-page>
  <event-home>
    <event-identity>
      <!--<span class="ui-chrome-label">{status} event</span>-->
      <h1>{data.clientConfig.ctfName}</h1>
      <p>Choose where you want to go.</p>
      <event-mark aria-hidden="true">rCTF<span> / </span></event-mark>
    </event-identity>

    <portal-panel>
      <portal-heading>
        <span class="ui-chrome-label">SELECT A MODE</span>
      </portal-heading>
      <a class="portal-link portal-challenges" href="/challenges">
        <portal-icon aria-hidden="true">01</portal-icon>
        <span class="portal-copy"
          ><strong>Challenges</strong><small
            >Browse challenges and submit flags</small
          ><em><b aria-hidden="true"></b></em></span
        >
        <portal-controls aria-hidden="true"
          ><i></i><b></b><b></b><b></b></portal-controls
        >
      </a>
      <a class="portal-link portal-scores" href="/scores">
        <portal-icon aria-hidden="true">02</portal-icon>
        <span class="portal-copy"
          ><strong>Scoreboard</strong><small
            >See team rankings and score history</small
          ><em><b aria-hidden="true"></b></em></span
        >
        <portal-controls data-tone="pink" aria-hidden="true"
          ><i></i><b></b><b></b><b></b></portal-controls
        >
      </a>
    </portal-panel>
  </event-home>

  {#if data.clientConfig.homeContent.trim().length > 0}
    <Card title="Event information">
      <Markdown content={data.clientConfig.homeContent} />
    </Card>
  {/if}

  {#if data.clientConfig.sponsors.length > 0}
    <Divider label="Sponsors" />
    <Card title="Sponsors">
      <sponsor-grid>
        {#each data.clientConfig.sponsors as sponsor (sponsor.name)}
          {@const lightIcon = sponsor.iconLight || sponsor.icon}
          {@const darkIcon = sponsor.iconDark}
          <svelte:element
            this={sponsor.url ? 'a' : 'article'}
            {@attach pointerTilt}
            href={sponsor.url}
            target={sponsor.url ? '_blank' : undefined}
            rel={sponsor.url ? 'noopener noreferrer' : undefined}
          >
            {#if lightIcon || darkIcon}
              <sponsor-icon
                data-theme-visible="light"
                data-invert={lightIcon ? undefined : ''}
              >
                <img
                  src={lightIcon || darkIcon}
                  alt={sponsor.name}
                  loading="lazy"
                />
              </sponsor-icon>
              <sponsor-icon
                data-theme-visible="dark"
                data-invert={darkIcon ? undefined : ''}
              >
                <img
                  src={darkIcon || lightIcon}
                  alt={sponsor.name}
                  loading="lazy"
                />
              </sponsor-icon>
            {/if}
            <h3>{sponsor.name}</h3>
            <Markdown content={sponsor.description} />
          </svelte:element>
        {/each}
      </sponsor-grid>
    </Card>
  {/if}

  <footer>
    <span class="ui-chrome-label">Powered by</span>
    <a href="https://rctf.osec.io" target="_blank" rel="noopener noreferrer"
      >rCTF</a
    >
  </footer>
</home-page>

<style>
  home-page {
    display: flex;
    flex-direction: column;
    gap: var(--space-m);
    inline-size: 100%;
    max-inline-size: calc(var(--measure) + 4rem);
    margin-inline: auto;
    padding: var(--space-m) 1rem var(--space-l);

    @media (width >= 48rem) {
      max-inline-size: calc(var(--measure) + 6rem);
      padding-inline: 2.25rem;
    }
  }

  home-page {
    max-inline-size: 112rem;
  }

  event-home {
    position: relative;
    isolation: isolate;
    display: grid;
    grid-template-columns: minmax(0, 0.9fr) minmax(20rem, 1.1fr);
    align-items: center;
    gap: clamp(1.5rem, 5vw, 5rem);
    min-block-size: min(68dvh, 48rem);
    padding: clamp(1.5rem, 5vw, 5rem);
    overflow: hidden;
    background:
      radial-gradient(
        ellipse at 76% 24%,
        color-mix(in oklab, var(--arcade-pink) 12%, transparent),
        transparent 45%
      ),
      var(--surface-gradient-1);
    border: 1px solid var(--cabinet-edge);
    border-radius: 0.8rem;
    box-shadow:
      var(--bevel-panel),
      0 1.5rem 4rem rgb(55 60 50 / 0.11),
      inset 0 0 4rem rgb(255 255 255 / 0.52);
  }

  event-home::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset: 0.6rem;
    border: 1px solid
      color-mix(in srgb, var(--arcade-lavender) 12%, transparent);
    border-radius: 0.62rem;
    background: linear-gradient(
      125deg,
      transparent 46%,
      rgb(255 255 255 / 0.34),
      transparent 68%
    );
    pointer-events: none;
  }

  event-identity {
    position: relative;
    min-inline-size: 0;
  }
  event-identity > .ui-chrome-label {
    color: var(--success);
  }
  event-identity h1 {
    max-inline-size: 12ch;
    margin: 0.75rem 0 0.5rem;
    color: var(--text-1);
    font: 600 clamp(2.5rem, 6.5vw, 6rem)/0.98 var(--font-display);
    letter-spacing: -0.045em;
    overflow-wrap: anywhere;
  }
  event-identity p {
    color: var(--text-3);
    font-size: var(--step-1);
  }
  event-mark {
    display: block;
    margin-block-start: clamp(2rem, 9vh, 7rem);
    color: var(--text-3);
    font: 500 0.8rem var(--font-mono);
    letter-spacing: 0.14em;
  }
  event-mark span {
    color: var(--accent);
  }

  portal-panel {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    min-inline-size: 0;
    padding: clamp(1rem, 2.5vw, 2rem);
    background: var(--surface-gradient-2);
    border: 1px solid var(--cabinet-edge);
    border-radius: 0.72rem;
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.8),
      inset 0 0 2rem rgb(255 255 255 / 0.28),
      0 1.5rem 3rem rgb(55 60 50 / 0.12);
  }
  portal-panel::before {
    content: '';
    position: absolute;
    inset: 0.45rem;
    border: 1px solid
      color-mix(in srgb, var(--arcade-lavender) 10%, transparent);
    border-radius: 0.58rem;
    pointer-events: none;
  }
  portal-heading,
  portal-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }
  portal-heading {
    padding: 0 0.25rem 0.5rem;
    color: var(--text-3);
    font: 500 0.7rem var(--font-mono);
    text-transform: uppercase;
    letter-spacing: 0.12em;
  }
  .portal-link {
    display: grid;
    grid-template-columns: 3rem minmax(0, 1fr) 5rem;
    align-items: center;
    gap: 1rem;
    min-block-size: 9.25rem;
    padding: 1.1rem 1.25rem;
    color: var(--text-1);
    text-decoration: none;
    border: 1px solid var(--cabinet-edge);
    border-radius: 0.5rem;
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.85),
      0 0.55rem 1rem rgb(55 60 50 / 0.08);
    position: relative;
    transition:
      transform var(--motion-fast) var(--ease-spring),
      border-color var(--motion-fast) var(--ease-spring),
      filter var(--motion-fast) var(--ease-spring);
  }
  .portal-link::before {
    content: '';
    position: absolute;
    inset: 0.28rem;
    border: 1px solid rgb(72 80 73 / 0.1);
    border-radius: 0.5rem;
    pointer-events: none;
  }
  .portal-challenges,
  .portal-scores {
    background: var(--surface-gradient-1);
  }
  .portal-link:hover {
    transform: translateY(-2px);
    border-color: var(--arcade-cyan);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.8),
      0 0.8rem 1.5rem rgb(55 60 50 / 0.12);
  }
  .portal-link:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }
  portal-icon {
    display: grid;
    place-items: center;
    inline-size: 2.7rem;
    aspect-ratio: 1;
    border: 1px solid color-mix(in srgb, var(--arcade-cyan) 30%, transparent);
    border-radius: 0.8rem;
    color: var(--arcade-cyan);
    background: rgb(255 255 255 / 0.5);
    box-shadow: inset 0 1px 2px rgb(55 60 50 / 0.06);
    font: 600 0.8rem var(--font-mono);
  }
  .portal-copy {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.35rem;
    min-inline-size: 0;
  }
  .portal-link strong {
    font: 600 clamp(1.15rem, 2vw, 1.7rem) var(--font-display);
  }
  .portal-link small {
    color: var(--text-2);
    font-size: 0.85rem;
  }
  .portal-copy em {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    margin-block-start: 0.4rem;
    color: var(--arcade-cyan);
    font: 600 0.62rem var(--font-mono);
    font-style: normal;
    letter-spacing: 0.1em;
  }
  .portal-scores .portal-copy em {
    color: var(--arcade-pink);
  }
  .portal-copy b {
    font-size: 1rem;
  }
  portal-controls {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0.35rem;
  }
  portal-controls i {
    display: block;
    inline-size: 0.62rem;
    aspect-ratio: 1;
    margin-inline-end: 0.3rem;
    border-radius: 50%;
    background: #93a98c;
    box-shadow: inset 0 1px 2px rgb(40 50 40 / 0.2);
  }
  portal-controls b {
    display: block;
    inline-size: 0.86rem;
    aspect-ratio: 1;
    border-radius: 50%;
    background: #a6c4bd;
    border: 1px solid rgb(65 90 82 / 0.22);
    box-shadow:
      inset 0 1px 1px rgb(255 255 255 / 0.7),
      0 1px 1px rgb(55 60 50 / 0.12);
  }
  portal-controls[data-tone='pink'] b {
    background: #dbb6bf;
  }
  portal-footer {
    justify-content: flex-start;
    padding: 0.65rem 0.25rem 0;
    color: var(--text-3);
    font: 0.7rem var(--font-mono);
  }
  .portal-live-dot {
    inline-size: 0.55rem;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--success);
    box-shadow: 0 0 0.8rem var(--success-glow);
  }
  .portal-live-dot[data-state='starts-soon'] {
    background: var(--arcade-amber);
    box-shadow: 0 0 0.8rem var(--warning-glow);
  }
  .portal-live-dot[data-state='archived'] {
    background: var(--arcade-pink);
    box-shadow: 0 0 0.8rem var(--error-glow);
  }

  :global(html[data-theme='dark']) event-home {
    box-shadow:
      var(--bevel-panel),
      0 1.5rem 4rem rgb(0 0 0 / 0.26),
      inset 0 0 4rem rgb(255 255 255 / 0.025);
  }
  :global(html[data-theme='dark']) portal-panel {
    background: var(--surface-gradient-2);
    box-shadow:
      inset 0 1px 0 var(--highlight),
      0 1.5rem 3rem rgb(0 0 0 / 0.22);
  }
  :global(html[data-theme='dark']) .portal-link::before {
    border-color: rgb(230 235 226 / 0.1);
  }
  :global(html[data-theme='dark']) .portal-link:hover {
    box-shadow:
      inset 0 1px 0 var(--highlight),
      0 0.8rem 1.5rem rgb(0 0 0 / 0.22);
  }
  :global(html[data-theme='dark']) portal-icon {
    background: var(--surface-inset);
  }
  :global(html[data-theme='dark']) event-home::before {
    background: none;
  }

  @media (width < 52rem) {
    event-home {
      grid-template-columns: minmax(0, 1fr);
      min-block-size: auto;
      gap: 2rem;
    }
    event-mark {
      margin-block-start: 1.25rem;
    }
  }
  @media (width < 32rem) {
    .portal-link {
      grid-template-columns: 2.5rem minmax(0, 1fr) 3.6rem;
      gap: 0.65rem;
      min-block-size: 7.5rem;
      padding: 0.8rem;
    }
    portal-icon {
      inline-size: 2.5rem;
    }
    portal-controls {
      gap: 0.22rem;
    }
    portal-controls b {
      inline-size: 0.68rem;
    }
  }

  sponsor-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-s);

    @media (width >= 38rem) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    a,
    article {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--space-xs);
      padding: var(--space-s);
      background: var(--surface-2);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      box-shadow: var(--bevel-surface);
      transform: perspective(700px) rotateX(var(--tilt-x, 0deg))
        rotateY(var(--tilt-y, 0deg));
      transition:
        transform var(--motion-med) var(--ease-spring),
        border-color var(--motion-fast) var(--ease-spring),
        box-shadow var(--motion-fast) var(--ease-spring);
    }

    a {
      text-decoration: none;

      &:hover {
        border-color: color-mix(
          in srgb,
          var(--arcade-lavender) 32%,
          transparent
        );
        box-shadow:
          var(--bevel-panel),
          0 0 24px -10px var(--accent-glow);
      }
    }

    sponsor-icon[data-invert] img {
      filter: invert(1);
    }

    img {
      inline-size: 100%;
      block-size: auto;
      max-block-size: 7rem;
      object-fit: contain;
      padding: var(--space-2xs);
    }

    h3 {
      font-size: var(--step-1);
      font-weight: var(--font-weight-semibold);
      color: var(--text-1);
    }

    @media (prefers-reduced-motion: reduce) {
      a,
      article {
        transform: none;
      }
    }
  }

  footer {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-3xs);
    padding-block: var(--space-s);
    text-align: center;
    font-size: var(--step--1);
    color: var(--text-3);

    a {
      --underline: currentColor;
      color: var(--text-2);
      font-family: var(--font-display);
      font-weight: var(--font-weight-medium);
    }
  }
</style>
