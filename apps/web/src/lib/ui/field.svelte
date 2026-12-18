<script lang="ts">
  import type { Snippet } from 'svelte'

  type Props = {
    label?: string
    description?: string
    hint?: string
    error?: string | null
    incomplete?: boolean
    required?: boolean
    children: Snippet<[{ id: string; describedBy: string | undefined }]>
  }

  let {
    label,
    description,
    hint,
    error = null,
    incomplete = false,
    required = false,
    children,
  }: Props = $props()

  const uid = $props.id()
  const describedBy = $derived(
    [description && `${uid}-description`, error && `${uid}-error`]
      .filter(Boolean)
      .join(' ') || undefined
  )
</script>

<form-field
  data-invalid={error && !incomplete ? '' : undefined}
  data-incomplete={error && incomplete ? '' : undefined}
>
  {#if label}
    <label for={uid}>
      {label}{#if required}<field-required aria-hidden="true">*</field-required
        >{/if}
      {#if hint}<field-hint>({hint})</field-hint>{/if}
    </label>
  {/if}
  {@render children({ id: uid, describedBy })}
  {#if description}
    <field-description id="{uid}-description">{description}</field-description>
  {/if}
  {#if error}
    <field-error id="{uid}-error" role="alert">{error}</field-error>
  {/if}
</form-field>

<style>
  form-field {
    display: flex;
    flex-direction: column;
    gap: var(--space-3xs);
    inline-size: 100%;

    label {
      font-family: var(--font-display);
      font-size: 0.75rem;
      font-weight: var(--font-weight-medium);
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-2);
    }

    &[data-invalid] label {
      color: var(--error);
    }
  }

  field-required {
    margin-inline-start: 0.125rem;
    color: var(--error);
  }

  field-hint {
    font-family: var(--font-sans);
    font-size: var(--step--2);
    letter-spacing: 0;
    text-transform: none;
    color: var(--text-3);
  }

  field-description {
    display: block;
    font-size: var(--step--2);
    color: var(--text-3);
  }

  field-error {
    display: block;
    font-size: var(--step--2);
    color: var(--error);
  }

  form-field[data-incomplete] field-error {
    color: var(--text-3);
  }
</style>
