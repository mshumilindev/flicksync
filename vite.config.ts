import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { fileURLToPath, URL } from 'node:url'

const execFileAsync = promisify(execFile)

const normalizeWhitespace = (value: string) => value.trim().replace(/\s+/g, ' ')

const relativePath = (filePath: string) =>
  filePath
    .replace(`${process.cwd()}/`, '')
    .replaceAll('\\', '/')

const createProjectDiagnosticsPlugin = (): Plugin => {
  let cachedPayload: string | null = null
  let cachedAt = 0
  let pending: Promise<string> | null = null

  const buildInsights = (
    entries: Array<{
      source: 'eslint' | 'typescript'
      severity: 'error' | 'warning'
      ruleId?: string | null
      code?: string | null
      message: string
    }>,
  ) => {
    const messages = entries.map((entry) => `${entry.ruleId ?? entry.code ?? ''} ${entry.message}`.toLowerCase())
    const insights: string[] = []

    if (messages.some((message) => message.includes('react-hooks/rules-of-hooks'))) {
      insights.push('Hook order risk detected. One or more components call hooks conditionally.')
    }

    if (messages.some((message) => message.includes('no-unused-vars'))) {
      insights.push('Dead code exists. Some variables or imports are declared but never used.')
    }

    if (messages.some((message) => message.includes('cannot find name') || message.includes('does not exist on type'))) {
      insights.push('Type coverage has gaps. Some code paths reference missing names or invalid properties.')
    }

    if (
      messages.some(
        (message) =>
          message.includes('is possibly') ||
          message.includes('possibly undefined') ||
          message.includes('possibly null'),
      )
    ) {
      insights.push('Nullability risk detected. Some code reads data before it is guaranteed to exist.')
    }

    if (
      messages.some(
        (message) =>
          message.includes('exhaustive-deps') ||
          message.includes('dependency') ||
          message.includes('dependencies'),
      )
    ) {
      insights.push('Effect or memo dependencies need review. State can drift from what the UI shows.')
    }

    return insights.slice(0, 5)
  }

  const collectDiagnostics = async () => {
    const now = Date.now()
    if (cachedPayload && now - cachedAt < 8000) {
      return cachedPayload
    }

    if (pending) {
      return pending
    }

    pending = (async () => {
      const entries: Array<{
        id: string
        source: 'eslint' | 'typescript'
        severity: 'error' | 'warning'
        filePath: string
        line: number
        column: number
        ruleId?: string | null
        code?: string | null
        message: string
      }> = []

      let failed = false

      try {
        const eslintResult = await execFileAsync(process.execPath, ['./node_modules/eslint/bin/eslint.js', '.', '--format', 'json'], {
          cwd: process.cwd(),
          maxBuffer: 1024 * 1024 * 8,
        }).catch((error: { stdout?: string }) => ({
          stdout: error.stdout ?? '[]',
        }))

        const eslintOutput = JSON.parse(eslintResult.stdout || '[]') as Array<{
          filePath: string
          messages: Array<{
            ruleId?: string | null
            severity: number
            message: string
            line?: number
            column?: number
          }>
        }>

        eslintOutput.forEach((file) => {
          file.messages.forEach((message, index) => {
            entries.push({
              id: `eslint:${file.filePath}:${message.line ?? 0}:${message.column ?? 0}:${index}`,
              source: 'eslint',
              severity: message.severity === 2 ? 'error' : 'warning',
              filePath: relativePath(file.filePath),
              line: message.line ?? 0,
              column: message.column ?? 0,
              ruleId: message.ruleId ?? null,
              code: null,
              message: normalizeWhitespace(message.message),
            })
          })
        })
      } catch {
        failed = true
      }

      try {
        const tscResult = await execFileAsync(
          process.execPath,
          ['./node_modules/typescript/bin/tsc', '-p', 'tsconfig.app.json', '--noEmit', '--pretty', 'false'],
          {
            cwd: process.cwd(),
            maxBuffer: 1024 * 1024 * 8,
          },
        ).catch((error: { stdout?: string; stderr?: string }) => ({
          stdout: error.stdout ?? '',
          stderr: error.stderr ?? '',
        }))

        const tscLines = `${tscResult.stdout ?? ''}\n${tscResult.stderr ?? ''}`
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)

        tscLines.forEach((line, index) => {
          const match = line.match(/^(.*)\((\d+),(\d+)\): error TS(\d+): (.*)$/)

          if (!match) {
            return
          }

          entries.push({
            id: `typescript:${index}:${match[1]}:${match[2]}:${match[3]}`,
            source: 'typescript',
            severity: 'error',
            filePath: relativePath(match[1]),
            line: Number(match[2]),
            column: Number(match[3]),
            ruleId: null,
            code: `TS${match[4]}`,
            message: normalizeWhitespace(match[5]),
          })
        })
      } catch {
        failed = true
      }

      const errors = entries.filter((entry) => entry.severity === 'error').length
      const warnings = entries.filter((entry) => entry.severity === 'warning').length
      const payload = JSON.stringify({
        generatedAt: Date.now(),
        status: failed ? 'failed' : entries.length > 0 ? 'issues' : 'ok',
        counts: {
          total: entries.length,
          errors,
          warnings,
        },
        insights: buildInsights(entries),
        entries: entries.slice(0, 120),
      })

      cachedPayload = payload
      cachedAt = Date.now()
      pending = null
      return payload
    })()

    return pending
  }

  return {
    name: 'flicksync-project-diagnostics',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__flicksync/dev-diagnostics', async (_req, res) => {
        try {
          const payload = await collectDiagnostics()
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(payload)
        } catch {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(
            JSON.stringify({
              generatedAt: Date.now(),
              status: 'failed',
              counts: {
                total: 0,
                errors: 0,
                warnings: 0,
              },
              insights: ['Project diagnostics could not be generated.'],
              entries: [],
            }),
          )
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), createProjectDiagnosticsPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) {
            return
          }

          if (id.includes('@mui/')) {
            return 'mui'
          }

          if (id.includes('@tanstack/')) {
            return 'tanstack'
          }

          if (id.includes('firebase/')) {
            return 'firebase'
          }

          if (id.includes('i18next') || id.includes('react-i18next')) {
            return 'i18n'
          }

          return 'vendor'
        },
      },
    },
  },
})
