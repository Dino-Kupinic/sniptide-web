import { join } from "node:path"
import { $ } from "bun"

// Thin wrappers around the Docker CLI. Every service runs from its own compose file in services/,
// under its own project name, and is torn down with its volumes after each round.

export const servicesDir = join(import.meta.dir, "..", "services")

function compose(service: string) {
  return ["compose", "-p", `bench-${service}`, "-f", join(servicesDir, service, "compose.yml")]
}

export async function composeBuild(service: string) {
  await $`docker ${compose(service)} build --quiet`.quiet()
}

// Registries drop connections now and then, so a pull gets three attempts before the run fails.
export async function composePull(service: string) {
  for (let attempt = 1; ; attempt++) {
    const result = await $`docker ${compose(service)} pull --quiet --ignore-buildable`
      .quiet()
      .nothrow()
    if (result.exitCode === 0) return
    if (attempt === 3) throw new Error(`Pulling ${service} failed: ${result.stderr.toString()}`)
    await Bun.sleep(attempt * 5000)
  }
}

// Starts the whole service, or only the named containers. With `wait`, returns once those
// containers report healthy, which is how the runner times a database on its own.
export async function composeUp(service: string, containers: string[] = [], wait = false) {
  const flags = wait ? ["--wait"] : []
  await $`docker ${compose(service)} up -d --no-build ${flags} ${containers}`.quiet()
}

export async function composeDown(service: string) {
  await $`docker ${compose(service)} down -v --remove-orphans`.quiet().nothrow()
}

export async function composeExec(service: string, container: string, args: string[]) {
  return (await $`docker ${compose(service)} exec -T ${container} ${args}`.quiet()).text()
}

// Container ids of the service, keyed by the compose service name inside it (such as "app" or "db").
async function containers(service: string) {
  const out = await $`docker ${compose(service)} ps --format ${"{{.Service}} {{.ID}}"}`
    .quiet()
    .text()
  const result: Record<string, string> = {}
  for (const line of out.split("\n").filter(Boolean)) {
    const [name, id] = line.trim().split(/\s+/)
    if (name && id) result[name] = id
  }
  return result
}

const MEM_UNIT_BYTES: Record<string, number> = {
  B: 1,
  KB: 1_000,
  MB: 1_000_000,
  GB: 1_000_000_000,
  TB: 1_000_000_000_000,
  KiB: 1024,
  MiB: 1024 ** 2,
  GiB: 1024 ** 3,
  TiB: 1024 ** 4,
}

export function parseMemMiB(used: string) {
  const match = /([\d.]+)\s*(Ti?B|Gi?B|Mi?B|Ki?B|B)\b/.exec(used)
  if (!match) return 0
  const bytes = Number(match[1]) * (MEM_UNIT_BYTES[match[2] as string] ?? 0)
  return bytes / (1024 * 1024)
}

export interface Memory {
  // All containers of the service together, in MiB.
  total: number
  // Each container on its own, keyed by its compose service name.
  byContainer: Record<string, number>
}

// Resident memory of every container in the service, in MiB, as the kernel's cgroup reports it.
export async function memory(service: string): Promise<Memory> {
  const ids = await containers(service)
  const names = Object.keys(ids)
  if (names.length === 0) return { total: 0, byContainer: {} }
  const out =
    await $`docker stats --no-stream --format ${"{{.ID}} {{.MemUsage}}"} ${Object.values(ids)}`
      .quiet()
      .text()
  const byContainer: Record<string, number> = {}
  for (const line of out.split("\n").filter(Boolean)) {
    const [shortId, ...rest] = line.trim().split(/\s+/)
    if (!shortId) continue
    // `ps` and `stats` may print the same id at different lengths.
    const name = names.find((n) => {
      const id = ids[n] as string
      return id.startsWith(shortId) || shortId.startsWith(id)
    })
    if (!name) continue
    byContainer[name] = Math.round(parseMemMiB(rest.join(" ").split("/")[0] ?? ""))
  }
  const total = Object.values(byContainer).reduce((sum, v) => sum + v, 0)
  return { total, byContainer }
}

// Samples memory until `until` settles, and returns the highest reading for the whole service and
// for each container. A container's peak can fall at a different moment than the total's.
export async function peakMemory(service: string, until: Promise<unknown>): Promise<Memory> {
  const peak: Memory = { total: 0, byContainer: {} }
  let done = false
  until.finally(() => {
    done = true
  })
  while (!done) {
    const sample = await memory(service)
    peak.total = Math.max(peak.total, sample.total)
    for (const [name, value] of Object.entries(sample.byContainer)) {
      peak.byContainer[name] = Math.max(peak.byContainer[name] ?? 0, value)
    }
    await Bun.sleep(500)
  }
  return peak
}

export interface ImageInfo {
  image: string
  digest: string
  sizeMiB: number
}

export async function images(service: string): Promise<ImageInfo[]> {
  const out = await $`docker ${compose(service)} config --images`.quiet().text()
  const result: ImageInfo[] = []
  for (const image of out.split("\n").filter(Boolean)) {
    const inspect = JSON.parse(await $`docker image inspect ${image}`.quiet().text())[0]
    result.push({
      image,
      digest: inspect.RepoDigests?.[0] ?? inspect.Id,
      sizeMiB: Math.round(inspect.Size / 1024 / 1024),
    })
  }
  return result
}
