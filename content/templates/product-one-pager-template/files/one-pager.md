# One-pager: Scheduled exports

- Author: Product
- Status: Proposed
- Date: 2026-11-30

## Problem

Workspace owners rebuild the same report by hand every week. Twelve of our 40 largest accounts
asked for automatic exports last quarter, and four wrote scripts against our API to do it, which
causes most of our rate-limit errors.

## Who it's for

Workspace owners at teams that report on their usage every week or month, usually finance or
operations leads.

## Proposal

Let owners schedule any saved report to run daily or weekly and arrive by email or in their own S3
bucket.

## Why now

Exports are the second most requested feature this year, and the API scripts customers wrote are
costing us support time and server load today.

## Success measures

- 30% of active teams schedule at least one export within 90 days of launch.
- API rate-limit errors from export scripts drop by half.

## What we won't do

- Formats other than CSV in the first version.
- Schedules more frequent than daily.

## Effort and risks

About three weeks for one engineer, plus one week of design. The main risk is email deliverability
for large attachments, which we'll avoid by sending links for files over 10 MB.

## Open questions

- Do scheduled exports count against the API rate limit?
- Which plans include it?
