# Pastebin benchmark results

Run on 2026-12-03 on a 4-CPU AMD EPYC 7763 64-Core Processor (GitHub Actions 1000017480, GitHub-hosted runner (Azure, United States)). Each tool ran alone with CPUs 0,1 and 2 GiB of memory; the load generator and browser used the other CPUs. Figures are medians across 3 rounds. Commit 90f3513, [workflow run 47187825947](https://github.com/Dino-Kupinic/sniptide-web/actions/runs/47187825947).

## Self-hosted, same machine

| Measure | Sniptide | PrivateBin | Opengist | MicroBin | Hastebin (haste-server fork) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Create a paste, median (ms) | 9.4 | 15.4 | 156.9 | 1.4 | 0.8 |
| Create a paste, p95 (ms) | 14.5 | 16.2 | 171.2 | 2 | 1.6 |
| Raw read, median (ms) | 3.5 | 1.1 | 5.62 | 1.25 | 0.67 |
| Raw read, p95 (ms) | 7.07 | 1.54 | 7 | 1.66 | 1.35 |
| Share page HTML, median (ms) | 23.4 | 1.7 | 18.6 | 1.4 | 0.5 |
| Raw reads per second at 32 concurrent | 484 | 1,670 | 276 | 887 | 4,747 |
| Share pages per second at 32 concurrent | 62 | 996 | 60 | 692 | 5,387 |
| Share page p99 under load (ms) | 869 | 39 | 875 | 74 | 8 |
| Code visible in a browser (ms) | 201 | 181 | 130 | 168 | 126 |
| Largest contentful paint (ms) | 172 | 124 | 164 | 68 | 144 |
| Share page transfer, cold cache (KiB) | 416 | 241 | 566 | 292 | 104 |
| Share page requests | 26 | 22 | 7 | 6 | 10 |
| Cold start to first response (ms) | 4,966 | 1,339 | 516 | 315 | 518 |
| Memory at idle (MiB) | 247 | 23 | 143 | 3 | 19 |
| Peak memory under load (MiB) | 409 | 26 | 67 | 5 | 37 |
| Image size, with any database (MiB) | 197 | 44 | 47 | 48 | 73 |
| Errors under load | 0 % | 0 % | 0 % | 0 % | 0 % |

- PrivateBin: Returns the encrypted paste as JSON, which the reader decrypts itself.

Failed rounds:

- microbin: The socket connection was closed unexpectedly. For more information, pass `verbose: true` in the second argument to fetch()

Images:

- Sniptide: `ghcr.io/dino-kupinic/sniptide@sha256:73c995347a50fd8114e18af1eda4f36e3ca8aaf3eb7298790ebca6a969a37f3f`
- Sniptide: `postgres@sha256:0115267ab5a509022df9319c77be365cef335adb71556c75f60f5360ee247e71`
- PrivateBin: `privatebin/nginx-fpm-alpine@sha256:b8b887c1cbe43138a3279f67df2e8db41b29b6a59cc93ea2d754d9eeff7ff97d`
- Opengist: `ghcr.io/thomiceli/opengist@sha256:a6f90c5ce5f62b484e40646c84518fcb45b16da86e653913f7faef0f7f9509f0`
- MicroBin: `danielszabo99/microbin@sha256:6660e5ccad0d764fa3c0032464ffb8f4b4f28c92a2eb9e39202b94cdc5b68909`
- Hastebin (haste-server fork): `bench-hastebin@sha256:e0dc82f0ac0f7a7b8690a0ce3054056b727057345d8885a2098de182e8a620ec`

## Hosted services, one network path

Loaded from GitHub-hosted runner (Azure, United States) on 2026-12-03, 5 cold loads per page, in the same workflow run.

| Measure | Sniptide | GitHub Gist | Pastebin | Hastebin (Toptal) | Pastes.io |
| --- | ---: | ---: | ---: | ---: | ---: |
| New paste page, LCP (ms) | 632 | 324 | 624 | refused (403) | 1,584 |
| New paste page, transfer (KiB) | 739 | 1,297 | 1,740 | refused (403) | 950 |
| New paste page, status | 200 | 200 | 200 | 403 | 200 |
| Share page, code visible (ms) | 501 | 234 | 392 | no fixture | 386 |
| Share page, LCP (ms) | 556 | 264 | 448 | no fixture | 1,096 |
| Share page, transfer (KiB) | 529 | 899 | 1,640 | no fixture | 1,016 |
| Raw read, median (ms) | 21 | 7 | 16 | no fixture | refused (403) |

##[group]Run actions/upload-artifact@v4
with:
  name: pastebin-benchmark
  path: benchmarks/pastebins/results/
  if-no-files-found: warn
  compression-level: 6
  overwrite: false
  include-hidden-files: false

This run used a slower runner CPU than the previous one, so its absolute figures are not
comparable with earlier runs. Compare tools within one run instead.

MicroBin closed the connection in one round, which it also did in an earlier run. Its figures are
the medians of the rounds that finished.

Pastes.io answers the runner's raw requests with 403 while it serves the share page, so its raw
read has no figure. GitHub Gist and Pastebin serve raw text from a CDN cache near the runner.
app.sniptide.com marks public raw responses and share pages for its edge cache with
`x-sniptide-edge: 1`, but Cloudflare answered every request during this run with
`cf-cache-status: BYPASS`, so Sniptide's raw read and share page still came from its origin server.
