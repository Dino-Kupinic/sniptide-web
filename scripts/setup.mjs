import { copyFileSync, existsSync } from "node:fs"
import path from "node:path"

export function runSetup(rootDir, { dryRun = false, check = false } = {}) {
  const examplePath = path.join(rootDir, ".env.example")
  const localPath = path.join(rootDir, ".env.local")

  if (existsSync(localPath)) {
    return { ok: true, actions: [{ file: ".env.local", status: "kept" }] }
  }
  if (!existsSync(examplePath)) {
    return {
      ok: false,
      actions: [{ file: ".env.local", status: "error", detail: ".env.example missing" }],
    }
  }
  if (!dryRun && !check) {
    copyFileSync(examplePath, localPath)
  }
  return {
    ok: !check,
    actions: [{ file: ".env.local", status: check ? "missing" : "created" }],
  }
}

if (import.meta.main) {
  const dryRun = process.argv.includes("--dry-run")
  const check = process.argv.includes("--check")
  const rootDir = path.resolve(import.meta.dirname, "..")
  const result = runSetup(rootDir, { dryRun, check })

  for (const action of result.actions) {
    const suffix = action.detail ? ` (${action.detail})` : ""
    console.log(`${action.status.toUpperCase()}: ${action.file}${suffix}`)
  }

  if (result.ok && !check && !dryRun) {
    console.log("Next: run `bun dev` to start the site on http://localhost:3001.")
  }
  process.exit(result.ok ? 0 : 1)
}
