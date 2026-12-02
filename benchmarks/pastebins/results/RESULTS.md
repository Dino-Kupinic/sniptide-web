# Pastebin benchmark results

Run on 2026-12-02 on a 4-CPU AMD EPYC 9V74 80-Core Processor (GitHub Actions 1000017258, GitHub-hosted runner (Azure, United States)). Each tool ran alone with CPUs 0,1 and 2 GiB of memory; the load generator and browser used the other CPUs. Figures are medians across 3 rounds. Commit 11bf368, [workflow run 46934078564](https://github.com/Dino-Kupinic/sniptide-web/actions/runs/46934078564).

## Self-hosted, same machine

| Measure | Sniptide | PrivateBin | Opengist | MicroBin | Hastebin (haste-server fork) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Create a paste, median (ms) | 10 | 16.9 | 152.2 | 1.3 | 0.7 |
| Create a paste, p95 (ms) | 15 | 17.8 | 165.4 | 2 | 1.5 |
| Raw read, median (ms) | 6.81 | 1.1 | 5.84 | 1.09 | 0.6 |
| Raw read, p95 (ms) | 11.23 | 1.59 | 6.91 | 1.54 | 1.19 |
| Share page HTML, median (ms) | 31.1 | 1.7 | 19.6 | 1.9 | 0.4 |
| Raw reads per second at 32 concurrent | 236 | 1,669 | 274 | 1,043 | 6,143 |
| Share pages per second at 32 concurrent | 37 | 1,002 | 60 | 806 | 6,763 |
| Share page p99 under load (ms) | 1,454 | 38 | 863 | 61 | 7 |
| Code visible in a browser (ms) | 270 | 178 | 128 | 175 | 153 |
| Largest contentful paint (ms) | 200 | 124 | 160 | 68 | 168 |
| Share page transfer, cold cache (KiB) | 644 | 241 | 566 | 292 | 104 |
| Share page requests | 37 | 22 | 7 | 6 | 10 |
| Cold start to first response (ms) | 4,674 | 1,431 | 514 | 309 | 506 |
| Memory at idle (MiB) | 266 | 23 | 140 | 3 | 19 |
| Peak memory under load (MiB) | 427 | 26 | 66 | 5 | 39 |
| Image size, with any database (MiB) | 231 | 44 | 47 | 48 | 73 |
| Errors under load | 0 % | 0 % | 0 % | 0 % | 0 % |

- PrivateBin: Returns the encrypted paste as JSON, which the reader decrypts itself.

Failed rounds:

- MicroBin crashed in round 3 of 3. Two pastes drew the same random id, the insert hit a unique
  constraint, and the panic poisoned a lock, so the server closed every later connection. Its
  figures are the median of rounds 1 and 2. This is MicroBin's behavior with its defaults, and the
  runner did nothing to provoke it beyond creating pastes one after another.

Images:

- Sniptide: `ghcr.io/dino-kupinic/sniptide@sha256:4bc9d6894cfba544bb4273ba3c94491a5c51254d63db95d8178b9a8d3cdcea0e`
- Sniptide: `postgres@sha256:0115267ab5a509022df9319c77be365cef335adb71556c75f60f5360ee247e71`
- PrivateBin: `privatebin/nginx-fpm-alpine@sha256:7db608a85621f7461ceabd26d5d21a48efd142eb41e37a36b14ce17285e7ce04`
- Opengist: `ghcr.io/thomiceli/opengist@sha256:a6f90c5ce5f62b484e40646c84518fcb45b16da86e653913f7faef0f7f9509f0`
- MicroBin: `danielszabo99/microbin@sha256:6660e5ccad0d764fa3c0032464ffb8f4b4f28c92a2eb9e39202b94cdc5b68909`
- Hastebin (haste-server fork): `bench-hastebin@sha256:d14eb9cba30e1408006ea73188caf30e5a9c6ec6b603aa0c380193b37f93814f`

## Hosted services, one network path

Loaded from GitHub-hosted runner (Azure, United States) on 2026-12-02, 5 cold loads per page.

| Measure | Sniptide | GitHub Gist | Pastebin | Hastebin (Toptal) | Pastes.io |
| --- | ---: | ---: | ---: | ---: | ---: |
| New paste page, LCP (ms) | 848 | 456 | 556 | refused (403) | 708 |
| New paste page, transfer (KiB) | 947 | 933 | 1,684 | refused (403) | 939 |
| New paste page, status | 200 | 200 | 200 | 403 | 200 |
| Share page, code visible (ms) | 550 | no fixture | no fixture | no fixture | no fixture |
| Share page, LCP (ms) | 604 | no fixture | no fixture | no fixture | no fixture |
| Share page, transfer (KiB) | 752 | no fixture | no fixture | no fixture | no fixture |
| Raw read, median (ms) | 173 | no fixture | no fixture | no fixture | no fixture |
