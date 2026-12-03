import { describe, expect, test } from "bun:test"
import { median, percentile, summarize } from "./stats"

describe("percentile", () => {
  test("uses the nearest rank for percentiles and averages the two middle values for even medians", () => {
    const samples = [5, 1, 4, 2, 3]
    expect(median(samples)).toBe(3)
    expect(median([10, 20])).toBe(15)
    expect(percentile(samples, 95)).toBe(5)
    expect(percentile(samples, 1)).toBe(1)
  })

  test("returns NaN without samples", () => {
    expect(median([])).toBeNaN()
  })

  test("summarizes a sample without reordering the input", () => {
    const samples = [10, 30, 20]
    expect(summarize(samples)).toEqual({ n: 3, p50: 20, p95: 30, p99: 30, min: 10, max: 30 })
    expect(samples).toEqual([10, 30, 20])
  })
})
