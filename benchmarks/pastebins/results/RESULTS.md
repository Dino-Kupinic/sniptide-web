# Pastebin benchmark results

Run on 2026-12-13 on a 4-CPU Intel(R) Xeon(R) 6973P-C (GitHub Actions 1000019956, GitHub-hosted runner (Azure, United States)). Each tool ran alone with CPUs 0,1 and 2 GiB of memory; the load generator and browser used the other CPUs. Figures are medians across 3 rounds. Commit 48b5537, [workflow run 49116896984](https://github.com/Dino-Kupinic/sniptide-web/actions/runs/49116896984).

## Self-hosted, same machine

| Measure | Sniptide | PrivateBin | Opengist | MicroBin | Hastebin |
| --- | ---: | ---: | ---: | ---: | ---: |
| Storage | PostgreSQL 18 | Flat files | SQLite + Git | JSON file | Flat files |
| Create a paste, median (ms) | 6.8 | 1.5 | 102.5 | 1.8 | 0.6 |
| Create a paste, p95 (ms) | 13.4 | 2.2 | 114.7 | 2.7 | 1.3 |
| Raw read, median (ms) | 3.03 | 0.73 | 3.21 | 1.65 | 0.45 |
| Raw read, p95 (ms) | 5.22 | 0.87 | 3.83 | 2.19 | 1.07 |
| Share page HTML, median (ms) | 17.4 | 1.1 | 12.2 | 1.8 | 0.3 |
| Raw reads per second at 32 concurrent | 5,150 | 2,955 | 487 | 647 | 10,497 |
| Share pages per second at 32 concurrent | 3,166 | 1,619 | 103 | 521 | 13,079 |
| Share page p99 under load (ms) | 58 | 24 | 527 | 112 | 4 |
| Code visible in a browser (ms) | 139 | 132 | 101 | 134 | 92 |
| Largest contentful paint (ms) | 130 | 106 | 120 | 52 | 104 |
| Share page transfer, cold cache (KiB) | 369 | 241 | 566 | 292 | 104 |
| Share page requests | 23 | 22 | 7 | 6 | 10 |
| Cold start to first response, whole stack (ms) | 3,402 | 1,253 | 430 | 230 | 338 |
| Cold start, app only (ms) | 1,671 | 1,253 | 430 | 230 | 338 |
| Memory at idle, whole stack (MiB) | 212 | 23 | 138 | 3 | 19 |
| Memory at idle, app only (MiB) | 167 | 23 | 138 | 3 | 19 |
| Peak memory under load, whole stack (MiB) | 398 | 27 | 138 | 5 | 41 |
| Peak memory under load, app only (MiB) | 285 | 27 | 138 | 5 | 41 |
| Image size, uncompressed with any database (MiB) | 196 | 41 | 47 | 48 | 73 |
| Errors under load | 0 % | 0 % | 0 % | 0 % | 0 % |

Sniptide runs PostgreSQL in a second container, while PrivateBin, Opengist, MicroBin and Hastebin keep their pastes in their own container, in files or an embedded database. Of Sniptide's 3,402 ms cold start, PostgreSQL took 1,731 ms to accept connections and the app took 1,671 ms after that, including its migrations. At idle, PostgreSQL used 45 MiB and the app 167 MiB. The whole-stack rows are what a self-hoster runs. The app-only rows leave the database server out, which is the closer comparison with a tool that embeds its storage, but Sniptide can't run without one.

- PrivateBin: Encrypts on the client before POST and returns encrypted JSON on raw read, which the reader decrypts itself.

Images:

- Sniptide: `postgres@sha256:160c9d77c84f677c94b26bd4756374f9e5a482a2d225b727776e4d8ad864bf58`
- Sniptide: `ghcr.io/dino-kupinic/sniptide@sha256:0fc8a1afd41da404e73ad502204b6fa0bc66dfe34b1d24731812f8ad0c7c0412`
- PrivateBin: `privatebin/nginx-fpm-alpine@sha256:131bfbf614c3fb5a5b8ba2ed3199fdaea3ee369dd85bcf085c40495277a1d504`
- Opengist: `ghcr.io/thomiceli/opengist@sha256:a6f90c5ce5f62b484e40646c84518fcb45b16da86e653913f7faef0f7f9509f0`
- MicroBin: `danielszabo99/microbin@sha256:6660e5ccad0d764fa3c0032464ffb8f4b4f28c92a2eb9e39202b94cdc5b68909`
- Hastebin: `bench-hastebin@sha256:c2b83ae12948568fa676c01c1344678de6e23c7b686ae68ff1693bf51eabd8a1`

## Hosted services, one network path

Loaded from GitHub-hosted runner (Azure, United States) on 2026-12-13, 5 loads per page in a fresh browser with its cache off. Each share page and raw URL was requested once before it was measured, so the CDN caches in front of each service were warm.

| Measure | Sniptide | GitHub Gist | PrivateBin (privatebin.net) | GitLab Snippets | Pastebin | Pastes.io | dpaste | ShareNotes | ctxt.io | Hastebin (Toptal) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| New paste page, LCP (ms) | 196 | 200 | 648 | refused (403) | 408 | 516 | 480 | 428 | 200 | refused (403) |
| New paste page, transfer (KiB) | 709 | 932 | 241 | refused (403) | 1,756 | 931 | 48 | 619 | 4,193 | refused (403) |
| New paste page, status | 200 | 200 | 200 | 403 | 200 | 200 | 200 | 200 | 200 | 403 |
| Share page, code visible (ms) | 127 | 157 | 769 | 725 | 341 | 189 | 268 | 449 | 175 | no fixture |
| Share page, LCP (ms) | 200 | 180 | 628 | 744 | 380 | 428 | 276 | 680 | 188 | no fixture |
| Share page, transfer (KiB) | 512 | 891 | 244 | 3,328 | 1,660 | 1,041 | 49 | 674 | 237 | no fixture |
| Raw read, median (ms) | 11 | 3 | 95 | 121 | 11 | refused (403) | refused (403) | 44 | 71 | no fixture |
| Share page, CDN cache | HIT 5/5 | no header | no header | BYPASS 5/5 | DYNAMIC 5/5 | HIT 5/5 | DYNAMIC 5/5 | no header | no header | no fixture |
| Raw read, CDN cache | HIT 20/20 | HIT 20/20 | no header | BYPASS 20/20 | HIT 20/20 | BYPASS 20/20 | no header | no header | no header | no fixture |

