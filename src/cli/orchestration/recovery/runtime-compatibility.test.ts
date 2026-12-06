import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  resolveCompatibilityCliCommand,
  resolvePackagedWindowsCompatibilityCommand,
  withInvokedCliCommand
} from './runtime-compatibility'

const platform = process.platform
afterEach(() => {
  Object.defineProperty(process, 'platform', { value: platform })
  vi.unstubAllEnvs()
})

describe('resolvePackagedWindowsCompatibilityCommand', () => {
  it('accepts the packaged launcher path a shared tool process publishes', () => {
    vi.stubEnv('ORCA_WINDOWS_PACKAGED_CLI_LAUNCHER', '1')
    vi.stubEnv(
      'ORCA_CLI_COMMAND',
      'C:\\Users\\alice\\AppData\\Local\\Programs\\orca\\resources\\bin\\orca.exe'
    )
    expect(resolvePackagedWindowsCompatibilityCommand()).toBe('orca')
  })

  it('accepts a POSIX orca-ide path', () => {
    vi.stubEnv('ORCA_WINDOWS_PACKAGED_CLI_LAUNCHER', '1')
    vi.stubEnv('ORCA_CLI_COMMAND', '/opt/stably-orca/orca-ide')
    expect(resolvePackagedWindowsCompatibilityCommand()).toBe('orca-ide')
  })

  it('accepts mixed-case Windows executable basenames', () => {
    vi.stubEnv('ORCA_WINDOWS_PACKAGED_CLI_LAUNCHER', '1')
    vi.stubEnv('ORCA_CLI_COMMAND', 'C:\\Program Files\\Orca\\resources\\bin\\Orca.exe')
    expect(resolvePackagedWindowsCompatibilityCommand()).toBe('orca')
  })

  it('still refuses anything that is not the Orca launcher', () => {
    vi.stubEnv('ORCA_WINDOWS_PACKAGED_CLI_LAUNCHER', '1')
    vi.stubEnv('ORCA_CLI_COMMAND', 'C:\\Tools\\orca-dev.exe')
    expect(() => resolvePackagedWindowsCompatibilityCommand()).toThrow(
      'did not provide a valid resume command'
    )
  })
})

describe('resolveCompatibilityCliCommand', () => {
  it('names a dev launcher path as orca-dev', () => {
    vi.stubEnv('ORCA_CLI_COMMAND', '/home/alice/orca/out/orca-dev')
    expect(resolveCompatibilityCliCommand()).toBe('orca-dev')
  })
})

describe('withInvokedCliCommand', () => {
  const text = [
    'Run `orca worktree ps --json`, then orca status (see `orca serve`).',
    'Not commands: orcad, @orca/sdk, name:orca, orca://open, `orca-ide status`, "orca".'
  ].join('\n')

  it('names the Linux app launcher in command positions only', () => {
    Object.defineProperty(process, 'platform', { value: 'linux' })
    vi.stubEnv('ORCA_CLI_COMMAND', '/usr/bin/orca-ide')
    expect(withInvokedCliCommand(text)).toBe(
      [
        'Run `orca-ide worktree ps --json`, then orca-ide status (see `orca-ide serve`).',
        'Not commands: orcad, @orca/sdk, name:orca, orca://open, `orca-ide status`, "orca".'
      ].join('\n')
    )
  })

  it('rewrites only command positions when asked, so a value named orca stays', () => {
    Object.defineProperty(process, 'platform', { value: 'linux' })
    vi.stubEnv('ORCA_CLI_COMMAND', 'orca-ide')
    expect(
      withInvokedCliCommand(
        'Run `orca worktree show --repo orca --json` or (orca status), then orca ps',
        {
          commandPositionOnly: true
        }
      )
    ).toBe('Run `orca-ide worktree show --repo orca --json` or (orca-ide status), then orca ps')
  })

  it.each([
    ['macOS', 'darwin', 'orca-ide'],
    ['the Linux terminal shim', 'linux', '/home/me/.config/Orca/linux-orca-cli-shim/orca']
  ])('leaves the text unchanged on %s', (_name, linuxOrDarwin, command) => {
    Object.defineProperty(process, 'platform', { value: linuxOrDarwin })
    vi.stubEnv('ORCA_CLI_COMMAND', command)
    expect(withInvokedCliCommand(text)).toBe(text)
  })
})
