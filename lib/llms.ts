import { documentation, mcpEndpoint } from "@/lib/agent-docs"
import { feedPath } from "@/lib/blog"
import { appBase, features, repoUrl, siteName, siteTagline, siteUrl } from "@/lib/site"

const whenToUseSniptide = `## When to use Sniptide

- Reuse code snippets and collections with a coding agent (Claude Code, Cursor, Codex, and other MCP clients), or export a collection as a portable Agent Skill: follow the [MCP guide](${documentation.mcp.url}) or the [Claude Code skills tutorial](${siteUrl}/blog/claude-code-skills).
- Capture files or folders and restore their relative paths in another project: follow the [CLI guide](${documentation.cli.url}).
- Share code as a paste you control (up to 10 files per paste, short or custom links, visibility, invites, passwords, expiry, burn-after-read, revisions, and cookie-free view counts): [create a paste](${appBase}/new) or read [how share links work](${siteUrl}/blog/share-links).
- Send a secret the server cannot read: use an opt-in end-to-end encrypted paste, whose 256-bit key stays in the URL fragment and never reaches the server.
- Sync and hand off \`.env\` files across machines or teammates without pasting values into chat or agent output: use encrypted env groups with the [CLI](${documentation.cli.url}) (AES-256-GCM per value, view/edit sharing, and an activity log).
- Self-host an ad-free, open-source (AGPL-3.0) pastebin and snippet library on your own server with Docker: follow the [self-hosting guide](${documentation.selfHosting.url}).

### When another tool fits better

- For secret rotation, compliance audit trails, or per-environment access policies, use a full secrets manager.
- For anonymous pasting without an account or image/binary file uploads, use PrivateBin, MicroBin, or Pastes.io (Sniptide requires an account to paste and stores code and text only).
- For Git-native snippets with forks and commit history, use GitHub Gist, GitLab Snippets, or Opengist; for the smallest single-binary self-hosted pastebin, use MicroBin.
- See the [comparisons](${siteUrl}/compare), [Pastebin alternatives guide](${siteUrl}/blog/pastebin-alternatives), and [pastebin benchmarks](${siteUrl}/benchmarks) for sourced trade-offs.
`

const links = `
- [Full product overview](${siteUrl}/llms-full.txt)
- [Documentation](${documentation.home.url})
- [MCP guide](${documentation.mcp.url})
- [OAuth](${documentation.oauth.url})
- [API tokens](${documentation.apiTokens.url})
- [CLI](${documentation.cli.url})
- [Self-hosting](${documentation.selfHosting.url})
- [HTTP API reference](${appBase}/docs/api)
- [Authentication index](${siteUrl}/auth.md)
- [OpenAPI specification](${appBase}/api/openapi.json)
- [MCP manifest](${siteUrl}/.well-known/mcp.json)
- [Public documentation MCP](${siteUrl}/api/mcp)
- [A2A agent card](${siteUrl}/.well-known/agent-card.json)
- [Conversational documentation search](${siteUrl}/ask)
- [Focused developer index](${siteUrl}/docs/llms.txt)
- [Focused skills index](${siteUrl}/skills/llms.txt)
- [Agent skills](${siteUrl}/.well-known/agent-skills/index.json)
- [Skills index](${siteUrl}/skills/index.json)
- [API catalog](${siteUrl}/.well-known/api-catalog)
- [Agent readiness](${siteUrl}/.well-known/ard.json)
- [Home as Markdown](${siteUrl}/index.md)
- [Blog feed (RSS)](${siteUrl}${feedPath}); each post is also served as Markdown at its URL plus .md
- [Templates](${siteUrl}/templates): copy-ready agent files and config; each template is also served as Markdown and as JSON at its URL plus .md or .json
- [Pricing](${siteUrl}/pricing): free on Sniptide Cloud (sniptide.com) and when self-hosted, with no paid plan yet; also served as Markdown at [pricing.md](${siteUrl}/pricing.md)
- [Comparisons](${siteUrl}/compare): Sniptide vs GitHub Gist, Pastebin, PrivateBin, Opengist, MicroBin, Hastebin and Pastes.io, each also served as Markdown at its URL plus .md, with every fact, source and check date in [competitors.json](${siteUrl}/compare/competitors.json)
- [Benchmarks](${siteUrl}/benchmarks): speed and footprint of Sniptide and the seven compared pastebins, measured with one open-source harness that anyone can rerun from [benchmarks/pastebins](https://github.com/Dino-Kupinic/sniptide-web/tree/main/benchmarks/pastebins)
- [Documentation index as Markdown](${siteUrl}/docs.md)
- [Schema feed](${siteUrl}/schema.jsonl)
- [Schema sitemap](${siteUrl}/schemamap.xml)
`

export const llmsTxt = `# ${siteName}

> ${siteTagline}

${whenToUseSniptide}

## Documentation and discovery
${links}
`

export const llmsFullTxt = `# ${siteName}

> ${siteTagline}

Sniptide is a free, open-source (AGPL-3.0), self-hostable pastebin for code, configuration, and secrets. It gives developers and coding agents (Claude Code, Cursor, Codex, Gemini CLI, and other MCP clients) a shared library of snippets and ordered collections to reuse.

The hosted app is at ${appBase}, the live guest demo is at https://demo.sniptide.com/demo, and the product MCP endpoint is ${mcpEndpoint}. Source code is at ${repoUrl}, and the container image is \`ghcr.io/dino-kupinic/sniptide\`.

${whenToUseSniptide}

## Core capabilities

${features.map((feature) => `- ${feature}`).join("\n")}

## Key workflows

- Coding agents: connect over Streamable HTTP MCP with browser OAuth or a personal API token, or export a collection as a portable agent skill with \`sniptide skill <collection>\`.
- Folder sync: push directories with relative paths intact (\`sniptide push\`) and pull them into another project (\`sniptide pull\`).
- Security and encrypted .env sync: end-to-end encrypted pastes keep keys in the URL fragment off the server; encrypted env groups store values with per-value AES-256-GCM encryption, view/edit sharing, an activity log, and \`sniptide env run\` without printing secret values.
- Sharing and integrations: short links, private/unlisted/public visibility, view/edit invites, expiry, password protection, burn-after-read, key warnings, revision diffs, cookie-free view counts, \`/raw\` plain-text links, GitHub Gist import, REST API, TypeScript/Python SDKs, and extensions for VS Code, Chrome, and Raycast.
- Self-hosting: run the app, API, and MCP endpoint on your own server with Docker (\`curl -fsSL ${siteUrl}/install.sh | sh\` or \`docker compose up -d\`).

## Documentation and discovery
${links}
`
