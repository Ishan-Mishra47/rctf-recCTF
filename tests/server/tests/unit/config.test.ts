import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, test } from 'bun:test'
import {
  getEnvBoolean,
  getEnvInteger,
  getEnvString,
} from '../../../../packages/config/src/env'
import { loadConfig } from '../../../../packages/config/src/load'

const VALID_MINIMAL_YAML = `
ctfName: Test CTF
origin: http://127.0.0.1:8080
tokenKey: AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=
startTime: 0
endTime: 99999999999999
database:
  sql: postgres://rctf:DO_NOT_USE_ME@127.0.0.1:5432/rctf
  redis: redis://:DO_NOT_USE_ME@127.0.0.1:6379
`

const tempDirs: string[] = []
const touchedEnvKeys = new Set<string>()
const savedEnv = new Map<string, string | undefined>()

const makeTempDir = (): string => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'rctf-config-test-'))
  tempDirs.push(dir)
  return dir
}

const setEnv = (key: string, value: string | undefined) => {
  if (!touchedEnvKeys.has(key)) {
    savedEnv.set(key, process.env[key])
    touchedEnvKeys.add(key)
  }
  if (value === undefined) {
    delete process.env[key]
  } else {
    process.env[key] = value
  }
}

afterEach(() => {
  for (const key of touchedEnvKeys) {
    const prev = savedEnv.get(key)
    if (prev === undefined) {
      delete process.env[key]
    } else {
      process.env[key] = prev
    }
  }
  touchedEnvKeys.clear()
  savedEnv.clear()

  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!
    rmSync(dir, { recursive: true, force: true })
  }
})

describe('config env helpers', () => {
  test('getEnvInteger parses valid integers and ignores empty/whitespace values', () => {
    setEnv('RCTF_TEST_INT', undefined)
    expect(getEnvInteger('RCTF_TEST_INT')).toBeUndefined()

    setEnv('RCTF_TEST_INT', '')
    expect(getEnvInteger('RCTF_TEST_INT')).toBeUndefined()

    setEnv('RCTF_TEST_INT', '   ')
    expect(getEnvInteger('RCTF_TEST_INT')).toBeUndefined()

    setEnv('RCTF_TEST_INT', ' 99999999999999 ')
    expect(getEnvInteger('RCTF_TEST_INT')).toBe(99999999999999)

    setEnv('RCTF_TEST_INT', '-1')
    expect(getEnvInteger('RCTF_TEST_INT')).toBe(-1)
  })

  test('getEnvInteger throws descriptive errors instead of returning NaN', () => {
    setEnv('RCTF_TEST_INT', 'not-a-number')
    expect(() => getEnvInteger('RCTF_TEST_INT')).toThrow('RCTF_TEST_INT')

    setEnv('RCTF_TEST_INT', '123abc')
    expect(() => getEnvInteger('RCTF_TEST_INT')).toThrow('RCTF_TEST_INT')

    setEnv('RCTF_TEST_INT', '99999999999999999999')
    expect(() => getEnvInteger('RCTF_TEST_INT')).toThrow('RCTF_TEST_INT')
  })

  test('getEnvBoolean and getEnvString treat empty values as undefined', () => {
    setEnv('RCTF_TEST_BOOL', '   ')
    expect(getEnvBoolean('RCTF_TEST_BOOL')).toBeUndefined()

    setEnv('RCTF_TEST_BOOL', 'YES')
    expect(getEnvBoolean('RCTF_TEST_BOOL')).toBe(true)

    setEnv('RCTF_TEST_BOOL', 'false')
    expect(getEnvBoolean('RCTF_TEST_BOOL')).toBe(false)

    setEnv('RCTF_TEST_STR', '')
    expect(getEnvString('RCTF_TEST_STR')).toBeUndefined()

    setEnv('RCTF_TEST_STR', 'value')
    expect(getEnvString('RCTF_TEST_STR')).toBe('value')
  })
})

describe('loadConfig', () => {
  test('loads valid YAML config and ignores empty/comment-only YAML layers', () => {
    const dir = makeTempDir()
    writeFileSync(path.join(dir, '.gitignore'), '*\n!.gitignore\n')
    writeFileSync(path.join(dir, '00-empty.yaml'), '# comment only\n')
    writeFileSync(path.join(dir, '01-base.yaml'), VALID_MINIMAL_YAML)

    const loaded = loadConfig(dir)
    expect(loaded.ctfName).toBe('Test CTF')
    expect(loaded.origin).toBe('http://127.0.0.1:8080')
    expect(loaded.endTime).toBe(99999999999999)
  })

  test('throws actionable error mentioning config dir when no config files exist', () => {
    const dir = makeTempDir()
    writeFileSync(path.join(dir, '.gitignore'), '*\n!.gitignore\n')

    setEnv('RCTF_NAME', undefined)
    setEnv('RCTF_ORIGIN', undefined)
    setEnv('RCTF_TOKEN_KEY', undefined)
    setEnv('RCTF_START_TIME', undefined)
    setEnv('RCTF_END_TIME', undefined)
    setEnv('RCTF_DATABASE_URL', undefined)

    let caught: unknown
    try {
      loadConfig(dir)
    } catch (err) {
      caught = err
    }

    expect(caught).toBeInstanceOf(Error)
    const message = (caught as Error).message
    expect(message).toContain('Invalid rCTF configuration')
    expect(message).toContain('endTime')
    expect(message).toContain(dir)
    expect(message).toContain('00-development.yaml')
  })

  test('throws file-attributed errors for malformed or non-object config files', () => {
    const dir = makeTempDir()
    const badPath = path.join(dir, '00-bad.json')
    writeFileSync(badPath, '[1, 2, 3]')
    expect(() => loadConfig(dir)).toThrow(badPath)

    const syntaxPath = path.join(dir, '00-bad.json')
    writeFileSync(syntaxPath, '{bad json')
    expect(() => loadConfig(dir)).toThrow(syntaxPath)
  })
})
