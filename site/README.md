# ImageFixIt Deep-Dive (the course website)

A static website that turns this repository into a course: the syllabus as a sidebar, every module rendered with its diagrams and code, a flashcard deck of every interview question, a searchable glossary and full-text search. Nothing is installed; progress is kept in the browser.

Live site (after GitHub Pages is enabled): `https://khanshaki-r.github.io/imagefixit-course/`

## What it does

| Feature | How it works |
|---|---|
| Course structure | Phases and modules come from the syllabus tables in the root `README.md`. Modules marked ✅ are readable; ⬜ ones show as "soon". |
| Module pages | The module's Markdown is fetched and rendered in the browser (marked + DOMPurify + highlight.js). Headings get GitHub-style ids, so every `file.md#heading` link works on the site and on GitHub. A table of contents follows your scrolling. |
| Module template | "In one line" becomes a callout, "Level 1/2/3" get badges, interview questions become cards that hide the answer, "Say it in 30 seconds" and "Revision" get their own look. |
| Links | Links between course files stay on the site. Links into the project (`../ImageConverter-…/path#Lx`) open the file on GitHub in the private ImageConverter repository, branch `claude/image-pdf-conversion-research-ifg6fu`, so they work only for people with access. |
| Interview practice | `interview.json` holds every question and model answer. Flashcards (Space reveals, K = knew it, A = again, arrows move) or a list, filtered by level and module, with "hide ones I know". |
| Glossary | `glossary.json` from `GLOSSARY.md`: search, A to Z, and each term links to the module that teaches it. |
| Search | Full text over every written module and course file, by section, with highlighted snippets. |
| Progress | Modules completed and questions known are saved in `localStorage`. |

## Files

```text
site/
  index.html               page shell
  css/app.css              all styles (light and dark)
  js/util.js               DOM helper, storage, progress, slugs, repository URLs
  js/markdown.js           Markdown rendering, link rewriting, module-template decorations
  js/app.js                router, sidebar, home, reader, interview practice, glossary, search
  manifest.json            generated: phases, modules, stats, bugs
  interview.json           generated: every interview question and answer
  glossary.json            generated: every glossary entry
  tools/build-manifest.mjs regenerates the three JSON files
```

## Run it locally

The site reads Markdown from the repository root, so serve the **root**, not `site/`:

```bash
node site/tools/build-manifest.mjs     # after adding or changing modules
npx serve .                            # or: python3 -m http.server 8000
# open http://localhost:3000/site/ (or :8000/site/)
```

Opening `index.html` from disk does not work: browsers block `fetch` and module scripts on `file://`.

## Publish it

`.github/workflows/pages.yml` rebuilds the JSON files and deploys on every push to `main`. One-time setup: repository **Settings → Pages → Source: GitHub Actions**.

## Adding a module

Write the module Markdown, mark it ✅ with a link in the root `README.md` syllabus, and push. The builder checks that every ✅ link exists and that each module has an "Interview questions" section in the `**N. [Level] question?**` format.
