import { afterEach, expect, it, vi } from 'vitest'
import { RuntimeClientError } from '../runtime/connection/types'
import { formatCliError, reportCliError } from './cli-error'

const platform = process.platform
afterEach(() => {
  Object.defineProperty(process, 'platform', { value: platform })
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const notFound = new RuntimeClientError('selector_not_found', 'No worktree matches nosuch.')
const context = { worktreeSelector: 'nosuch' }

function jsonNextSteps(): string[] {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  reportCliError(notFound, true, context)
  return JSON.parse(String(log.mock.calls[0][0])).error.data.nextSteps
}

it('names orca-ide in error next steps, text and JSON, on a Linux install', () => {
  Object.defineProperty(process, 'platform', { value: 'linux' })
  vi.stubEnv('ORCA_CLI_COMMAND', 'orca-ide')

  expect(formatCliError(notFound, context)).toContain('`orca-ide worktree ps --json`')
  expect(formatCliError(notFound, context)).not.toContain('`orca worktree')
  expect(jsonNextSteps().join('\n')).toContain('`orca-ide worktree ps --json`')

  const stale = new RuntimeClientError('terminal_handle_stale', 'Terminal handle is stale.')
  expect(
    formatCliError(stale, { commandPath: ['terminal', 'close'], remoteServerSelected: false })
  ).toContain('`orca-ide terminal list --environment <server>`')
})

it('keeps a value named orca in error next steps on Linux', () => {
  Object.defineProperty(process, 'platform', { value: 'linux' })
  vi.stubEnv('ORCA_CLI_COMMAND', 'orca-ide')
  const error = new RuntimeClientError('invalid_argument', 'Bad repo.', {
    nextSteps: ['Run `orca worktree show --repo orca --json`.']
  })
  expect(formatCliError(error)).toContain('`orca-ide worktree show --repo orca --json`')
})

it('keeps orca in error next steps on macOS and for the Linux terminal shim', () => {
  Object.defineProperty(process, 'platform', { value: 'darwin' })
  vi.stubEnv('ORCA_CLI_COMMAND', 'orca-ide')
  expect(formatCliError(notFound, context)).toContain('`orca worktree ps --json`')
  expect(jsonNextSteps().join('\n')).toContain('`orca worktree ps --json`')

  Object.defineProperty(process, 'platform', { value: 'linux' })
  vi.stubEnv('ORCA_CLI_COMMAND', '/home/me/.config/Orca/linux-orca-cli-shim/orca')
  expect(formatCliError(notFound, context)).toContain('`orca worktree ps --json`')
})
