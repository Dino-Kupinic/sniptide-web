import { execFileSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

export function parseSemver(raw) {
  const match = String(raw ?? "").match(/(\d+)\.(\d+)\.(\d+)/)
  if (!match) return null
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

function compareSemver(a, b) {
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) return a[i] - b[i]
  }
  return 0
}

export function satisfiesMinVersion(actualRaw, minRaw) {
  const actual = parseSemver(actualRaw)
  const min = parseSemver(minRaw)
  if (!actual || !min) return false
  return compareSemver(actual, min) >= 0
}

function readCommandVersion(bin, args = ["--version"]) {
  try {
    return execFileSync(bin, args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 3000,
    }).trim()
  } catch {
    return null
  }
}

function runDoctor(rootDir) {
  const pkg = JSON.parse(readFileSync(path.join(rootDir, "package.json"), "utf8"))
  const checks = []

  const expectedBun = pkg.packageManager?.replace(/^bun@/, "") ?? "1.0.0"
  const actualBun = typeof Bun !== "undefined" ? Bun.version : readCommandVersion("bun")
  if (!actualBun) {
    checks.push({ name: "bun", status: "fail", detail: "bun not found on PATH" })
  } else if (!satisfiesMinVersion(actualBun, expectedBun)) {
    checks.push({
      name: "bun",
      status: "warn",
      detail: `found ${actualBun}, package.json expects bun@${expectedBun}`,
    })
  } else {
    checks.push({ name: "bun", status: "pass", detail: actualBun })
  }

  const expectedNode = (pkg.engines?.node ?? ">=24.0.0").replace(/^>=/, "")
  const normalizedMinNode = expectedNode.includes(".") ? expectedNode : `${expectedNode}.0.0`
  const actualNode = readCommandVersion("node")
  if (!actualNode) {
    checks.push({ name: "node", status: "fail", detail: "node not found on PATH" })
  } else if (!satisfiesMinVersion(actualNode, normalizedMinNode)) {
    checks.push({
      name: "node",
      status: "fail",
      detail: `found ${actualNode}, requires >=${normalizedMinNode}`,
    })
  } else {
    checks.push({ name: "node", status: "pass", detail: actualNode })
  }

  const envLocalPath = path.join(rootDir, ".env.local")
  checks.push({
    name: ".env.local",
    status: existsSync(envLocalPath) ? "pass" : "warn",
    detail: existsSync(envLocalPath)
      ? "present"
      : "missing (run `bun run setup` to point local links at localhost:3000)",
  })

  const uiPkg = path.join(rootDir, "node_modules/@sniptide/ui/package.json")
  checks.push({
    name: "@sniptide/ui",
    status: existsSync(uiPkg) ? "pass" : "fail",
    detail: existsSync(uiPkg)
      ? JSON.parse(readFileSync(uiPkg, "utf8")).version
      : "not installed (run `bun install`)",
  })

  const graphifyBin = readCommandVersion("graphify", ["--version"])
  if (graphifyBin) {
    const graphFile = path.join(rootDir, "graphify-out/graph.json")
    checks.push({
      name: "graphify",
      status: existsSync(graphFile) ? "pass" : "warn",
      detail: existsSync(graphFile)
        ? "graphify-out/graph.json present"
        : "graphify installed but graphify-out/graph.json is missing (run `graphify update .`)",
    })
  }

  const ok = checks.every((check) => check.status !== "fail")
  return { ok, checks }
}

if (import.meta.main) {
  const json = process.argv.includes("--json")
  const rootDir = path.resolve(import.meta.dirname, "..")
  const result = runDoctor(rootDir)

  if (json) {
    console.log(JSON.stringify(result, null, 2))
  } else {
    const icons = { pass: "PASS", warn: "WARN", fail: "FAIL" }
    for (const check of result.checks) {
      console.log(`[${icons[check.status]}] ${check.name}: ${check.detail}`)
    }
  }
  process.exit(result.ok ? 0 : 1)
}
