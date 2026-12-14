# Pastebin benchmark

This benchmark measures Sniptide against the tools on the `/compare` pages and in the Pastebin
alternatives post, with one method for every tool. It has two parts: one for the tools you can run
on your own server and one for the services people use on the web.

The latest results are in [results/RESULTS.md](results/RESULTS.md). Each workflow run uploads the raw
numbers behind them, `selfhost.json` and `hosted.json`, as the `pastebin-benchmark` artifact.

## What runs

| Tool | Self-hosted part | Hosted part |
| --- | --- | --- |
| Sniptide | `ghcr.io/dino-kupinic/sniptide` with PostgreSQL 18 | app.sniptide.com |
| PrivateBin | `privatebin/nginx-fpm-alpine` | privatebin.net, run by the PrivateBin project |
| Opengist | `ghcr.io/thomiceli/opengist` with SQLite | No official instance |
| MicroBin | `danielszabo99/microbin` | No official instance |
| Hastebin | haste-server 0.2.1 from npm, the community fork | toptal.com/developers/hastebin |
| GitHub Gist | Not self-hostable | gist.github.com |
| Pastebin | Not self-hostable | pastebin.com |
| Pastes.io | Not self-hostable | pastes.io |
| dpaste | Not yet in this part | dpaste.org |
| ShareNotes | Not self-hostable | sharenotes.dev |
| ctxt.io | Not self-hostable | ctxt.io |
| GitLab Snippets | Not yet in this part | gitlab.com, with a public personal snippet. Its new snippet page needs an account, so a visitor without one lands on the sign-in page |

Every tool stores the same 1.7 KB TypeScript file from `snippet.ts`, created through the tool's own
API or form with syntax highlighting on and the visibility closest to "unlisted".

## Self-hosted part

`run.ts` starts one tool at a time from its compose file in `services/`, on the same machine, with
the same limits: the first half of the CPUs and 2 GiB of total memory (Sniptide splits that 2 GiB
budget across its app and PostgreSQL containers, 1 GiB each). The load generator and the browser
run on the other half of the CPUs, so measuring never takes CPU time from the server. Sniptide's
PostgreSQL container shares Sniptide's CPUs, because a self-hosted Sniptide needs it.

Each round starts the tool from an empty volume, creates an account where the tool needs one, warms
up with 10 pastes, and then measures:

- **Create a paste:** 100 sequential creates through the API or form, median and p95. Client-side
  preparation before the create POST (Opengist's CSRF page fetch and PrivateBin's client-side
  encryption) runs before the timer starts so create latency measures the create HTTP request
  itself.
- **Raw read:** 300 sequential reads of the raw URL, rotating over the pastes, median and p95.
- **Share page HTML:** 50 sequential requests for the share link's HTML.
- **Throughput:** 20 seconds of a closed loop with 32 concurrent clients, for raw reads and for
  share pages, counting only 200 responses, with peak memory sampled across idle, raw load and
  share-page load.
- **Browser:** 10 cold loads of share pages in Chromium with the cache disabled. "Code visible" is
  the time from navigation until the snippet's function name is in the page's rendered text, which
  also covers tools that render or decrypt the paste in the browser. The run also records first and
  largest contentful paint, bytes transferred and request count.
- **Cold start:** time from `docker compose up` until the tool answers, including database
  migrations. Images are pulled before the clock starts. For a tool with a separate database
  container, the runner starts the database first and waits for its health check, so the report
  gives the database's start time, the app's start time after it and the sum.
- **Memory at idle:** the containers' resident memory after warm-up and five quiet seconds, for the
  whole stack and for the app without its database container.
- **Image size:** uncompressed image size reported by `docker image inspect`, summed across all
  containers in the compose file.

The run does three rounds and rotates the order each round. Each reported figure is the median of
the three per-round figures.

### Configuration

Every tool runs with its defaults, with three exceptions that apply the same idea to each tool:

- Every request carries a different `X-Forwarded-For` address, as traffic from many visitors behind
  a reverse proxy would. Sniptide (`CLIENT_IP_SOURCE`, `TRUSTED_PROXIES`) and PrivateBin
  (`[traffic] header`) are configured to read it, so their per-visitor limits stay switched on and
  keep their cost, but do not refuse the benchmark as one visitor. The other tools have no
  per-visitor limits.
