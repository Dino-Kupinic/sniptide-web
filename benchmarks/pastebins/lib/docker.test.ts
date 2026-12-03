import { describe, expect, test } from "bun:test"
import { parseMemMiB } from "./docker"

describe("parseMemMiB", () => {
  test("parses binary and decimal docker stats memory units", () => {
    expect(parseMemMiB("512B")).toBeCloseTo(512 / (1024 * 1024), 6)
    expect(parseMemMiB("512KiB")).toBeCloseTo(0.5, 6)
    expect(parseMemMiB("247.5MiB")).toBeCloseTo(247.5, 6)
    expect(parseMemMiB("1.5GiB")).toBeCloseTo(1536, 6)
    expect(parseMemMiB("1TiB")).toBeCloseTo(1024 * 1024, 6)
    expect(parseMemMiB("100MB")).toBeCloseTo(100_000_000 / (1024 * 1024), 4)
  })
})
