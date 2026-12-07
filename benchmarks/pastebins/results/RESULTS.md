# Pastebin benchmark results

Run on 2026-12-07 on a 4-CPU AMD EPYC 7763 64-Core Processor (GitHub Actions 1000018207, GitHub-hosted runner (Azure, United States)). Each tool ran alone with CPUs 0,1 and 2 GiB of memory; the load generator and browser used the other CPUs. Figures are medians across 3 rounds. Commit 57e81a3, [workflow run 47819426434](https://github.com/Dino-Kupinic/sniptide-web/actions/runs/47819426434).

## Self-hosted, same machine

| Measure | Sniptide | PrivateBin | Opengist | MicroBin | Hastebin (haste-server fork) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Storage | PostgreSQL 18 | Flat files | SQLite + Git | JSON file | Flat files |
| Create a paste, median (ms) | 8.9 | 1.8 | 146.4 | 1.5 | 0.8 |
| Create a paste, p95 (ms) | 14.3 | 2 | 161.2 | 2.2 | 1.5 |
| Raw read, median (ms) | 3.44 | 1.07 | 5.4 | 1.35 | 0.65 |
| Raw read, p95 (ms) | 6.78 | 1.15 | 6.41 | 2.07 | 1.1 |
| Share page HTML, median (ms) | 21.4 | 1.7 | 17.2 | 1.9 | 0.5 |
| Raw reads per second at 32 concurrent | 512 | 1,714 | 287 | 854 | 4,843 |
| Share pages per second at 32 concurrent | 61 | 1,028 | 61 | 678 | 5,541 |
| Share page p99 under load (ms) | 871 | 38 | 829 | 78 | 8 |
| Code visible in a browser (ms) | 194 | 173 | 129 | 174 | 119 |
| Largest contentful paint (ms) | 170 | 126 | 158 | 68 | 134 |
| Share page transfer, cold cache (KiB) | 417 | 241 | 566 | 292 | 104 |
| Share page requests | 26 | 22 | 7 | 6 | 10 |
| Cold start to first response, whole stack (ms) | 5,660 | 1,413 | 504 | 301 | 504 |
| Cold start, app only (ms) | 2,746 | 1,413 | 504 | 301 | 504 |
| Memory at idle, whole stack (MiB) | 209 | 23 | 140 | 3 | 19 |
| Memory at idle, app only (MiB) | 166 | 23 | 140 | 3 | 19 |
| Peak memory under load, whole stack (MiB) | 365 | 27 | 140 | 5 | 38 |
| Peak memory under load, app only (MiB) | 274 | 27 | 140 | 5 | 38 |
| Image size, uncompressed with any database (MiB) | 197 | 44 | 47 | 48 | 73 |
| Errors under load | 0 % | 0 % | 0 % | 0 % (1/3 failed) | 0 % |

Sniptide runs PostgreSQL in a second container, while PrivateBin, Opengist, MicroBin and Hastebin (haste-server fork) keep their pastes in their own container, in files or an embedded database. Of Sniptide's 5,660 ms cold start, PostgreSQL took 2,828 ms to accept connections and the app took 2,746 ms after that, including its migrations. At idle, PostgreSQL used 43 MiB and the app 166 MiB. The whole-stack rows are what a self-hoster runs. The app-only rows leave the database server out, which is the closer comparison with a tool that embeds its storage, but Sniptide can't run without one.

- PrivateBin: Encrypts on the client before POST and returns encrypted JSON on raw read, which the reader decrypts itself.

Failed rounds:

- microbin: The socket connection was closed unexpectedly. For more information, pass `verbose: true` in the second argument to fetch()

Images:

- Sniptide: `postgres@sha256:0115267ab5a509022df9319c77be365cef335adb71556c75f60f5360ee247e71`
- Sniptide: `ghcr.io/dino-kupinic/sniptide@sha256:8c1b317892f82dd00bda7cb16290c08cd903b48b6c6abb78d6de7029befeb9f2`
- PrivateBin: `privatebin/nginx-fpm-alpine@sha256:3f05bdcf1b8926158ee68bc536d884d0e580dd238e90075d4ce88ef26d430a1b`
- Opengist: `ghcr.io/thomiceli/opengist@sha256:a6f90c5ce5f62b484e40646c84518fcb45b16da86e653913f7faef0f7f9509f0`
- MicroBin: `danielszabo99/microbin@sha256:6660e5ccad0d764fa3c0032464ffb8f4b4f28c92a2eb9e39202b94cdc5b68909`
- Hastebin (haste-server fork): `bench-hastebin@sha256:f83d5ba69ed4cf271858e4cd0ed628509aa88da828c76a1037540768088f7858`

## Hosted services, one network path

Loaded from GitHub-hosted runner (Azure, United States) on 2026-12-07, 5 loads per page in a fresh browser with its cache off. Each share page and raw URL was requested once before it was measured, so the CDN caches in front of each service were warm.

| Measure | Sniptide | GitHub Gist | Pastebin | Hastebin (Toptal) | Pastes.io |
| --- | ---: | ---: | ---: | ---: | ---: |
| New paste page, LCP (ms) | 192 | 428 | 492 | refused (403) | 628 |
| New paste page, transfer (KiB) | 743 | 964 | 1,925 | refused (403) | 921 |
| New paste page, status | 200 | 200 | 200 | 403 | 200 |
| Share page, code visible (ms) | 179 | 283 | 417 | no fixture | 239 |
| Share page, LCP (ms) | 240 | 316 | 436 | no fixture | 612 |
| Share page, transfer (KiB) | 534 | 903 | 1,807 | no fixture | 1,004 |
| Raw read, median (ms) | 11 | 2 | 15 | no fixture | refused (403) |
| Share page, CDN cache | HIT 5/5 | no header | DYNAMIC 5/5 | no fixture | HIT 5/5 |
| Raw read, CDN cache | HIT 20/20 | HIT 20/20 | HIT 20/20 | no fixture | BYPASS 20/20 |

Sniptide's and Pastes.io's share pages came from a CDN cache on every measured load. GitHub Gist's
share page sends no cache header and Pastebin's is marked `DYNAMIC`, so both render on their own
servers for each visit. Sniptide's edge cache keeps a public paste for 5 minutes, so the first visit
after that, or after an edit, goes to its origin server. A hosted-only pass about 20 minutes
earlier, in [workflow run 47819410008](https://github.com/Dino-Kupinic/sniptide-web/actions/runs/47819410008),
gave the same order: Sniptide showed the code after 133 ms and GitHub Gist after 253 ms.

Pastes.io answers the runner's raw requests with 403 while it serves the share page, so its raw
read has no figure. Toptal Hastebin refuses the runner with 403.
