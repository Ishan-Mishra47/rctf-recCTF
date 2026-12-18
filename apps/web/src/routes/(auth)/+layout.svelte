<script lang="ts">
  import type { LayoutProps } from './$types'

  const { children }: LayoutProps = $props()
</script>

<auth-layout>
  <auth-container>
    {@render children()}
  </auth-container>
</auth-layout>

<style>
  auth-layout {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    padding: var(--space-m) var(--space-s);
  }

  auth-container {
    display: block;
    inline-size: 100%;
    max-inline-size: 28rem;

    :global {
      auth-page {
        display: flex;
        flex-direction: column;
        gap: var(--space-s);

        > p {
          font-size: var(--step--1);
          color: var(--text-2);

          strong {
            color: var(--text-1);
            font-weight: var(--font-weight-semibold);
          }

          button {
            --underline: currentColor;

            display: inline;
            color: var(--accent);
            text-decoration: underline;
            text-decoration-color: var(--underline);
            cursor: pointer;
          }

          &[role='alert'] {
            padding: var(--space-2xs) var(--space-xs);
            color: var(--error);
            background: var(--error-soft);
            border: 1px solid
              color-mix(in srgb, var(--arcade-pink) 28%, transparent);
            border-radius: var(--radius-md);
            box-shadow: inset 0 1px 0 rgb(255 224 230 / 0.08);
          }

          &[role='status'] {
            padding: var(--space-2xs) var(--space-xs);
            color: var(--info);
            background: var(--info-soft);
            border: 1px solid
              color-mix(in srgb, var(--arcade-cyan) 26%, transparent);
            border-radius: var(--radius-md);
          }
        }

        > button {
          inline-size: 100%;
        }

        form {
          display: flex;
          flex-direction: column;
          gap: var(--space-s);

          p {
            font-size: var(--step--1);

            a {
              --underline: currentColor;
              color: var(--accent);
            }
          }

          button[type='submit'] {
            inline-size: 100%;
          }
        }
      }

      auth-divider {
        display: flex;
        align-items: center;
        gap: var(--space-2xs);
        font-family: var(--font-display);
        font-size: 0.6875rem;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: var(--text-3);

        &::before,
        &::after {
          flex: 1;
          content: '';
          block-size: 1px;
          background: linear-gradient(
            to right,
            transparent,
            var(--border-strong),
            transparent
          );
        }
      }

      footer-note {
        display: block;
        font-size: var(--step--1);
        color: var(--text-3);
        text-align: center;

        a,
        button {
          --underline: currentColor;

          color: var(--accent);
          cursor: pointer;
        }

        button {
          display: inline;
          text-decoration: underline;
          text-decoration-color: var(--underline);
        }
      }
    }
  }
</style>
