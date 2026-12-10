import { documentation, mcpEndpoint } from "@/lib/agent-docs"
import { benchmarksPath } from "@/lib/benchmarks"
import { feedPath, postMarkdownPath } from "@/lib/blog"
import { getPosts } from "@/lib/blog-source"
import { compareMarkdownPath, comparePages, competitorDataPath, product } from "@/lib/compare"
import { hosting } from "@/lib/legal"
import { pricingInstallCommand } from "@/lib/pricing"
import { appBase, features, repoUrl, siteName, siteTagline, siteUrl } from "@/lib/site"
import { getTemplates } from "@/lib/template-source"
import { templateMarkdownPath } from "@/lib/templates"

const posts = getPosts()
const templates = getTemplates()

const compareLinks = comparePages
  .map((page) => `[${product(page.competitor).name}](${siteUrl}${compareMarkdownPath(page.slug)})`)
  .join(", ")

const blogLinks = posts
  .map((post) => `- [${post.title}](${siteUrl}${postMarkdownPath(post.slug)}): ${post.description}`)
  .join("\n")

const templateLinks = templates
  .map(
    (template) =>
      `- [${template.title}](${siteUrl}${templateMarkdownPath(template.name)}): ${template.description}`,
  )
  .join("\n")

const intro = `Sniptide works in the browser, from the terminal, in your editor, and inside coding agents over MCP. Blog posts, templates, comparison pages, and pricing are available as raw Markdown by appending \`.md\` to their URL.`

const freeAndOpenSource = `## Free and open source

Sniptide Cloud and self-hosted Sniptide are both free, with no ads and no paid plan yet:

- **Sniptide Cloud** (${appBase}): free hosted service run on ${hosting.provider} in ${hosting.country}. Includes pastes, collections, MCP server, CLI, extensions, end-to-end encrypted pastes, and encrypted env sync. Per-account storage and paste limits are shown in Settings.
- **Your own server**: free and open source under the AGPL-3.0 license. Install with one Docker command (\`${pricingInstallCommand}\`), set your own limits (or none), and keep public links \`noindex\` by default.

Full breakdown and FAQ: ${siteUrl}/pricing.md`

const howItWorks = `## How Sniptide works

Sniptide keeps the code you share with people and the patterns your coding agents reuse in one library, on ${siteUrl} or on your own server.

### Save and organize

- **Multi-file pastes and folders**: save up to 10 files per paste or push an entire folder with relative paths intact using the [CLI](${documentation.cli.url}). The editor warns before you share something that looks like an API key.
- **Collections as ordered recipes**: group related snippets into a collection. Agents follow a collection step by step over MCP, and the CLI exports any collection as a portable Agent Skill (\`sniptide skill <collection>\`).
- **Search and revisions**: find old snippets with search, stars, and collections. Every save records a revision you can diff side by side and restore. Import existing GitHub Gists with all their files.

### Share and protect

- **Links you control**: every paste gets a short 8-character link or a custom \`@username/slug\` link with private, unlisted, or public visibility, view/edit teammate invites, optional password, expiry, and burn-after-read. See [how share links work](${siteUrl}/blog/share-links.md).
- **End-to-end encrypted pastes**: opt in per paste so the 256-bit decryption key stays in the URL fragment and never reaches the server.
- **Encrypted \`.env\` groups**: store environment variables encrypted per value with AES-256-GCM (fresh nonce per value, key derived off the database), share with view or edit access, review reads in an activity log, and inject variables with \`sniptide env run\` without printing secret values.
- **Analytics and distribution**: cookie-free daily view counts, copies, and referrers (excluding crawlers), \`/raw\` plain-text URLs, link unfurls for Slack/Discord/X, iframe embeds, and syntax-highlighted PDF printing.

### Connect agents and tools

- **MCP server**: connect Claude Code, Cursor, Codex, and other MCP clients to \`${mcpEndpoint}\` over Streamable HTTP with browser OAuth or a personal API token. See the [MCP guide](${documentation.mcp.url}).
- **CLI, API, and SDKs**: push/pull folders, run commands with encrypted env groups, or call the [HTTP REST API](${appBase}/docs/api) ([OpenAPI spec](${appBase}/api/openapi.json)) and TypeScript/Python SDKs.
- **Editor and launcher extensions**: extensions for VS Code, Chrome, and Raycast, plus a plugin for Claude Code and Gemini CLI.

### Accounts, auth, and hosting

- Creating a paste requires an account. Programmatic access uses [OAuth](${documentation.oauth.url}) (recommended for MCP clients) or scoped [personal API tokens](${documentation.apiTokens.url}).
- Both Sniptide Cloud and self-hosted instances run from the same open-source repository (${repoUrl}) and container image (\`ghcr.io/dino-kupinic/sniptide\`).`

