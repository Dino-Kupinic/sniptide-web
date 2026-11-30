# Persona: Priya, the platform engineer

Based on 7 interviews in October and November 2026. Update this persona when new research
contradicts it.

## Who she is

- Platform engineer at a 30-person software company
- Maintains CI, the Docker images and the internal starter templates for 12 developers
- Five years of experience, works mostly in YAML, Bash and TypeScript

## What she is trying to do

Give every developer a working setup in minutes, and keep the shared configuration up to date
across 20 repositories without editing each one by hand.

## How she does it today

- Keeps reusable files in a `platform-templates` repository and copies them into new projects.
- Posts snippets in a Slack channel when someone asks how to set something up.
- Updates each repository by hand when a base image or action version changes, usually months late.

## Frustrations

- "I fix the Dockerfile once and then find six copies of the old one a year later."
- Answers in Slack disappear, so she answers the same question every few weeks.
- Secrets get pasted into Slack when people share `.env` files.

## What success looks like

- A new developer runs one command and has a working project on their first day.
- A change to a shared file reaches every repository that uses it.
- No secrets in chat history.

## What would make her switch

- Works from the terminal and from her editor, without a new UI to learn.
- Can be self-hosted, because security reviews block new SaaS tools for months.
- Free for a small team to try without a sales call.

## Quotes

- "Half my job is copy-paste between repositories."
- "If it needs another login, nobody on the team will use it."
