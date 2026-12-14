import { describe, expect, test } from "bun:test"
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"

import { parseSemver, satisfiesMinVersion } from "./doctor.mjs"
import { runSetup } from "./setup.mjs"

describe("doctor version helpers", () => {
  test("parses and compares semver strings", () => {
    expect(parseSemver("v24.8.0")).toEqual([24, 8, 0])
    expect(parseSemver("1.3.13")).toEqual([1, 3, 13])
    expect(parseSemver("invalid")).toBeNull()
    expect(satisfiesMinVersion("v24.8.0", "24.0.0")).toBe(true)
    expect(satisfiesMinVersion("v22.0.0", "24.0.0")).toBe(false)
  })
})

describe("setup script", () => {
  test("copies .env.example to .env.local without overwriting existing files", () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "sniptide-web-setup-"))
    try {
      writeFileSync(path.join(dir, ".env.example"), "NEXT_PUBLIC_APP_URL=http://localhost:3000\n")

      expect(runSetup(dir, { check: true }).ok).toBe(false)

      const created = runSetup(dir)
      expect(created.ok).toBe(true)
      expect(created.actions).toEqual([{ file: ".env.local", status: "created" }])
      expect(readFileSync(path.join(dir, ".env.local"), "utf8")).toContain("localhost:3000")

      writeFileSync(path.join(dir, ".env.local"), "CUSTOM=1\n")
      const kept = runSetup(dir)
      expect(kept.ok).toBe(true)
      expect(kept.actions).toEqual([{ file: ".env.local", status: "kept" }])
      expect(readFileSync(path.join(dir, ".env.local"), "utf8")).toBe("CUSTOM=1\n")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
