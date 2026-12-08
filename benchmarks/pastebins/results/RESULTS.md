# Pastebin benchmark results

Run on 2026-12-08 on a 4-CPU AMD EPYC 9V74 80-Core Processor (GitHub Actions 1000018399, GitHub-hosted runner (Azure, United States)). Each tool ran alone with CPUs 0,1 and 2 GiB of memory; the load generator and browser used the other CPUs. Figures are medians across 3 rounds. Commit a88edfe, [workflow run 48052237081](https://github.com/Dino-Kupinic/sniptide-web/actions/runs/48052237081).

## Self-hosted, same machine

| Measure | Sniptide | PrivateBin | Opengist | MicroBin | Hastebin (haste-server fork) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Storage | PostgreSQL 18 | Flat files | SQLite + Git | JSON file | Flat files |
| Create a paste, median (ms) | 6.9 | 1.6 | 119.8 | 1.2 | 0.6 |
| Create a paste, p95 (ms) | 11.8 | 2 | 138.4 | 1.9 | 1.3 |
| Raw read, median (ms) | 2.63 | 0.84 | 4.46 | 1.05 | 0.47 |
| Raw read, p95 (ms) | 5.87 | 0.91 | 5.07 | 1.29 | 0.98 |
| Share page HTML, median (ms) | 17.4 | 1.3 | 15 | 1.3 | 0.4 |
| Raw reads per second at 32 concurrent | 674 | 2,196 | 362 | 829 | 7,986 |
| Share pages per second at 32 concurrent | 75 | 1,306 | 77 | 719 | 9,021 |
| Share page p99 under load (ms) | 660 | 30 | 675 | 155 | 5 |
| Code visible in a browser (ms) | 156 | 138 | 100 | 137 | 95 |
| Largest contentful paint (ms) | 132 | 108 | 124 | 52 | 110 |
| Share page transfer, cold cache (KiB) | 417 | 241 | 566 | 292 | 104 |
| Share page requests | 26 | 22 | 7 | 6 | 10 |
| Cold start to first response, whole stack (ms) | 4,019 | 1,265 | 349 | 271 | 348 |
| Cold start, app only (ms) | 2,257 | 1,265 | 349 | 271 | 348 |
| Memory at idle, whole stack (MiB) | 208 | 23 | 140 | 3 | 19 |
| Memory at idle, app only (MiB) | 165 | 23 | 140 | 3 | 19 |
| Peak memory under load, whole stack (MiB) | 376 | 27 | 140 | 5 | 41 |
| Peak memory under load, app only (MiB) | 288 | 27 | 140 | 5 | 41 |
| Image size, uncompressed with any database (MiB) | 199 | 41 | 47 | 48 | 73 |
| Errors under load | 0 % | 0 % | 0 % | 0 % | 0 % |

Sniptide runs PostgreSQL in a second container, while PrivateBin, Opengist, MicroBin and Hastebin (haste-server fork) keep their pastes in their own container, in files or an embedded database. Of Sniptide's 4,019 ms cold start, PostgreSQL took 1,749 ms to accept connections and the app took 2,257 ms after that, including its migrations. At idle, PostgreSQL used 43 MiB and the app 165 MiB. The whole-stack rows are what a self-hoster runs. The app-only rows leave the database server out, which is the closer comparison with a tool that embeds its storage, but Sniptide can't run without one.

- PrivateBin: Encrypts on the client before POST and returns encrypted JSON on raw read, which the reader decrypts itself.

Images:

- Sniptide: `ghcr.io/dino-kupinic/sniptide@sha256:b90d1859bb9aa197accca19be4f643c590246bcef90339c2978fd5e2b32bb23c`
- Sniptide: `postgres@sha256:4239b4eefbca93fc6c8acc998198c6fdccfdf74d1c05f4aebf882998bdc01411`
- PrivateBin: `privatebin/nginx-fpm-alpine@sha256:b94ff098cea208218ee40ff32723dff4e8eb00d551f00b267655759503eae664`
- Opengist: `ghcr.io/thomiceli/opengist@sha256:a6f90c5ce5f62b484e40646c84518fcb45b16da86e653913f7faef0f7f9509f0`
- MicroBin: `danielszabo99/microbin@sha256:6660e5ccad0d764fa3c0032464ffb8f4b4f28c92a2eb9e39202b94cdc5b68909`
- Hastebin (haste-server fork): `bench-hastebin@sha256:9e3d74103555aa47d8f86d58bb1649cee656043f866e60fc24efa6773c4acdd8`

## Hosted services, one network path

Loaded from GitHub-hosted runner (Azure, United States) on 2026-12-08, 5 loads per page in a fresh browser with its cache off. Each share page and raw URL was requested once before it was measured, so the CDN caches in front of each service were warm.

| Measure | Sniptide | GitHub Gist | PrivateBin (privatebin.net) | GitLab Snippets | Pastebin | Pastes.io | dpaste | ShareNotes | ctxt.io | Hastebin (Toptal) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| New paste page, LCP (ms) | 176 | 196 | 660 | refused (403) | 372 | 700 | 208 | 272 | 200 | refused (403) |
| New paste page, transfer (KiB) | 739 | 918 | 241 | refused (403) | 1,752 | 956 | 45 | 616 | 4,190 | refused (403) |
| New paste page, status | 200 | 200 | 200 | 403 | 200 | 200 | 200 | 200 | 200 | 403 |
| Share page, code visible (ms) | 141 | 180 | 804 | 776 | 245 | 202 | 247 | 298 | 157 | no fixture |
| Share page, LCP (ms) | 188 | 204 | 656 | 788 | 328 | 440 | 256 | 456 | 164 | no fixture |
| Share page, transfer (KiB) | 532 | 901 | 244 | 3,332 | 1,657 | 1,040 | 47 | 671 | 236 | no fixture |
| Raw read, median (ms) | 21 | 2 | 99 | 147 | 11 | refused (403) | refused (403) | 25 | 67 | no fixture |
| Share page, CDN cache | HIT 5/5 | no header | no header | BYPASS 5/5 | DYNAMIC 5/5 | HIT 5/5 | DYNAMIC 5/5 | no header | no header | no fixture |
| Raw read, CDN cache | HIT 20/20 | HIT 20/20 | no header | BYPASS 20/20 | HIT 20/20 | BYPASS 20/20 | no header | no header | no header | no fixture |

