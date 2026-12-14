# Pastebin benchmark results

Run on 2026-12-13 on a 4-CPU Intel(R) Xeon(R) 6975P-C (GitHub Actions 1000020109, GitHub-hosted runner (Azure, United States)). Each tool ran alone with CPUs 0,1 and 2 GiB of memory; the load generator and browser used the other CPUs. Figures are medians across 3 rounds. Commit 7c657fb, [workflow run 49146200074](https://github.com/Dino-Kupinic/sniptide-web/actions/runs/49146200074).

## Self-hosted, same machine

| Measure | Sniptide | PrivateBin | Opengist | MicroBin | Hastebin |
| --- | ---: | ---: | ---: | ---: | ---: |
| Storage | PostgreSQL 18 | Flat files | SQLite + Git | JSON file | Flat files |
| Create a paste, median (ms) | 4.8 | 1.2 | 77.1 | 0.8 | 0.6 |
| Create a paste, p95 (ms) | 10 | 1.7 | 81.9 | 1.4 | 1.2 |
| Raw read, median (ms) | 1.24 | 0.68 | 2.81 | 0.73 | 0.48 |
| Raw read, p95 (ms) | 4.33 | 0.81 | 3.22 | 0.86 | 0.84 |
| Share page HTML, median (ms) | 13.7 | 1.1 | 11.9 | 0.9 | 0.3 |
| Raw reads per second at 32 concurrent | 6,388 | 3,403 | 654 | 1,790 | 13,832 |
| Share pages per second at 32 concurrent | 3,730 | 1,875 | 148 | 1,475 | 18,042 |
| Share page p99 under load (ms) | 46 | 23 | 375 | 33 | 3 |
| Code visible in a browser (ms) | 109 | 117 | 86 | 109 | 106 |
| Largest contentful paint (ms) | 112 | 86 | 104 | 44 | 118 |
| Share page transfer, cold cache (KiB) | 369 | 241 | 566 | 292 | 104 |
| Share page requests | 23 | 22 | 7 | 6 | 10 |
| Cold start to first response, whole stack (ms) | 3,251 | 1,202 | 282 | 182 | 285 |
| Cold start, app only (ms) | 1,555 | 1,202 | 282 | 182 | 285 |
| Memory at idle, whole stack (MiB) | 212 | 23 | 138 | 3 | 19 |
| Memory at idle, app only (MiB) | 167 | 23 | 138 | 3 | 19 |
| Peak memory under load, whole stack (MiB) | 394 | 27 | 138 | 5 | 42 |
| Peak memory under load, app only (MiB) | 280 | 27 | 138 | 5 | 42 |
| Image size, uncompressed with any database (MiB) | 196 | 41 | 47 | 48 | 73 |
| Errors under load | 0 % | 0 % | 0 % | 0 % | 0 % |

Sniptide runs PostgreSQL in a second container, while PrivateBin, Opengist, MicroBin and Hastebin keep their pastes in their own container, in files or an embedded database. Of Sniptide's 3,251 ms cold start, PostgreSQL took 1,696 ms to accept connections and the app took 1,555 ms after that, including its migrations. At idle, PostgreSQL used 45 MiB and the app 167 MiB. The whole-stack rows are what a self-hoster runs. The app-only rows leave the database server out, which is the closer comparison with a tool that embeds its storage, but Sniptide can't run without one.

- PrivateBin: Encrypts on the client before POST and returns encrypted JSON on raw read, which the reader decrypts itself.

Images:

- Sniptide: `postgres@sha256:160c9d77c84f677c94b26bd4756374f9e5a482a2d225b727776e4d8ad864bf58`
- Sniptide: `ghcr.io/dino-kupinic/sniptide@sha256:0fc8a1afd41da404e73ad502204b6fa0bc66dfe34b1d24731812f8ad0c7c0412`
- PrivateBin: `privatebin/nginx-fpm-alpine@sha256:131bfbf614c3fb5a5b8ba2ed3199fdaea3ee369dd85bcf085c40495277a1d504`
- Opengist: `ghcr.io/thomiceli/opengist@sha256:a6f90c5ce5f62b484e40646c84518fcb45b16da86e653913f7faef0f7f9509f0`
- MicroBin: `danielszabo99/microbin@sha256:6660e5ccad0d764fa3c0032464ffb8f4b4f28c92a2eb9e39202b94cdc5b68909`
- Hastebin: `bench-hastebin@sha256:8821999fe05ee2e0d794daf704bfaa1437871cc449e465253988af521e61a619`

## Hosted services, one network path

Loaded from GitHub-hosted runner (Azure, United States) on 2026-12-13, 5 loads per page in a fresh browser with its cache off. Each share page and raw URL was requested once before it was measured, so the CDN caches in front of each service were warm.

| Measure | Sniptide | GitHub Gist | PrivateBin (privatebin.net) | GitLab Snippets | Pastebin | Pastes.io | dpaste | ShareNotes | ctxt.io | Hastebin (Toptal) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| New paste page, LCP (ms) | 140 | 276 | 1,300 | refused (403) | 364 | 412 | 312 | 496 | 216 | refused (403) |
| New paste page, transfer (KiB) | 707 | 1,229 | 241 | refused (403) | 1,754 | 925 | 47 | 619 | 4,191 | refused (403) |
| New paste page, status | 200 | 200 | 200 | 403 | 200 | 200 | 200 | 200 | 200 | 403 |
| Share page, code visible (ms) | 112 | 233 | 1,576 | 670 | 401 | 138 | 324 | 541 | 158 | no fixture |
| Share page, LCP (ms) | 132 | 256 | 1,348 | 680 | 444 | 396 | 332 | 728 | 164 | no fixture |
| Share page, transfer (KiB) | 511 | 894 | 244 | 3,328 | 1,658 | 1,039 | 49 | 674 | 237 | no fixture |
| Raw read, median (ms) | 10 | 8 | 187 | 182 | 13 | refused (403) | refused (403) | 52 | 80 | no fixture |
| Share page, CDN cache | HIT 5/5 | no header | no header | BYPASS 5/5 | DYNAMIC 5/5 | HIT 5/5 | DYNAMIC 5/5 | no header | no header | no fixture |
| Raw read, CDN cache | HIT 20/20 | HIT 20/20 | no header | BYPASS 20/20 | HIT 20/20 | BYPASS 20/20 | no header | no header | no header | no fixture |

