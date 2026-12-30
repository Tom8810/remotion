import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const MAX_OUTPUT_BYTES = 1024 ** 3
const ERROR_LINES = 40

type Output = { readonly stdout: Buffer; readonly stderr: string }

/** コマンドを実行する。失敗したら、出力の最後の部分を付けて例外を投げる。 */
export const run = (
  root: string,
  command: string,
  args: readonly string[],
): Output => {
  const result = spawnSync(command, args, {
    cwd: root,
    maxBuffer: MAX_OUTPUT_BYTES,
  })
  if (result.error) {
    throw new Error(`${command} を実行できません: ${result.error.message}`, {
      cause: result.error,
    })
  }
  const stderr = result.stderr.toString()
  if (result.status !== 0) {
    const lines = `${result.stdout.toString()}\n${stderr}`.trim().split('\n')
    const omitted = lines.length - ERROR_LINES
    throw new Error(
      [
        `${command} ${args.slice(0, 2).join(' ')} が失敗しました`,
        ...(omitted > 0 ? [`（先頭の ${omitted} 行は省略）`] : []),
        ...lines.slice(-ERROR_LINES),
      ].join('\n'),
    )
  }
  return { stdout: result.stdout, stderr }
}

export const runRemotion = (root: string, args: readonly string[]): Output =>
  run(root, join(root, 'node_modules/.bin/remotion'), [...args, '--log=error'])

/** スクリプト全体を包む。例外は文章にして出し、終了コード 1 で終える。 */
export const runMain = async (main: () => Promise<void>): Promise<void> => {
  try {
    await main()
  } catch (error) {
    process.stderr.write(
      `エラー: ${error instanceof Error ? error.message : String(error)}\n`,
    )
    process.exitCode = 1
  }
}
