#!/usr/bin/env bash
# Runs the whole benchmark on this machine: installs the dependencies and the browser, measures the
# self-hosted tools and the hosted services, and writes results/RESULTS.md. Extra arguments go to
# the self-hosted part, such as --quick or --only sniptide,microbin.
#
# The tools run on the first half of the CPUs and the load generator and browser on the other half,
# as in the GitHub workflow, so measuring never takes CPU time from the server being measured.
set -euo pipefail
cd "$(dirname "$0")"

for tool in docker bun; do
  if ! command -v "$tool" >/dev/null; then
    echo "bench.sh needs $tool on the PATH." >&2
    exit 1
  fi
done

cpus=$(getconf _NPROCESSORS_ONLN)
if [ "$cpus" -lt 4 ]; then
  echo "bench.sh needs at least 4 CPUs, two for the tool and two for the load generator; this machine has $cpus." >&2
  exit 1
fi
half=$((cpus / 2))
export BENCH_SERVER_CPUS
BENCH_SERVER_CPUS=$(seq -s, 0 $((half - 1)))
client_cpus=$(seq -s, "$half" $((cpus - 1)))

# taskset pins the load generator to its CPUs on Linux. Elsewhere it runs unpinned, which makes the
# self-hosted figures less comparable with the published ones.
pin=()
if command -v taskset >/dev/null; then
  pin=(taskset -c "$client_cpus")
else
  echo "taskset not found, so the load generator shares CPUs with the tools." >&2
fi

bun install --frozen-lockfile
bunx playwright install chromium

"${pin[@]}" bun run.ts "$@"
"${pin[@]}" bun hosted.ts
bun report.ts
echo "Results are in results/RESULTS.md, with the raw numbers in results/selfhost.json and results/hosted.json."
