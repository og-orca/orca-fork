import { afterEach, expect, it, vi } from 'vitest'
import { formatAgentContextSummary } from './agent-context'

const platform = process.platform
afterEach(() => {
  Object.defineProperty(process, 'platform', { value: platform })
  vi.unstubAllEnvs()
})

const schema = { schemaVersion: 1, commandCount: 2, commands: [] }

it('names the invoked CLI in the agent-context summary', () => {
  Object.defineProperty(process, 'platform', { value: 'linux' })
  vi.stubEnv('ORCA_CLI_COMMAND', 'orca-ide')
  expect(formatAgentContextSummary(schema)).toContain('Run `orca-ide agent-context --json`')

  Object.defineProperty(process, 'platform', { value: 'darwin' })
  expect(formatAgentContextSummary(schema)).toContain('Run `orca agent-context --json`')
})
