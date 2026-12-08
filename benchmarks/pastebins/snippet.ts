// The one file every tool stores and serves. It is ordinary TypeScript of about 2 KB, the size of a
// typical shared snippet, and its function name is the marker the browser waits for, so a page
// counts as loaded only when the code itself is on screen.

export const FILE_NAME = "retry.ts"
export const MARKER = "retryWithBackoff"

export const SNIPPET = `// Retries an async call with exponential backoff and full jitter.
export interface RetryOptions {
  attempts?: number
  baseDelayMs?: number
  maxDelayMs?: number
  signal?: AbortSignal
  shouldRetry?: (error: unknown, attempt: number) => boolean
}

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason)
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer)
        reject(signal.reason)
      },
      { once: true },
    )
  })

export async function retryWithBackoff<T>(
  task: (attempt: number) => Promise<T>,
  options: RetryOptions = {},
): Promise<T> {
  const {
    attempts = 5,
    baseDelayMs = 200,
    maxDelayMs = 10_000,
    signal,
    shouldRetry = () => true,
  } = options

  let lastError: unknown
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await task(attempt)
    } catch (error) {
      lastError = error
      if (attempt === attempts || !shouldRetry(error, attempt)) break
      const ceiling = Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1))
      await sleep(Math.random() * ceiling, signal)
    }
  }
  throw lastError
}

// Example: fetch JSON, retrying only on network errors and 5xx responses.
export async function getJson<T>(url: string): Promise<T> {
  return retryWithBackoff(async () => {
    const response = await fetch(url)
    if (response.status >= 500) throw new Error(\`Server error \${response.status}\`)
    if (!response.ok) throw Object.assign(new Error("Client error"), { fatal: true })
    return (await response.json()) as T
  }, {
    shouldRetry: (error) => !(error as { fatal?: boolean }).fatal,
  })
}
`