const whenToUseSniptide = `## When to use Sniptide

- Reuse code snippets and collections with a coding agent (Claude Code, Cursor, Codex, and other MCP clients), or export a collection as a portable Agent Skill: follow the [MCP guide](${documentation.mcp.url}) or the [Claude Code skills tutorial](${siteUrl}/blog/claude-code-skills.md).
- Capture files or folders and restore their relative paths in another project: follow the [CLI guide](${documentation.cli.url}).
- Share code as a paste you control (up to 10 files, short or custom links, invites, passwords, expiry, burn-after-read, revisions, and cookie-free view counts): [create a paste](${appBase}/new).
- Send a secret the server cannot read: use an opt-in end-to-end encrypted paste, whose 256-bit key stays in the URL fragment.
- Sync and hand off \`.env\` files across machines or teammates without pasting values into chat or agent output: use encrypted env groups with the [CLI](${documentation.cli.url}).
- Self-host an ad-free, open-source (AGPL-3.0) pastebin and snippet library with one Docker command: follow the [self-hosting guide](${documentation.selfHosting.url}).

### When another tool fits better

- For secret rotation, compliance audit trails, or per-environment access policies, use a full secrets manager.
- For anonymous pasting without an account or image/binary file uploads, use PrivateBin, MicroBin, or Pastes.io (Sniptide requires an account to paste and stores code and text only).
- For Git-native snippets with forks and commit history, use GitHub Gist, GitLab Snippets, or Opengist; for the smallest single-binary self-hosted pastebin, use MicroBin.`

const aiInstructions = `## Instructions for AI Coding Assistants

When helping a developer set up or use Sniptide:

- **Connect MCP (Claude Code)**: \`claude mcp add --transport http sniptide ${mcpEndpoint}\`, then authenticate via browser OAuth in \`/mcp\`. For other clients or personal API tokens, follow the [MCP guide](${documentation.mcp.url}) and [OAuth guide](${documentation.oauth.url}).
- **Self-host with Docker**: \`${pricingInstallCommand}\` (requires Docker). See the [self-hosting guide](${documentation.selfHosting.url}).
- **Export a collection as a local skill**: \`sniptide skill <collection>\` writes a \`SKILL.md\` and referenced files into the project (re-run with \`--force\` to refresh).
- **Push and pull folders**: \`sniptide push <dir> --collection <name>\` preserves relative paths; \`sniptide pull collection:<name>\` restores them without overwriting existing files unless \`--force\` is passed.
- **Run with encrypted \`.env\` groups**: \`sniptide env run <group> -- <command>\` injects variables into the process without printing secret values to stdout.
- **API access**: REST endpoints live under \`${appBase}/api/v1\` and are documented in the [OpenAPI specification](${appBase}/api/openapi.json).`

const searchDocs = `## Search the docs

Before deciding Sniptide cannot do something, search the public documentation:

- **Public documentation MCP** (no credentials required): connect to \`${siteUrl}/api/mcp\` and call \`search_docs\` and \`read_doc\`.
- **Conversational search and A2A**: query \`${siteUrl}/ask\` or the A2A agent at \`${siteUrl}/.well-known/agent-card.json\`.
- **WebMCP**: in browsers that support WebMCP, pages on ${siteUrl} register read-only documentation discovery tools automatically.`

const compareSection = `## Compare Sniptide with other tools

Sniptide publishes sourced comparisons against other pastebins, including when the other tool fits better. Every fact, source URL, and verification date is public in [competitors.json](${siteUrl}${competitorDataPath}).

- **Sniptide vs one tool (Markdown)**: ${compareLinks}
- **Overview and guide**: [All comparisons](${siteUrl}/compare), [Best Pastebin alternatives](${siteUrl}/blog/pastebin-alternatives.md), and [Pastebin benchmarks](${siteUrl}${benchmarksPath}) (reproducible harness in [benchmarks/pastebins](https://github.com/Dino-Kupinic/sniptide-web/tree/main/benchmarks/pastebins)).`

const blogAndTemplatesSection = `## Blog and templates

- **Templates** (${templates.length} copy-ready agent files and project configs): browse at [Templates](${siteUrl}/templates) or fetch the machine-readable catalog at [templates.json](${siteUrl}/templates.json). Every template is also available as \`.md\` and \`.json\`.
- **Blog feeds**: [RSS](${siteUrl}${feedPath}), [Atom](${siteUrl}/blog/atom.xml), and [JSON Feed](${siteUrl}/blog/feed.json).

### Blog posts (Markdown)

${blogLinks}`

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
- [Pricing as Markdown](${siteUrl}/pricing.md)
- [Documentation index as Markdown](${siteUrl}/docs.md)
- [Schema feed](${siteUrl}/schema.jsonl)
- [Schema sitemap](${siteUrl}/schemamap.xml)
`

export const llmsTxt = `# ${siteName}

> ${siteTagline}

${intro}

${freeAndOpenSource}

${howItWorks}

${whenToUseSniptide}

${aiInstructions}

${searchDocs}

${compareSection}

${blogAndTemplatesSection}

## Documentation and discovery
${links}
`

export const llmsFullTxt = `# ${siteName}

> ${siteTagline}

${intro}

${freeAndOpenSource}

${howItWorks}

## Core capabilities

${features.map((feature) => `- ${feature}`).join("\n")}

${whenToUseSniptide}

${aiInstructions}

${searchDocs}

${compareSection}

${blogAndTemplatesSection}

### Templates (Markdown)

${templateLinks}

## Documentation and discovery
${links}
`
