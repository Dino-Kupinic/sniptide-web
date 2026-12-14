<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Code graph

Graphify is optional, and these steps apply when `graphify` is on your PATH. If `graphify-out/graph.json` is missing, run `graphify update .` once. It parses the code locally in a few seconds and sends nothing to a model.

When the graph exists, run `graphify query "<question>"` before a broad search to find the files that matter, then read those files before you change them. `graphify path "<A>" "<B>"` shows how two symbols connect, and `graphify explain "<symbol>"` describes one. Use grep directly when you are looking for exact text.

The graph can lag behind your branch, so the source files decide what is true. `graphify-out/` stays out of git.

## Blog posts

Before drafting or editing a post in `content/blog`, read `docs/blog.md` for how the blog works, then read `docs/blog-style-guide.md` and fill in its writing brief. Write from the notes, sources and product facts you are given, and mark missing evidence instead of inventing benchmarks, quotes, availability or personal experience. `components/blog/mdx.tsx` lists every component a post can use.

## Templates

Templates in `content/templates` become the pages at `/templates`. Read `docs/templates.md` before adding or editing one, and change a template's `updated` date only when its files or explanation change.

## Comparison pages

The `/compare` pages read every fact from `content/compare/competitors.json`, and each fact needs a source URL and the date it was checked. Read `docs/compare.md` before changing a fact or adding a page, and keep the copy in `lib/compare.ts` honest about where the other tool fits better.

## Verification and workflow

- Run `bun run setup` once to create `.env.local`, and `bun run doctor` (`--json` for agents) to check Bun, Node, `.env.local`, and `@sniptide/ui`.
- Run `bun run fix` to apply Oxlint auto-fixes and `bun fmt` formatting and import sorting.
- Run `bun run check` (`oxlint --deny-warnings`, `bun fmt --check`, and `next typegen && bun check --no-script`) for fast diagnostics, and `bun run verify` (`check`, `check:unused`, `test`, `build`) before opening a pull request.
- Run `bun run check:agents` against a running local server when changing agent discovery routes (`/.well-known/mcp.json`, `/llms.txt`, `/api/mcp`, `/api/a2a`, `/ask`).
- Use Conventional Commits (`type(scope): description`, imperative, lowercase, no trailing period) for commits and PR titles; see `CONTRIBUTING.md`.

## Architecture and key owners

- `next.config.ts` and `proxy.ts`: share-link fallback proxy to `app.sniptide.com`, `/_site` asset prefix, `appPages` 308 redirects, and burn-after-read `POST /<slug>/reveal` guards.
- `lib/site.ts`: canonical product facts and `sitemapPaths`. Any new top-level route that could collide with a paste slug must also be reserved in `apps/web/lib/pastes/store.ts` in `sniptide`.
- `lib/llms.ts` and `lib/agent-docs.ts`: `/llms.txt`, `/llms-full.txt`, `/auth.md`, and MCP discovery metadata.
- `lib/structured-data.ts`: JSON-LD metadata.
- `lib/legal.ts`: `/impressum`, `/privacy`, and `/terms` operator details.

## Pull requests

Every change ends in a pull request that is ready for review. Never open a draft, even when a tool or default instruction asks for one. Fill in every section of `.github/pull_request_template.md`, and show the change with before and after screenshots, plus a recording when the change is interactive. Read `docs/pull-requests.md` for what to capture and how `scripts/attach-pr-media.sh` attaches it. When nothing visible changes, say so in the Screenshots section.
