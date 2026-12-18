import deepMerge from 'deepmerge'
import { loadEnvConfig, loadFileConfigs, resolveConfigDir } from './loader'
import { normalizeConfig } from './normalize'
import { ServerConfigSchema, type ServerConfig } from './types'

const formatIssuePath = (issuePath: PropertyKey[]): string =>
  issuePath.length > 0 ? issuePath.map(String).join('.') : '<root>'

export const loadConfig = (configPath?: string): ServerConfig => {
  const configDir = resolveConfigDir(configPath)
  const fileConfigs = loadFileConfigs(configDir)
  const envConfig = loadEnvConfig()
  const merged = deepMerge.all([...fileConfigs, envConfig])

  const parsed = ServerConfigSchema.safeParse(merged)
  if (!parsed.success) {
    const issueSummary = parsed.error.issues
      .map(issue => `  - ${formatIssuePath(issue.path)}: ${issue.message}`)
      .join('\n')
    const missingFilesHint =
      fileConfigs.length === 0
        ? `\nNo .yaml/.yml/.json config files were found in ${configDir}. Create e.g. rctf.d/00-development.yaml (see README.md) or set RCTF_* environment variables.`
        : ''

    throw new Error(
      `Invalid rCTF configuration:\n${issueSummary}${missingFilesHint}`,
      { cause: parsed.error }
    )
  }

  return normalizeConfig(parsed.data)
}
