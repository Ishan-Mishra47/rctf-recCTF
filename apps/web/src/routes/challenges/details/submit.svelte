<script lang="ts">
  import {
    BadAlreadySolvedChallenge,
    GoodFlag,
    SubmitFlagRoute,
    type Challenge,
  } from '@rctf/types'
  import { showApiError } from '$lib/api'
  import { useApiForm } from '$lib/forms/use-api-form.svelte'
  import {
    IconCheck,
    IconInfo,
    IconPaperPlaneTilt,
    IconSignIn,
    IconWarning,
  } from '$lib/icons'
  import { useClientConfig } from '$lib/query/config'
  import { useCurrentUser } from '$lib/query/user'
  import { toast } from '$lib/toast'
  import Button from '$lib/ui/button.svelte'
  import Input from '$lib/ui/input.svelte'
  import Spinner from '$lib/ui/spinner.svelte'
  import { resolveSubmitState } from './submit-ladder'

  interface Props {
    challenge: Challenge
    isSolved: boolean
    onSolve: (challengeId: string) => void
  }

  let { challenge, isSolved, onSolve }: Props = $props()

  const configQuery = useClientConfig()
  const clientConfig = $derived(configQuery.data)
  const isArchived = $derived(clientConfig?.isArchived ?? false)
  const flagPlaceholder = $derived(
    clientConfig?.flagFormatPlaceholder ?? 'flag{...}'
  )

  const endTime = $derived(clientConfig?.endTime ?? Number.POSITIVE_INFINITY)

  const userQuery = useCurrentUser()
  const isAuthenticated = $derived(userQuery.data != null)

  let now = $state(Date.now())

  const submitState = $derived(
    resolveSubmitState({ isArchived, endTime, now, isAuthenticated, isSolved })
  )

  $effect(() => {
    if (submitState === 'archived' || submitState === 'ended') return
    const interval = setInterval(() => (now = Date.now()), 1000)
    return () => clearInterval(interval)
  })

  const form = useApiForm(SubmitFlagRoute, {
    onSuccess: response => {
      if (response.kind === GoodFlag.kind) {
        toast.success('Flag correct!')
        onSolve(challenge.id)
        form.setData({ flag: '' })
      } else if (response.kind === BadAlreadySolvedChallenge.kind) {
        toast.info('You already solved this challenge')
        onSolve(challenge.id)
      }
    },
    onError: response => {
      showApiError(response)
    },
  })

  $effect(() => {
    form.data.id = challenge.id
  })

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    const flag = (form.data.flag ?? '').trim()
    if (!flag) return
    form.setData({ flag })
    form.submit()
  }
</script>

