# Acme 2.4.0: invite your team

Released November 4, 2026

Team workspace owners can now invite Editors and Viewers from Settings → Members.

## New

- Export invoices to CSV from the Invoices page, with your filters applied.

## Changed

- The Invoices list shows 50 rows at a time instead of 20.

## Fixed

- Totals on invoices with a 0% tax line no longer show "NaN".

## Before you upgrade

Nothing to do. The `/v1/invoices/export` endpoint still works until January 31, 2027. Move to
`/v2/exports` before then.

[Full changelog](https://example.com/changelog)
