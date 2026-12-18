const TRUTHY_ENV_VALUES = new Set(['true', 'yes', 'y', '1'])
const INTEGER_PATTERN = /^-?\d+$/

export const getEnvString = (key: string): string | undefined => {
  const value = process.env[key]
  return value === '' ? undefined : value
}

export const getEnvInteger = (key: string): number | undefined => {
  const raw = process.env[key]?.trim()
  if (!raw) {
    return undefined
  }
  if (!INTEGER_PATTERN.test(raw)) {
    throw new Error(
      `Invalid integer for environment variable ${key}: ${JSON.stringify(raw)}`
    )
  }
  const parsed = Number.parseInt(raw, 10)
  if (!Number.isSafeInteger(parsed)) {
    throw new Error(
      `Out-of-range integer for environment variable ${key}: ${JSON.stringify(raw)}`
    )
  }
  return parsed
}

export const getEnvBoolean = (key: string): boolean | undefined => {
  const raw = process.env[key]?.trim()
  if (!raw) {
    return undefined
  }
  return TRUTHY_ENV_VALUES.has(raw.toLowerCase())
}
