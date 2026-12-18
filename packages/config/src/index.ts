import { loadConfig } from './load'

export * from './env'
export * from './load'
export * from './loader'
export * from './normalize'
export * from './types'

export const config = loadConfig()
