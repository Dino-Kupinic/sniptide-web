import { describe, expect, test } from "bun:test"

import { isChunkLoadError, isChunkLoadEvent, reloadOnChunkError } from "./chunk-reload"

function memoryStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value)
    },
  }
}

describe("chunk load error detection", () => {
  test("matches Turbopack and dynamic import chunk errors", () => {
    const named = new Error("boom")
    named.name = "ChunkLoadError"
    expect(isChunkLoadError(named)).toBe(true)
    expect(
      isChunkLoadError(
        new Error(
          "Failed to load chunk /_site/_next/static/chunks/1gk6pfbsr67kq.js from module 64893",
        ),
      ),
    ).toBe(true)
    expect(isChunkLoadError("Failed to fetch dynamically imported module: /x.js")).toBe(true)
  })

  test("ignores unrelated errors", () => {
    expect(isChunkLoadError(new TypeError("Cannot read properties of undefined"))).toBe(false)
    expect(isChunkLoadError(null)).toBe(false)
  })

  test("matches PostHog exception events carrying a chunk load error", () => {
    expect(
      isChunkLoadEvent({
        event: "$exception",
        properties: {
          $exception_list: [
            {
              type: "ChunkLoadError",
              value:
                "Failed to load chunk /_site/_next/static/chunks/1gk6pfbsr67kq.js from module 64893",
            },
          ],
        },
      }),
    ).toBe(true)
    expect(
      isChunkLoadEvent({
        event: "$exception",
        properties: {
          $exception_list: [{ type: "Error", value: "Network request failed" }],
        },
      }),
    ).toBe(false)
  })
})

describe("chunk load reload recovery", () => {
  test("reloads once per path within the cooldown window", () => {
    const storage = memoryStorage()
    let reloads = 0
    const reload = () => {
      reloads++
    }
    const error = new Error(
      "Failed to load chunk /_site/_next/static/chunks/1gk6pfbsr67kq.js from module 64893",
    )

    expect(reloadOnChunkError(error, storage, "/pricing", reload, 1000)).toBe(true)
    expect(reloads).toBe(1)

    expect(reloadOnChunkError(error, storage, "/pricing", reload, 5000)).toBe(false)
    expect(reloads).toBe(1)

    expect(reloadOnChunkError(error, storage, "/blog", reload, 5000)).toBe(true)
    expect(reloads).toBe(2)

    expect(reloadOnChunkError(error, storage, "/blog", reload, 40_000)).toBe(true)
    expect(reloads).toBe(3)
  })

  test("does not reload when storage is missing or throws", () => {
    let reloads = 0
    const reload = () => {
      reloads++
    }
    const error = new Error("Failed to load chunk /_site/_next/static/chunks/a.js from module 1")

    expect(reloadOnChunkError(error, null, "/", reload)).toBe(false)
    expect(
      reloadOnChunkError(
        error,
        {
          getItem: () => null,
          setItem: () => {
            throw new Error("QuotaExceededError")
          },
        },
        "/",
        reload,
      ),
    ).toBe(false)
    expect(reloads).toBe(0)
  })
})
