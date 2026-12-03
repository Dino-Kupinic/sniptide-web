# Pastebin benchmark results

Run on 2026-12-03 on a 4-CPU AMD EPYC 9V45 96-Core Processor (GitHub Actions 1000017271, GitHub-hosted runner (Azure, United States)). Each tool ran alone with CPUs 0,1 and 2 GiB of memory; the load generator and browser used the other CPUs. Figures are medians across 3 rounds. Commit 613c993, [workflow run 47078893315](https://github.com/Dino-Kupinic/sniptide-web/actions/runs/47078893315).

## Self-hosted, same machine

| Measure | Sniptide | PrivateBin | Opengist | MicroBin | Hastebin (haste-server fork) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Create a paste, median (ms) | 5.7 | 11.3 | 99 | 1.2 | 0.5 |
| Create a paste, p95 (ms) | 10.8 | 13.1 | 111.6 | 1.9 | 1 |
| Raw read, median (ms) | 4.29 | 0.74 | 3.86 | 1.06 | 0.37 |
| Raw read, p95 (ms) | 9.18 | 0.79 | 4.17 | 2.35 | 0.6 |
| Share page HTML, median (ms) | 20 | 1.1 | 10.6 | 1.2 | 0.2 |
| Raw reads per second at 32 concurrent | 365 | 2,714 | 424 | 867 | 14,163 |
| Share pages per second at 32 concurrent | 60 | 1,667 | 114 | 688 | 19,039 |
| Share page p99 under load (ms) | 1,094 | 23 | 460 | 104 | 3 |
| Code visible in a browser (ms) | 167 | 112 | 77 | 107 | 155 |
| Largest contentful paint (ms) | 136 | 96 | 96 | 44 | 172 |
| Share page transfer, cold cache (KiB) | 644 | 241 | 566 | 292 | 104 |
| Share page requests | 37 | 22 | 7 | 6 | 10 |
| Cold start to first response (ms) | 3,821 | 1,324 | 302 | 205 | 304 |
| Memory at idle (MiB) | 274 | 23 | 138 | 3 | 19 |
| Peak memory under load (MiB) | 451 | 26 | 68 | 5 | 43 |
| Image size, with any database (MiB) | 231 | 44 | 47 | 48 | 73 |
| Errors under load | 0 % | 0 % | 0 % | 0 % | 0 % |

- PrivateBin: Returns the encrypted paste as JSON, which the reader decrypts itself.

Images:

- Sniptide: `postgres@sha256:0115267ab5a509022df9319c77be365cef335adb71556c75f60f5360ee247e71`
- Sniptide: `ghcr.io/dino-kupinic/sniptide@sha256:4bc9d6894cfba544bb4273ba3c94491a5c51254d63db95d8178b9a8d3cdcea0e`
- PrivateBin: `privatebin/nginx-fpm-alpine@sha256:b8b887c1cbe43138a3279f67df2e8db41b29b6a59cc93ea2d754d9eeff7ff97d`
- Opengist: `ghcr.io/thomiceli/opengist@sha256:a6f90c5ce5f62b484e40646c84518fcb45b16da86e653913f7faef0f7f9509f0`
- MicroBin: `danielszabo99/microbin@sha256:6660e5ccad0d764fa3c0032464ffb8f4b4f28c92a2eb9e39202b94cdc5b68909`
- Hastebin (haste-server fork): `bench-hastebin@sha256:90800414ac6eee825070b5e5e02a76773f6326fa0436fc710dda0f5fc0216688`

## Hosted services, one network path

Loaded from GitHub-hosted runner (Azure, United States) on 2026-12-03, 5 cold loads per page.

| Measure | Sniptide | GitHub Gist | Pastebin | Hastebin (Toptal) | Pastes.io |
| --- | ---: | ---: | ---: | ---: | ---: |
| New paste page, LCP (ms) | 484 | 304 | 408 | refused (403) | 508 |
| New paste page, transfer (KiB) | 946 | 934 | 1,750 | refused (403) | 921 |
| New paste page, status | 200 | 200 | 200 | 403 | 200 |
| Share page, code visible (ms) | 420 | 244 | 332 | no fixture | 170 |
| Share page, LCP (ms) | 456 | 268 | 372 | no fixture | 428 |
| Share page, transfer (KiB) | 753 | 901 | 1,646 | no fixture | 993 |
| Raw read, median (ms) | 151 | 11 | 13 | no fixture | refused (403) |

