import { afterEach, describe, expect, test } from "bun:test"

import { observeResize } from "./resize-observer"

const original = {
  Element: globalThis.Element,
  ResizeObserver: globalThis.ResizeObserver,
  requestAnimationFrame: globalThis.requestAnimationFrame,
  cancelAnimationFrame: globalThis.cancelAnimationFrame,
}

afterEach(() => {
  Object.assign(globalThis, original)
})

describe("observeResize", () => {
  test("defers and coalesces notifications into one animation frame and cancels on cleanup", () => {
    class FakeElement {}
    const observed: unknown[] = []
    let disconnected = false
    let notify: (() => void) | undefined
    const frames = new Map<number, () => void>()
    let nextId = 1

    Object.assign(globalThis, {
      Element: FakeElement,
      ResizeObserver: class {
        constructor(callback: () => void) {
          notify = callback
        }
        observe(target: unknown) {
          observed.push(target)
        }
        disconnect() {
          disconnected = true
        }
      },
      requestAnimationFrame: (callback: () => void) => {
        const id = nextId++
        frames.set(id, callback)
        return id
      },
      cancelAnimationFrame: (id: number) => {
        frames.delete(id)
      },
    })

    const first = new globalThis.Element()
    const second = new globalThis.Element()
    let calls = 0
    const stop = observeResize([first, null, second], () => {
      calls++
    })

    expect(observed).toEqual([first, second])
    notify?.()
    notify?.()
    expect(calls).toBe(0)
    expect(frames.size).toBe(1)

    for (const [id, run] of frames.entries()) {
      frames.delete(id)
      run()
    }
    expect(calls).toBe(1)

    notify?.()
    stop()
    expect(disconnected).toBe(true)
    expect(frames.size).toBe(0)
  })
})
