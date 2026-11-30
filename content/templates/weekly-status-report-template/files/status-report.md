# Weekly status: Team workspaces

- Week: 23 to 27 November 2026
- Owner: Sam
- Overall status: **At risk**

## Summary

Workspaces are feature-complete, but the invite flow failed in security review, so beta may slip
from 7 to 14 December. We decide on Tuesday whether to ship beta without email invites.

## Progress this week

- Roles for owners and members are done and tested.
- Shared collections work for the 20 beta teams in staging.
- Security review found that invite links don't expire. Fix is in progress.

## Plan for next week

- Fix invite link expiry and get the security review re-run by Wednesday.
- Write the beta announcement and help article.
- Prepare a beta option without email invites in case the fix slips.

## Key dates

| Milestone | Planned | Forecast | Status |
| --- | --- | --- | --- |
| Feature complete | 27 Nov | 27 Nov | Done |
| Beta with 20 teams | 7 Dec | 14 Dec | At risk |
| General availability | 10 Mar | 10 Mar | On track |

## Risks and blockers

| Risk | Impact | What we're doing | Owner |
| --- | --- | --- | --- |
| Invite fix not ready for re-review | Beta slips a week | Backup plan: ship beta with link sharing only | Sam |

## Decisions needed

- **By Tuesday, from the product lead:** ship beta without email invites if the fix isn't
  through review by Wednesday?

## Metrics

| Measure | This week | Last week |
| --- | --- | --- |
| Beta teams active in staging | 14 of 20 | 9 of 20 |
| Open bugs | 6 | 11 |
