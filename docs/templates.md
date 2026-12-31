# Templates

The pages at `sniptide.com/templates` come from `content/templates`. Each template is one folder,
and the folder name is its URL: `content/templates/claude-md` is `/templates/claude-md`.

```text
content/templates/claude-md/
  template.mdx      frontmatter and the explanation under the files
  files/CLAUDE.md   the template's files, as the page shows and the editor opens them
```

## What one template produces

| URL | Source |
| --- | --- |
| `/templates/<name>` | The page: answer, files, "Save with your agent", explanation, related template cards |
| `/templates/<name>.md` | The Markdown twin for agents (`app/templates/md/[name]/route.ts`) |
| `/templates/<name>.json` | The files as JSON, which the app's `/new?template=<name>` reads (`app/templates/json/[name]/route.ts`) |
| `/templates/<name>/raw/<path>` | One file as plain text, behind each file's Raw link |
| `/templates/<name>/opengraph-image` | The share card with the title and the template's logo or icon |

Every template is also an entry in `/templates.json` (`app/templates/json/route.ts`), in directory
order, with its title, description, file names, visual and `preview`, the first ten lines of the
first file. A visual's `src` is a path on this site. The app's dashboard lists the first entries
in its Paste templates widget, so the first templates in the directory are the ones a new account
sees, and the app's Paste templates page lists them all with the same card cover as this
directory. The logos and icons under
`public/logos` and `public/templates/icons` allow any origin, because the app draws them as CSS
masks.

The page is also a card in `/templates`, which filters by department and searches titles, categories and file names. Every template needs a visual: the card's cover shows the tool's logo, or an icon with a short name, over a blurred glimpse of the first file, and the share image shows the same visual next to the title. `lib/templates.test.ts` fails when a template has neither. To add an icon, copy it from Material Icon Theme into `public/templates/icons` as that folder's README describes. The page is also listed in `llms.txt` with no further step.

## Search indexing

A template is kept out of search unless its frontmatter sets `indexed: true`. Without it, the page
serves `noindex, follow` and stays out of the sitemap, and so out of the IndexNow submission. It
still appears on `/templates`, in `/templates.json`, in `llms.txt` and in the app's template
picker, and `robots.txt` doesn't block it, so crawlers can read the `noindex`.

Index a template only when its page is worth a search result on its own:

- It is about a file the reader of a developer tool looks for.
- It says when to use the file, how to set it up and check it, gives a worked example, lists common
  mistakes and answers three or four questions people ask.
- Its headings and text are written for that file and not shared with another template.
- Every command and option was checked against the tool's own documentation.

The "Save with your agent" section is left off indexed pages so their text is their own. When you
index or unindex a template, update the list in `lib/templates.test.ts`.

## Add a template

1. Pick one search query with clear intent for a file people copy. Check its demand and difficulty
   with a keyword tool first, and skip it if an official source already owns the result.
2. Create `content/templates/<name>/files/` with the files, and `template.mdx` with this
   frontmatter (`lib/templates.ts` has the schema):

   ```yaml
   title: CLAUDE.md template        # the H1, matching the query
   query: CLAUDE.md template        # the target query, for upkeep
   description: One sentence of 50 to 160 characters for search results and the directory.
   answer: Two sentences under the H1 that answer the query before the files.
   category: agents                 # agents, deploy, project, specs, discovery, writing, email,
                                   # strategy, planning, research, hiring or meetings
   department: engineering          # engineering, product, marketing, sales, people or operations
   logo: claude                     # claude, cursor, openai, github, docker or grok-bot
   # or, for a tool without a logo in public/logos:
   # icon: robots                     # an icon from public/templates/icons
   # mark: "robots.txt"               # the short name beside it, up to 16 characters
   updated: 2026-11-08
   indexed: false # true only for a page that meets the bar under Search indexing
   files:
     - CLAUDE.md                    # paths under files/, in display order
   related: [agents-md, claude-code-skill]
   post: env-file                   # optional blog post slug
   ```

3. Write the explanation: what each section does and when to change it, then one or two variants.
   Use the [documentation style guide](documentation-style-guide.md). Name the prerequisites and
   placeholders, show a way to verify the result, and include cleanup when a command starts
   services or creates persistent resources. Use reserved example domains and keep credentials
   out of copyable files. Format local service URLs as inline code for readers to copy after
   starting the service.
4. Run `bun test`. `lib/templates.test.ts` fails when `files/` and the frontmatter disagree, or
   when a related template or post doesn't exist. Update the list of names in that test when
   you add or remove a template.

A template holds at most 10 files with names up to 120 characters, the same limits as a paste, so
the editor can open every template.

## Review every quarter

Outdated templates hurt rankings and trust. Each quarter, check every template against the
current documentation of the tool it configures, such as action versions, image tags and
frontmatter fields. Try the steps from a fresh project that meets the stated prerequisites.
Review the published page, raw files, Markdown and JSON. Report which examples you could run and
which you only checked against upstream documentation. Change `updated` only when the files or the explanation change, so the date
on the page and in the sitemap stays honest.
