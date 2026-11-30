# Lean canvas: Acme

- Version: 3
- Date: 2026-11-30

## 1. Customer segments

Engineering teams of 5 to 50 developers at software companies.
**Early adopters:** platform engineers who maintain shared config for many repositories.

## 2. Problem

1. Reusable code lives in chat, wikis and personal gists, so people can't find it.
2. Copies drift: a fix in one repository never reaches the others.
3. Secrets get pasted into chat when people share environment files.

**Existing alternatives:** GitHub Gist, internal wikis, a shared templates repository, Slack.

## 3. Unique value proposition

Your team's setup, in every project, with one command.
**High-level concept:** a shared clipboard for engineering teams, built for terminals and agents.

## 4. Solution

1. Team collections of snippets and files.
2. A CLI and an MCP server to pull them into projects.
3. One-time links for secrets.

## 5. Channels

Search (templates and guides), developer communities, referrals, launches.

## 6. Revenue streams

Free for individuals. Team plan at EUR 8 per developer per month. Self-hosted license for larger
companies.

## 7. Cost structure

Hosting, two engineers, one marketer, payment fees. About EUR 22,000 a month.

## 8. Key metrics

Weekly active teams, snippets pulled per team per week, free-to-paid conversion within 90 days.

## 9. Unfair advantage

Open source with self-hosting, which passes security reviews that block hosted-only competitors.

## Riskiest assumptions

| Assumption | How we'll test it | Result |
| --- | --- | --- |
| Teams will pay per developer for this | Price page test with 200 visitors | |
| Platform engineers can get the rest of the team to adopt it | Measure members invited per workspace | |
