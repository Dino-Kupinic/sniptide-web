# Proposal: Shared setup files for Example Corp

- Prepared for: Jane Doe, Head of Platform, Example Corp
- Prepared by: Alex Example, Acme
- Date: 2026-11-30
- Valid until: 2026-12-31

## Your situation

Example Corp has 25 developers across 20 repositories and hires about one developer a month. In
our calls you told us:

- New developers take three days to get set up, mostly finding the right config files.
- Shared CI and Docker files drift apart, and fixes don't reach every repository.
- Your last security review flagged database passwords shared in Slack.

## What we propose

Move your shared setup files into an Acme team workspace and roll it out in three steps.

| Step | What happens | When |
| --- | --- | --- |
| 1. Set up | We create your workspace, connect single sign-on and import your 8 shared files with your team. | Week 1 |
| 2. Pilot | Your next two new developers use Acme for setup. We measure time to first merged pull request. | Weeks 2 to 6 |
| 3. Roll out | All repositories pull shared files from the workspace. Secrets move to one-time links. | Weeks 7 to 8 |

## What you get

- New developers set up in one day instead of three.
- One current copy of each shared file, pulled into every repository.
- No secrets in chat, which closes the security finding.

## Investment

| Item | Quantity | Price | Total per year |
| --- | --- | --- | --- |
| Team plan | 25 developers | EUR 8 per developer per month | EUR 2,400 |
| Onboarding and import | One-time | Included | EUR 0 |
| **Total, first year** | | | **EUR 2,400** |

Billed annually. Add developers at any time at the same price, prorated.

## Why Acme

- Self-hosting is available if your security review requires it later.
- Works from the terminal and from AI coding agents your team already uses.
- [Similar customer] cut onboarding from three days to one: [link to case study].

## Next steps

1. Review this proposal with your team by 12 December.
2. We meet on 14 December to answer questions.
3. Sign the order form, and we start setup the following week.

Questions? Reply to this email or call me at +43 1 234 5678.
