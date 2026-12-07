# Pastebin benchmark results

Run on 2026-12-07 on a 4-CPU AMD EPYC 9V45 96-Core Processor (GitHub Actions 1000018253, GitHub-hosted runner (Azure, United States)). Each tool ran alone with CPUs 0,1 and 2 GiB of memory; the load generator and browser used the other CPUs. Figures are medians across 3 rounds. Commit ad4609a, [workflow run 47830503314](https://github.com/Dino-Kupinic/sniptide-web/actions/runs/47830503314).

## Self-hosted, same machine

| Measure | Sniptide | PrivateBin | Opengist | MicroBin | Hastebin (haste-server fork) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Storage | PostgreSQL 18 | Flat files | SQLite + Git | JSON file | Flat files |
| Create a paste, median (ms) | 8.1 | 1.8 | 101.7 | 1.2 | 0.5 |
| Create a paste, p95 (ms) | 13.8 | 4 | 116 | 1.6 | 1.2 |
| Raw read, median (ms) | 2.64 | 0.77 | 4.04 | 1.1 | 0.4 |
| Raw read, p95 (ms) | 5.77 | 1.02 | 4.61 | 1.56 | 0.83 |
| Share page HTML, median (ms) | 18 | 1.1 | 11 | 1.2 | 0.3 |
| Raw reads per second at 32 concurrent | 731 | 2,600 | 406 | 888 | 12,217 |
| Share pages per second at 32 concurrent | 83 | 1,601 | 107 | 725 | 16,895 |
| Share page p99 under load (ms) | 604 | 24 | 500 | 86 | 4 |
| Code visible in a browser (ms) | 135 | 120 | 83 | 121 | 167 |
| Largest contentful paint (ms) | 120 | 104 | 108 | 56 | 180 |
| Share page transfer, cold cache (KiB) | 417 | 241 | 566 | 292 | 104 |
| Share page requests | 26 | 22 | 7 | 6 | 10 |
| Cold start to first response, whole stack (ms) | 4,781 | 1,313 | 308 | 216 | 329 |
| Cold start, app only (ms) | 2,061 | 1,313 | 308 | 216 | 329 |
| Memory at idle, whole stack (MiB) | 209 | 23 | 142 | 3 | 19 |
| Memory at idle, app only (MiB) | 166 | 23 | 142 | 3 | 19 |
| Peak memory under load, whole stack (MiB) | 406 | 27 | 142 | 5 | 42 |
| Peak memory under load, app only (MiB) | 315 | 27 | 142 | 5 | 42 |
| Image size, uncompressed with any database (MiB) | 197 | 44 | 47 | 48 | 73 |
| Errors under load | 0 % | 0 % | 0 % | 0 % | 0 % |

Sniptide runs PostgreSQL in a second container, while PrivateBin, Opengist, MicroBin and Hastebin (haste-server fork) keep their pastes in their own container, in files or an embedded database. Of Sniptide's 4,781 ms cold start, PostgreSQL took 2,720 ms to accept connections and the app took 2,061 ms after that, including its migrations. At idle, PostgreSQL used 43 MiB and the app 166 MiB. The whole-stack rows are what a self-hoster runs. The app-only rows leave the database server out, which is the closer comparison with a tool that embeds its storage, but Sniptide can't run without one.

- PrivateBin: Encrypts on the client before POST and returns encrypted JSON on raw read, which the reader decrypts itself.

Images:

- Sniptide: `postgres@sha256:0115267ab5a509022df9319c77be365cef335adb71556c75f60f5360ee247e71`
- Sniptide: `ghcr.io/dino-kupinic/sniptide@sha256:8c1b317892f82dd00bda7cb16290c08cd903b48b6c6abb78d6de7029befeb9f2`
- PrivateBin: `privatebin/nginx-fpm-alpine@sha256:3f05bdcf1b8926158ee68bc536d884d0e580dd238e90075d4ce88ef26d430a1b`
- Opengist: `ghcr.io/thomiceli/opengist@sha256:a6f90c5ce5f62b484e40646c84518fcb45b16da86e653913f7faef0f7f9509f0`
- MicroBin: `danielszabo99/microbin@sha256:6660e5ccad0d764fa3c0032464ffb8f4b4f28c92a2eb9e39202b94cdc5b68909`
- Hastebin (haste-server fork): `bench-hastebin@sha256:7f04b413a930089a3e11888367e67b74887980deca5bf383510d9e8269ea0c9f`

## Hosted services, one network path

Loaded from GitHub-hosted runner (Azure, United States) on 2026-12-07, 5 loads per page in a fresh browser with its cache off. Each share page and raw URL was requested once before it was measured, so the CDN caches in front of each service were warm.

| Measure | Sniptide | GitHub Gist | Pastebin | Hastebin (Toptal) | Pastes.io |
| --- | ---: | ---: | ---: | ---: | ---: |
| New paste page, LCP (ms) | 168 | 344 | 460 | refused (403) | 688 |
| New paste page, transfer (KiB) | 739 | 917 | 1,746 | refused (403) | 949 |
| New paste page, status | 200 | 200 | 200 | 403 | 200 |
| Share page, code visible (ms) | 169 | 261 | 389 | no fixture | 153 |
| Share page, LCP (ms) | 212 | 292 | 428 | no fixture | 524 |
| Share page, transfer (KiB) | 529 | 903 | 1,650 | no fixture | 998 |
| Raw read, median (ms) | 31 | 15 | 17 | no fixture | refused (403) |
| Share page, CDN cache | HIT 5/5 | no header | DYNAMIC 5/5 | no fixture | MISS 1/5, HIT 4/5 |
| Raw read, CDN cache | HIT 20/20 | HIT 20/20 | HIT 20/20 | no fixture | BYPASS 20/20 |

