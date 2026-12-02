# Deployment

Coolify builds the `Dockerfile` from `main` (port `3000`, health check `GET /`) and serves it at
`https://sniptide.com`. The app runs separately at `https://app.sniptide.com`.

sniptide.com is shared with the app in two ways (`next.config.ts`):

- **Share links stay on sniptide.com.** Any path without a page here (`/k7Qe2x`, `/k7Qe2x/raw`,
  `POST /k7Qe2x/reveal`, the app's `/_next/*` assets those pages load) is proxied to the app, so
  the address bar keeps sniptide.com. This site's own assets live under `/_site` so they never
  collide with the app's. A burn-after-read paste is consumed only by that POST. Every other
  method on `/<slug>/reveal` is `405` with `Allow: POST`. Known preview bots, and posts whose
  `Sec-Fetch-Site` is `cross-site`, are `403`. None of those are forwarded. A page here wins over a
  paste with the same path, so the app keeps its slugs out of the way by shape: a generated slug is
  exactly 8 letters and digits from an alphabet without `0`, `1`, `I`, `O` and `l`, and a custom
  link starts with `@`. Give a new page a first path segment of another shape, such as one with a
  hyphen or of a different length. `lib/paste-slugs.test.ts` fails when a route or redirect could
  be a generated slug. A path that matches no page and no paste gets the app's 404 with `noindex`.
- **App pages redirect.** `/sign-in`, `/dashboard`, `/new`, `/settings`, … and `/api/auth/*` get a
  308 to the same path on app.sniptide.com. Add new app sections to `appPages` there.

The app needs `SHARE_URL=https://sniptide.com` so its dashboard copies sniptide.com links.

The root page (`/`) sends visitors to the app dashboard only after the app validates their session.
Logged-out visitors, stale cookies, and failed session checks show marketing instead. Session
checks are uncached and time out after three seconds. `/home` always shows marketing, even when
signed in, and never contacts the app. The marketing logo links there so browsing the site doesn't
send signed-in visitors back to the dashboard.

On a proxied request the app would otherwise see this site's address. Set `SHARE_PROXY_SECRET` to
the same value on both apps and each proxied request includes `X-Sniptide-Client-IP` and
`X-Sniptide-Proxy-Secret`. The app checks the secret and trusts that address. When the secret is
unset, or no visitor address is available, neither header is sent. A visitor cannot supply them.

`CLIENT_IP_HEADER` names the incoming header the address is read from. Leave it unset to use the
last hop of `X-Forwarded-For`, which is what a single reverse proxy appends, so a self-hosted site
needs nothing else. If the chosen header is missing, no address is forwarded.

Build-time settings: `NEXT_PUBLIC_APP_URL`, where buttons, redirects and the proxy point, defaults
to `https://app.sniptide.com`. `NEXT_PUBLIC_DEMO_URL`, where "Try the demo" points, defaults to
`https://demo.sniptide.com/demo` (an app instance running with `DEMO_MODE=true`).
`SHARE_PROXY_SECRET`, `CLIENT_IP_HEADER`, `GITHUB_TOKEN` and `STATUS_PAGE_URL` are read at runtime.
`GITHUB_TOKEN` is optional and raises the GitHub rate limit for the changelog, described under
[the changelog guide](changelog.md). `STATUS_PAGE_URL` is the public Better Stack status page,
such as `https://status.sniptide.com`. The footer's status line then shows that page's overall
state and links to it, as described in [the agents guide](agents.md). Leave it unset and the line
checks the app's `/api/health` and links nowhere.

## Search engines and link previews

- **Metadata.** `app/layout.tsx` sets the base URL, the title template, the description and the
  Open Graph and Twitter tags that every page inherits. A page sets its own `title`, `description`
  and `alternates.canonical` in its `metadata` export, and its link previews reuse them. `/home`
  repeats `/`, so its canonical link points at `/`.
- **Images.** `app/opengraph-image.tsx` and `app/twitter-image.tsx` render the 1200 by 630 card
  with the large white logo in the middle of a black field (`lib/og.tsx`).
  They are generated once at build time, and Next adds the tags to every page.
- **Crawling.** `app/robots.ts` allows everything and links the sitemap, and `app/sitemap.ts` lists
  the paths in `sitemapPaths` (`lib/site.ts`). Add a page's path there when it ships.
- **Previews.** Responses from `pr-<number>.sniptide.com` carry `X-Robots-Tag: noindex, nofollow,
  noarchive`, matched by host in `next.config.ts`. Production has no such header.
- **Files for agents.** The Markdown twins (`*.md`), `blog/feed.json`, `blog/rss.xml`,
  `manifest.json` and `install.sh` answer with `X-Robots-Tag: noindex`, so search engines list the
  HTML pages and leave these files out. They stay reachable and robots.txt still allows them.
  `machineFiles` in `next.config.ts` lists the paths, and `app/install.sh/route.ts` sets the
  header on the installer's redirect because a config redirect can't carry one. Add a new file for
  agents to that list.
- **IndexNow.** After a push to `main`, `.github/workflows/indexnow.yml` runs `bun run indexnow`.
  It compares this checkout's sitemap with the live one, waits until sniptide.com serves the new
  build, and submits the new, re-dated and removed URLs to IndexNow, which Bing, Yandex, Naver,
  Seznam and Yep read. Google doesn't, so Search Console still covers Google. A page counts as
  changed when its `lastModified` in `app/sitemap.ts` changes, so bump that date when you edit a
  page. To submit every URL, run the workflow by hand with **all** checked, or run
  `bun run indexnow --all`. `--dry` prints the list without sending it. The key lives
  only in `public/<key>.txt`, which contains its own name, and `lib/indexnow.ts` reads it from
  there so secret scanners don't flag a key in the source.
- **Structured data.** [Agents and search engines](agents.md) describes the JSON-LD and the files for agents.

A route here shadows a paste link with the same name, because this site answers first and only
unknown paths go to the app. Generated links are eight random characters and custom links start
with `@` (`/@dino/notes`), so a new top-level route (such as `/opengraph-image`) needs no
reservation in the app.

## Legal pages

`/impressum`, `/privacy` and `/terms` are linked from the footer. They are templates, not legal
advice. The operator's name, address, register entries, hosting provider and similar details live
in `lib/legal.ts`; anything in [square brackets] on the live pages is still a placeholder. Whether
the privacy policy says PostHog stores events in the EU or the US follows
`NEXT_PUBLIC_POSTHOG_HOST`, which defaults to EU cloud. These paths are real pages, and custom links
start with `@`, so no new paste link can take `terms`, `privacy` or `impressum`.

## Access log retention

The privacy policy says the servers keep access logs for `hosting.logDays` days (`lib/legal.ts`),
currently 14. Both apps on the netcup server must delete request logs after that many days:

- The Coolify proxy writes no access log unless one is turned on in its configuration. If it is
  on, rotate the file daily and keep 14 files.
- Docker's `json-file` driver rotates container output by size, not age, so a quiet container can
  keep a request line for months. Use the `journald` log driver for both containers and set
  `MaxRetentionSec=14day` in `/etc/systemd/journald.conf`, or send the logs to a store that
  expires entries after 14 days.

Change `hosting.logDays` in the same pull request as any change to this setup.

