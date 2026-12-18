<script lang="ts">
  import { IconCopy, IconSignIn } from '$lib/icons'
  import Button from '$lib/ui/button.svelte'
  import Card from '$lib/ui/card.svelte'
  import { copyText } from '$lib/utils/clipboard'

  type Props = {
    teamToken: string
    loginUrl: string
  }

  let { teamToken, loginUrl }: Props = $props()
</script>

<Card
  title="Save your team token"
  description="You will need this token to log in again."
>
  <team-token-card>
    <token-box>
      <box-header>
        <span class="ui-chrome-label">Team token</span>
        <Button
          variant="ghost"
          size="sm"
          aria-label="Copy team token"
          onclick={() =>
            copyText(
              teamToken,
              'Team token copied to clipboard',
              'Failed to copy team token'
            )}
        >
          <IconCopy />
          Copy
        </Button>
      </box-header>
      <code>{teamToken}</code>
    </token-box>
    <token-box>
      <box-header>
        <span class="ui-chrome-label">Login URL</span>
        <Button
          variant="ghost"
          size="sm"
          aria-label="Copy login URL"
          onclick={() =>
            copyText(
              loginUrl,
              'Login URL copied to clipboard',
              'Failed to copy login URL'
            )}
        >
          <IconCopy />
          Copy
        </Button>
      </box-header>
      <code>{loginUrl}</code>
    </token-box>
    <p>
      Store your team token somewhere safe. It is the easiest way back into this
      account.
    </p>
    <Button href="/" variant="secondary">
      <IconSignIn />
      Continue
    </Button>
  </team-token-card>
</Card>

<style>
  team-token-card {
    display: flex;
    flex-direction: column;
    gap: var(--space-s);

    > :global(a) {
      inline-size: 100%;
    }
  }

  token-box {
    display: flex;
    flex-direction: column;
    gap: var(--space-3xs);
    padding: var(--space-2xs) var(--space-xs) var(--space-xs);
    background: var(--surface-inset);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    box-shadow: var(--bevel-inset);
  }

  box-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2xs);
  }

  code {
    font-family: var(--font-mono);
    font-size: var(--step--2);
    color: var(--accent);
    word-break: break-all;
    user-select: all;
  }

  p {
    font-size: var(--step--1);
    color: var(--text-3);
  }
</style>