- Sniptide and MicroBin have their telemetry and update checks switched off, so the run makes no
  outbound calls.
- Sniptide's API tokens are written straight into the database, because tokens are otherwise
  created in the settings page. They are normal tokens in every other respect.
- Sniptide lets one account create 30 pastes an hour, so the runner creates its pastes from eight
  accounts in turn, as several people would. The limit is still checked on every create. The other
  tools have no per-account create limit.

### Caveats

- This compares the software on one small machine, which is how most people self-host. It says
  nothing about how each tool scales across machines.
- PrivateBin's raw read returns the encrypted paste, and the reader decrypts it, so its raw read is
  cheaper for the server than a plain read. Its share page HTML is the same static page for every
  paste.
- MicroBin runs with its default of one worker thread, and Opengist uses SQLite, as their defaults
  do. Tuning either would change their numbers.
- Sniptide runs a PostgreSQL server in its own container, while the other self-hosted tools keep
  their pastes in files or an embedded SQLite database inside the app's process. A database server
  adds start time and memory that an embedded store does not, so the report shows Sniptide's app
  and its PostgreSQL apart as well as together. The whole-stack figures are what a self-hoster runs.
- Sniptide and Opengist need an account to create a paste and the others do not, so their create
  path does more work, such as checking the session or token.
- Sniptide keeps a public share page and raw read in memory for five seconds after it serves them,
  already compressed, and answers repeat requests from there. The load test reads one paste, so
  almost every request under load is served from that cache, as it would be for a link many people
  open at once. A paste nobody opened in the last five seconds is rendered again.
- GitHub-hosted runners share hardware with other jobs. Three rounds and medians reduce, but do not
  remove, that noise, so treat differences under about 10% as ties. Throughput can differ by a
  factor of two between runs on different runners, so compare tools within one run, never across
  runs.

## Hosted part

`hosted.ts` loads each hosted service from the same runner, so every service shares one network
path. It loads the page where a visitor starts a new paste, and, where `hosted.json` lists a
fixture, the share page and raw URL of the benchmark snippet. Fixtures for services with durable
links are pastes made by hand in each service's own interface. PrivateBin, dpaste, ShareNotes and
ctxt.io get a fresh paste at the start of each run instead, through the API each documents for
scripts (for ctxt.io, its MCP server), with a one-hour expiry. The run checks that each raw link
returns the snippet before it measures anything.

The request rate stays at what one person clicking around would cause: 5 page loads per page, two
seconds apart, and 20 raw reads, half a second apart. Apart from that one paste on the four
services above, the script creates nothing.

Before it measures a fixture, the script requests its share page and raw URL once, so each
service's CDN cache is warm, as it is for a share link that someone has already opened. The report
shows the CDN's cache verdict, such as Cloudflare's `HIT`, for every measured response, so a page
served by the origin is visible as one.

These numbers mostly reflect each service's hosting and CDN and how far its servers are from the
runner, which is in the United States. They don't say how fast the software is.

## Run it

Anyone can rerun the benchmark and compare their numbers with the published ones. You need Linux
with at least 4 CPUs, Docker and Bun. From a clone of this repository, one command installs the
dependencies and the browser, runs both parts and writes `results/RESULTS.md`:

```sh
./benchmarks/pastebins/bench.sh
```

The script puts the tools on the first half of the CPUs and the load generator on the other half.
Pass `--quick` for a short check, or `--only sniptide,microbin` to measure some of the tools.
Set `SNIPTIDE_IMAGE` to measure another Sniptide image than
`ghcr.io/dino-kupinic/sniptide:latest`, such as one built from an unreleased commit. The workflow
takes the same image as its `sniptide_image` input.

To run it on the same kind of machine as the published results, fork the repository and start the
Benchmark workflow from the Actions tab. It runs `.github/workflows/benchmark.yml` on a standard
GitHub runner, uploads the results as an artifact and prints the report in the job summary.

Your figures will differ from ours in absolute terms, because hardware and network differ. The order
of the tools and the size of the gaps are what should hold.
