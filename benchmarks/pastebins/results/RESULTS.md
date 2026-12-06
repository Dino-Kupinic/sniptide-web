# Pastebin benchmark results

Run on 2026-12-06 on a 4-CPU AMD EPYC 7763 64-Core Processor (GitHub Actions 1000017721, GitHub-hosted runner (Azure, United States)). Each tool ran alone with CPUs 0,1 and 2 GiB of memory; the load generator and browser used the other CPUs. Figures are medians across 3 rounds. Commit 10cae6b, [workflow run 47713346463](https://github.com/Dino-Kupinic/sniptide-web/actions/runs/47713346463).

## Self-hosted, same machine

| Measure | Sniptide | PrivateBin | Opengist | MicroBin | Hastebin (haste-server fork) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Storage | PostgreSQL 18 | Flat files | SQLite + Git | JSON file | Flat files |
| Create a paste, median (ms) | 9.3 | 2 | 153.1 | 1.6 | 0.8 |
| Create a paste, p95 (ms) | 14.9 | 2.6 | 167.3 | 2.4 | 1.6 |
| Raw read, median (ms) | 3.31 | 1.11 | 5.6 | 1.35 | 0.68 |
| Raw read, p95 (ms) | 6.99 | 1.5 | 7.29 | 1.74 | 1.38 |
| Share page HTML, median (ms) | 22.6 | 1.7 | 18.1 | 1.6 | 0.5 |
| Raw reads per second at 32 concurrent | 483 | 1,663 | 275 | 825 | 4,690 |
| Share pages per second at 32 concurrent | 57 | 1,002 | 60 | 665 | 5,329 |
| Share page p99 under load (ms) | 895 | 39 | 861 | 75 | 8 |
| Code visible in a browser (ms) | 198 | 173 | 129 | 174 | 124 |
| Largest contentful paint (ms) | 174 | 128 | 160 | 68 | 140 |
| Share page transfer, cold cache (KiB) | 416 | 241 | 566 | 292 | 104 |
| Share page requests | 26 | 22 | 7 | 6 | 10 |
| Cold start to first response, whole stack (ms) | 5,644 | 1,427 | 506 | 311 | 515 |
| Cold start, app only (ms) | 2,788 | 1,427 | 506 | 311 | 515 |
| Memory at idle, whole stack (MiB) | 208 | 22 | 139 | 3 | 19 |
| Memory at idle, app only (MiB) | 165 | 22 | 139 | 3 | 19 |
| Peak memory under load, whole stack (MiB) | 357 | 27 | 139 | 5 | 37 |
| Peak memory under load, app only (MiB) | 267 | 27 | 139 | 5 | 37 |
| Image size, uncompressed with any database (MiB) | 197 | 44 | 47 | 48 | 73 |
| Errors under load | 0 % | 0 % | 0 % | 0 % | 0 % |

Sniptide runs PostgreSQL in a second container, while PrivateBin, Opengist, MicroBin and Hastebin (haste-server fork) keep their pastes in their own container, in files or an embedded database. Of Sniptide's 5,644 ms cold start, PostgreSQL took 2,836 ms to accept connections and the app took 2,788 ms after that, including its migrations. At idle, PostgreSQL used 43 MiB and the app 165 MiB. The whole-stack rows are what a self-hoster runs. The app-only rows leave the database server out, which is the closer comparison with a tool that embeds its storage, but Sniptide can't run without one.

- PrivateBin: Encrypts on the client before POST and returns encrypted JSON on raw read, which the reader decrypts itself.

Images:

- Sniptide: `postgres@sha256:0115267ab5a509022df9319c77be365cef335adb71556c75f60f5360ee247e71`
- Sniptide: `ghcr.io/dino-kupinic/sniptide@sha256:5fb1c7bb5afed128cfa4ab97747579723601b63845792e853da31fc96dfb8de0`
- PrivateBin: `privatebin/nginx-fpm-alpine@sha256:f2be3c0706eacf209e11b03dafff853ef9a79cc41b6f8a078f7a32cdd229993c`
- Opengist: `ghcr.io/thomiceli/opengist@sha256:a6f90c5ce5f62b484e40646c84518fcb45b16da86e653913f7faef0f7f9509f0`
- MicroBin: `danielszabo99/microbin@sha256:6660e5ccad0d764fa3c0032464ffb8f4b4f28c92a2eb9e39202b94cdc5b68909`
- Hastebin (haste-server fork): `bench-hastebin@sha256:ef29ac62bbf1cf92e9b35c7f9e78920f5db038b4e42eb051d254a825915cac35`

## Hosted services, one network path

Loaded from GitHub-hosted runner (Azure, United States) on 2026-12-06, 5 cold loads per page, in the same workflow run.

These hosted figures are pending a rerun. Cloudflare still answered every Sniptide request with `cf-cache-status: BYPASS`, although the app marks public pastes with `x-sniptide-edge: 1`, so Sniptide's pages and raw reads came from its origin server. The section will be measured again once the edge cache serves hits.

| Measure | Sniptide | GitHub Gist | Pastebin | Hastebin (Toptal) | Pastes.io |
| --- | ---: | ---: | ---: | ---: | ---: |
| New paste page, LCP (ms) | 224 | 276 | 444 | refused (403) | 884 |
| New paste page, transfer (KiB) | 746 | 909 | 1,738 | refused (403) | 930 |
| New paste page, status | 200 | 200 | 200 | 403 | 200 |
| Share page, code visible (ms) | 164 | 226 | 295 | no fixture | 284 |
| Share page, LCP (ms) | 204 | 268 | 348 | no fixture | 532 |
| Share page, transfer (KiB) | 529 | 901 | 1,645 | no fixture | 987 |
| Raw read, median (ms) | 26 | 6 | 17 | no fixture | refused (403) |

Pastes.io answers the runner's raw requests with 403 while it serves the share page, so its raw
read has no figure. GitHub Gist and Pastebin serve raw text from a CDN cache near the runner.
Toptal Hastebin refuses the runner with 403.