<challenge-submit>
  <submit-chrome aria-hidden="true">
    <span class="ui-chrome-label">CONSOLE FLAG SLOT</span>
  </submit-chrome>
  {#if submitState === 'archived'}
    <submit-notice>
      <IconInfo />
      <span>The CTF is archived.</span>
    </submit-notice>
  {:else if submitState === 'ended'}
    <submit-notice>
      <IconInfo />
      <span>The CTF has ended.</span>
    </submit-notice>
  {:else if submitState === 'login'}
    <Button href="/login">
      <IconSignIn />
      Login to submit
    </Button>
  {:else}
    <form onsubmit={handleSubmit}>
      <submit-row>
        {#if submitState === 'solved'}
          <submit-notice data-tone="success" aria-live="polite">
            <IconCheck />
            <span>Challenge solved!</span>
          </submit-notice>
        {:else}
          <Input
            type="text"
            placeholder={flagPlaceholder}
            autocomplete="off"
            autocorrect="off"
            spellcheck="false"
            data-flag-input
            aria-label="Flag"
            aria-invalid={!!form.errors._form || undefined}
            disabled={form.submitting}
            bind:value={form.data.flag}
          />
        {/if}
        <button
          type="submit"
          aria-label="Submit flag"
          disabled={form.submitting || submitState === 'solved'}
        >
          {#if form.submitting}
            <Spinner />
          {:else}
            <IconPaperPlaneTilt />
          {/if}
        </button>
      </submit-row>
      {#if form.errors._form && submitState !== 'solved'}
        <submit-feedback role="alert" aria-live="polite">
          <IconWarning aria-hidden="true" />
          <span>{form.errors._form}</span>
        </submit-feedback>
      {/if}
    </form>
  {/if}
</challenge-submit>

<style>
  challenge-submit {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
    --submit-block-size: 3rem;

    :global(a[data-variant]) {
      gap: 0.5rem;
      inline-size: 100%;
      block-size: var(--submit-block-size);
      font-size: var(--step-0);
    }
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  submit-row {
    display: flex;
    align-items: stretch;
    gap: 0.5rem;
    block-size: var(--submit-block-size);

    :global(input[data-flag-input]) {
      flex: 1;
      min-inline-size: 0;
      block-size: var(--submit-block-size);
      font-family: var(--font-mono);
      font-size: var(--step-0);
      border-radius: var(--radius-lg);

      &:disabled {
        cursor: not-allowed;
        opacity: 0.5;
      }
    }
  }

  submit-notice {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 0.75rem;
    min-inline-size: 0;
    block-size: var(--submit-block-size);
    padding-inline: 0.875rem;
    font-family: var(--font-display);
    font-size: var(--step-0);
    font-weight: var(--font-weight-medium);
    color: var(--text-3);
    background: var(--surface-inset);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    box-shadow: var(--bevel-inset);

    &[data-tone='success'] {
      color: var(--success);
      background: var(--success-soft);
      border-color: color-mix(in srgb, var(--arcade-lime) 34.0%, transparent);
      box-shadow:
        inset 0 1px 0 rgb(225 255 242 / 0.14),
        0 0 22px -8px var(--success-glow);
      animation: solve-glow-pulse 420ms var(--ease-spring);
    }

    span {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    :global(svg) {
      flex-shrink: 0;
      inline-size: 1.375rem;
      block-size: 1.375rem;
    }
  }

  submit-feedback {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.375rem 0.75rem;
    font-size: var(--step--2);
    color: var(--error);
    background: var(--error-soft);
    border: 1px solid color-mix(in srgb, var(--arcade-pink) 28.0%, transparent);
    border-radius: var(--radius-md);

    :global(svg) {
      flex-shrink: 0;
      inline-size: 1rem;
      block-size: 1rem;
    }
  }

  button {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    min-inline-size: 3.25rem;
    padding-inline: 1rem;
    block-size: var(--submit-block-size);
    color: var(--accent);
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--arcade-lavender) 22.0%, transparent) 0%,
      color-mix(in srgb, var(--arcade-lavender) 12.0%, transparent) 100%
    );
    border: 1px solid color-mix(in srgb, var(--arcade-lavender) 34.0%, transparent);
    border-radius: var(--radius-lg);
    box-shadow:
      inset 0 1px 0 rgb(238 242 255 / 0.22),
      0 2px 0 rgb(70 73 65 / 0.12),
      0 6px 16px -6px var(--accent-glow);
    cursor: pointer;
    transition:
      transform var(--motion-fast) var(--ease-press),
      box-shadow var(--motion-fast) var(--ease-spring),
      border-color var(--motion-fast) var(--ease-spring);

    &:hover:enabled {
      color: var(--text-1);
      border-color: color-mix(in srgb, var(--arcade-lavender) 50.0%, transparent);
    }

    &:active:enabled {
      transform: translateY(1.5px);
      box-shadow: var(--bevel-button-pressed);
    }

    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
      box-shadow: var(--focus-ring-glow);
    }

    &:disabled {
      cursor: not-allowed;
      opacity: 0.45;
      box-shadow: none;
    }

    :global(svg) {
      inline-size: 1.375rem;
      block-size: 1.375rem;
    }

    @media (prefers-reduced-motion: reduce) {
      &:active:enabled {
        transform: none;
      }
    }
  }

  @keyframes solve-glow-pulse {
    0% {
      box-shadow:
        inset 0 1px 0 rgb(225 255 242 / 0.14),
        0 0 0 0 var(--success-glow);
    }
    55% {
      box-shadow:
        inset 0 1px 0 rgb(225 255 242 / 0.24),
        0 0 28px -4px var(--success-glow);
    }
    100% {
      box-shadow:
        inset 0 1px 0 rgb(225 255 242 / 0.14),
        0 0 22px -8px var(--success-glow);
    }
  }
</style>
