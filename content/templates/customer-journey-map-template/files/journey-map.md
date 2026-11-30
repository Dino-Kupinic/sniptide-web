# Customer journey map: From first search to paying team

- Persona: Priya, the platform engineer
- Scenario: Priya's team keeps losing shared setup files, and she looks for a better way.
- Based on: 7 interviews, product analytics from October 2026, 120 support tickets

## Journey

| | Discover | Evaluate | Sign up and set up | First value | Team adoption | Pay |
| --- | --- | --- | --- | --- | --- | --- |
| **What Priya does** | Searches "share code snippets with team", reads a comparison post | Reads the docs, checks self-hosting and pricing | Creates an account, installs the CLI | Saves the Compose file and pulls it into a new project | Invites four teammates, shares a collection | Upgrades to the Team plan |
| **Touchpoints** | Search results, blog | Docs, pricing page | Signup page, welcome email | CLI, web editor | Invite email, Slack | Billing page |
| **What she thinks** | "Is this just another Gist?" | "Can we self-host if security says no?" | "How long will this take?" | "OK, that was fast." | "Will they actually use it?" | "Is it worth 8 euros each?" |
| **How she feels** | Curious, skeptical | Cautious | Impatient | Pleased | Uncertain | Weighing it up |
| **Pain points** | Results are mostly paste sites | Self-hosting docs are hard to find | CLI login fails behind the company proxy | None found | Teammates ignore the invite email | Can't see usage before paying |
| **Opportunities** | Comparison page vs Gist | Link self-hosting from pricing | Document proxy settings, add device login | Suggest a second snippet to save | Let her share a collection link in Slack | Show team usage on the billing page |

## Moments that matter

1. **CLI login behind a proxy** (Sign up and set up): 3 of 7 interviewees hit it, and 18% of
   support tickets in October mention it. It's where most evaluations stall.
2. **Teammates ignoring invites** (Team adoption): workspaces with one active member rarely
   upgrade.

## Actions

| Opportunity | Owner | Measure |
| --- | --- | --- |
| Device login for the CLI | Engineering | CLI setup completion from 64% to 85% |
| Shareable collection links | Product | Active members per workspace from 1.6 to 3 |
| Self-hosting link on pricing | Marketing | Self-hosting doc visits from pricing |
