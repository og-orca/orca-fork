import type { RuntimeRpcFailure } from '../../shared/remote-runtime/rpc/runtime-rpc-envelope'
import { withInvokedCliCommand } from '../orchestration/recovery/runtime-compatibility'

const COMMAND_POSITION_ONLY = { commandPositionOnly: true }

// Steps are written as `orca ...`; the Linux app CLI is `orca-ide`, so name the invoked one.
export function nextStepLines(steps: readonly string[]): string {
  return steps
    .map((step) => `Next step: ${withInvokedCliCommand(step, COMMAND_POSITION_ONLY)}`)
    .join('\n')
}

export function withInvokedNextSteps(response: RuntimeRpcFailure): RuntimeRpcFailure {
  const data = response.error.data
  if (
    !data ||
    typeof data !== 'object' ||
    !('nextSteps' in data) ||
    !Array.isArray(data.nextSteps)
  ) {
    return response
  }
  return {
    ...response,
    error: {
      ...response.error,
      data: {
        ...data,
        nextSteps: data.nextSteps.map((step: unknown) =>
          typeof step === 'string' ? withInvokedCliCommand(step, COMMAND_POSITION_ONLY) : step
        )
      }
    }
  }
}
