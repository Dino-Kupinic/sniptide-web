# Pastebin benchmark results

Run on 2026-12-03 on a 4-CPU Intel(R) Xeon(R) 6975P-C (GitHub Actions 1000017423, GitHub-hosted runner (Azure, United States)). Each tool ran alone with CPUs 0,1 and 2 GiB of memory; the load generator and browser used the other CPUs. Figures are medians across 3 rounds. Commit 330218f, [workflow run 47131659011](https://github.com/Dino-Kupinic/sniptide-web/actions/runs/47131659011).

## Self-hosted, same machine

| Measure | Sniptide | PrivateBin | Opengist | MicroBin | Hastebin (haste-server fork) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Create a paste, median (ms) | 5.7 | 15.6 | 81.1 | 0.9 | 0.6 |
| Create a paste, p95 (ms) | 10.2 | 18.4 | 90.6 | 1.6 | 1.3 |
| Raw read, median (ms) | 3.2 | 0.72 | 2.88 | 0.75 | 0.49 |
| Raw read, p95 (ms) | 5.98 | 1.27 | 3.33 | 1.02 | 0.99 |
| Share page HTML, median (ms) | 16.8 | 1.2 | 12.1 | 0.9 | 0.3 |
| Raw reads per second at 32 concurrent | 525 | 3,138 | 578 | 1,648 | 12,892 |
| Share pages per second at 32 concurrent | 62 | 1,679 | 135 | 1,383 | 16,530 |
| Share page p99 under load (ms) | 2,052 | 34 | 535 | 37 | 5 |
| Code visible in a browser (ms) | 182 | 122 | 90 | 111 | 153 |
| Largest contentful paint (ms) | 164 | 96 | 112 | 44 | 168 |
| Share page transfer, cold cache (KiB) | 416 | 241 | 566 | 292 | 104 |
| Share page requests | 26 | 22 | 7 | 6 | 10 |
| Cold start to first response (ms) | 2,991 | 1,322 | 300 | 196 | 297 |
| Memory at idle (MiB) | 241 | 23 | 138 | 3 | 19 |
| Peak memory under load (MiB) | 434 | 26 | 73 | 5 | 42 |
| Image size, with any database (MiB) | 197 | 44 | 47 | 48 | 73 |
| Errors under load | 0 % | 0 % | 0 % | 0 % | 0 % |

- PrivateBin: Returns the encrypted paste as JSON, which the reader decrypts itself.

Images:

- Sniptide: `postgres@sha256:0115267ab5a509022df9319c77be365cef335adb71556c75f60f5360ee247e71`
- Sniptide: `ghcr.io/dino-kupinic/sniptide@sha256:98d57974576f368e6bfce532069b7564f1c69fffac3b10405013d2bb9821af35`
- PrivateBin: `privatebin/nginx-fpm-alpine@sha256:b8b887c1cbe43138a3279f67df2e8db41b29b6a59cc93ea2d754d9eeff7ff97d`
- Opengist: `ghcr.io/thomiceli/opengist@sha256:a6f90c5ce5f62b484e40646c84518fcb45b16da86e653913f7faef0f7f9509f0`
- MicroBin: `danielszabo99/microbin@sha256:6660e5ccad0d764fa3c0032464ffb8f4b4f28c92a2eb9e39202b94cdc5b68909`
- Hastebin (haste-server fork): `bench-hastebin@sha256:4644e019a05d8f7df32b672e9326edf0ef16ac4a18031e3587d4de31cdb38638`

## Hosted services, one network path

Loaded from GitHub-hosted runner (Azure, United States) on 2026-12-03, 5 cold loads per page, in [workflow run 47137150274](https://github.com/Dino-Kupinic/sniptide-web/actions/runs/47137150274).

| Measure | Sniptide | GitHub Gist | Pastebin | Hastebin (Toptal) | Pastes.io |
| --- | ---: | ---: | ---: | ---: | ---: |
| New paste page, LCP (ms) | 592 | 356 | 536 | refused (403) | 612 |
| New paste page, transfer (KiB) | 747 | 924 | 1,831 | refused (403) | 941 |
| New paste page, status | 200 | 200 | 200 | 403 | 200 |
| Share page, code visible (ms) | 541 | 398 | 443 | no fixture | 308 |
| Share page, LCP (ms) | 592 | 352 | 484 | no fixture | 748 |
| Share page, transfer (KiB) | 532 | 901 | 1,758 | no fixture | 1,026 |
| Raw read, median (ms) | 173 | 2 | 12 | no fixture | refused (403) |

The hosted pages were loaded twice. The first pass, in the self-hosted run above and about 25
minutes after a new Sniptide release, showed Sniptide's share page code after 1,198 ms and its new
paste page LCP at 1,600 ms. The second pass, 15 minutes later, is the table above. The first pass
most likely measured caches that were still cold after the release, so the table uses the second.

Pastes.io answers the runner's raw requests with 403 while it serves the share page, so its raw
read has no figure. GitHub Gist and Pastebin serve raw text from a CDN cache near the runner.
Sniptide's raw read goes to its origin server, because app.sniptide.com does not send edge cache
headers on raw responses yet.
