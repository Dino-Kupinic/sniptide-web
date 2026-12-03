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

export async function composeUp(service: string) {
  await $`docker ${compose(service)} up -d --no-build`.quiet()
}

export async function composeDown(service: string) {
  await $`docker ${compose(service)} down -v --remove-orphans`.quiet().nothrow()
}

export async function composeExec(service: string, container: string, args: string[]) {
  return (await $`docker ${compose(service)} exec -T ${container} ${args}`.quiet()).text()
}

async function containerIds(service: string) {
  const out = await $`docker ${compose(service)} ps -q`.quiet().text()
  return out.split("\n").filter(Boolean)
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

// Resident memory of every container in the service, in MiB, as the kernel's cgroup reports it.
export async function memoryMiB(service: string) {
  const ids = await containerIds(service)
  if (ids.length === 0) return 0
  const out = await $`docker stats --no-stream --format ${"{{.MemUsage}}"} ${ids}`.quiet().text()
  let total = 0
  for (const line of out.split("\n").filter(Boolean)) {
    const used = line.split("/")[0]?.trim() ?? ""
    total += parseMemMiB(used)
  }
  return Math.round(total)
}

// Samples memory until `until` settles, and returns the highest reading.
export async function peakMemoryMiB(service: string, until: Promise<unknown>) {
  let peak = 0
  let done = false
  until.finally(() => {
    done = true
  })
  while (!done) {
    peak = Math.max(peak, await memoryMiB(service))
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
