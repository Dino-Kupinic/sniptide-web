const storageKey = "sniptide_chunk_reload"
const cooldownMs = 30_000

const chunkMessage =
  /(?:Failed to load chunk|Loading chunk|Loading CSS chunk|Failed to fetch dynamically imported module)/

let installed = false
let reloading = false

export function isChunkLoadError(error: unknown): boolean {
  if (typeof error === "string") return chunkMessage.test(error)
  if (!error || typeof error !== "object") return false
  const record = error as { name?: unknown; message?: unknown }
  if (record.name === "ChunkLoadError") return true
  return typeof record.message === "string" && chunkMessage.test(record.message)
}

export function isReloadingForChunk() {
  return reloading
}

export function isChunkLoadEvent(event: { event?: string; properties?: Record<string, unknown> }) {
  if (event.event !== "$exception") return false
  const list = event.properties?.$exception_list
  if (!Array.isArray(list)) return false
  return list.some((entry) => {
    if (!entry || typeof entry !== "object") return false
    const record = entry as { type?: unknown; value?: unknown }
    return isChunkLoadError({ name: record.type, message: record.value })
  })
}

export function reloadOnChunkError(
  error: unknown,
  storage: Pick<Storage, "getItem" | "setItem"> | null,
  key: string,
  reload: () => void,
  now = Date.now(),
): boolean {
  if (!isChunkLoadError(error) || !storage) return false
  try {
    const raw = storage.getItem(storageKey)
    if (raw) {
      const parsed = JSON.parse(raw) as { key?: unknown; at?: unknown }
      if (parsed.key === key && typeof parsed.at === "number" && now - parsed.at < cooldownMs) {
        return false
      }
    }
    storage.setItem(storageKey, JSON.stringify({ key, at: now }))
  } catch {
    return false
  }
  reload()
  return true
}

export function installChunkReload() {
  if (installed) return
  installed = true
  let storage: Storage | null = null
  try {
    storage = window.sessionStorage
  } catch {
    return
  }
  const handle = (error: unknown, event: Event) => {
    const key = `${window.location.pathname}${window.location.search}`
    if (
      reloadOnChunkError(error, storage, key, () => {
        reloading = true
        window.location.reload()
      })
    ) {
      event.preventDefault()
    }
  }
  window.addEventListener("error", (event) => handle(event.error ?? event.message, event))
  window.addEventListener("unhandledrejection", (event) => handle(event.reason, event))
}
