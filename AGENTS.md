# AGENTS.md

Guidance for coding agents working in this repository. See [README.md](README.md) for the human
oriented introduction.

## What this is

A [Hugo](https://gohugo.io) static site for [wickedoldgames.com](https://wickedoldgames.com): the
front page of Wicked Old Games, Jay Dolan's one-person studio; `/aces/`, the site of its game
Aces: Wind in the Wires; `/engine/`, the Quetoo engine; and `/libraries/`, Objectively,
ObjectivelyGPU and ObjectivelyMVC. There is no build tooling beyond Hugo itself — no npm, no bundler, no SCSS.
CSS and JS are hand written and served as authored.

```sh
hugo server     # live reload at http://localhost:1313
hugo --minify   # production build into ./public/
```

Pushes to `main` build the site and deploy it to GitHub Pages via `.github/workflows/deploy.yml`,
the workflow quetoo-www uses. `static/CNAME` names the custom domain, wickedoldgames.com. **A push to `main` is a deploy to the live site.** There is no test
suite; verifying a change means building the site and looking at the affected page, at desktop and at
phone width.

## Where things live

- `content/` — all page content, as Markdown with YAML front matter. `content/aces/` is the Aces
  section: `aircraft/`, `media/`, `play/`, `servers/`, `stats/`, `download/` and `host/`.
- `themes/wickedoldgames/layouts/` — the base templates, partials and shortcodes.
- `themes/wickedoldgames/static/` — `css/style.css`, `js/main.js` and the images.
- `layouts/` — project level overrides. A template here wins over the theme's at the same path.
  `layouts/aces/` holds the Aces landing, aircraft and media layouts, which pages select with `layout:`
  in their front matter.
- `data/aircraft.json` — the roster. Generated; see below.
- `scripts/aircraft.py` — generates it.
- `public/` and `resources/` — build output. These are gitignored and MUST NOT be edited or committed.

## Conventions

### Bump `cssVersion` after CSS changes

`baseof.html` fingerprints the stylesheet with `now.Unix` in development and with the `cssVersion`
param from `hugo.toml` in production. Any change to a `.css` file MUST be accompanied by an increment
of `cssVersion`, or deployed visitors keep the cached stylesheet.

### Two looks, one stylesheet

The studio pages are plain: paper, ink and one red. Everything under `/aces/` is the game's menus,
"doped linen": the palette and type of `src/cgame/aces/ui/aces.css` in the quetoo repository, in Stardos
Stencil and Libre Franklin. `baseof.html` puts `theme-aces` or `theme-studio` on `<body>` by URL, and
the Aces rules in `style.css` are all under `.theme-aces`. Keep the studio's look plainer than Aces's.
The studio's mark is a beige-and-black 3.5-inch floppy with the name set beside it: Libre Franklin caps
and "old" in red Lobster. The SVGs in `themes/wickedoldgames/static/images/` (`wog-*`, `favicon.svg`) are
the source of truth and have their type outlined; use them, and do not redraw or retype the mark.
The light lockup goes on paper, the dark one (cream on black) on dark grounds such as the Aces footer.

### The roster is generated

`data/aircraft.json` is committed, and is written by `python3 -I scripts/aircraft.py` from aces-data's
`target/aces/models/aircraft/*/aircraft.json` (JSON with `//` comments, which the script strips) and
the aircraft tables of the aces README in the quetoo repository. Both are sibling checkouts. Regenerate
it when an aircraft is added or retuned; do not edit it by hand. Counts on the site come from it.

### Teams, not sides

The Entente and the Central Powers are "teams", in code and in prose. "Side" means a brush side.

### Front matter

Every page MUST set `description`; it overrides the site level description in the SEO partial and is
used for meta and OpenGraph tags.

### Facts about Aces

Take them from the aces README, aces-data and the game's code. Invent nothing; where a fact is not
known, leave it out. `/aces/download/` links to the release that `acesVersion` in `hugo.toml` names, which MUST
exist, until its script finds a newer `aces-v*` release at GitHub.

### Stats and servers

`/aces/stats/` and `/aces/servers/` are filled in the visitor's browser by `aces-stats.js` and
`aces-servers.js`, from the quetoo-stats service named by `statsApi` in `hugo.toml`. The service allows this
site's origin in its Apache vhost, and every request names `product=aces`, or it answers with Quetoo's. To
work on the pages, run the service locally and set `HUGO_PARAMS_STATSAPI` for `hugo server`.

`static/aces/join/index.html` opens the game on a server, from `/aces/join/?<host>:<port>`. The master
server's Discord notices link to it, so its address MUST NOT change.

### Facts about the engine and the libraries

`/engine/` takes its facts from the quetoo repository's README and AGENTS.md and from quetoo.org's
docs and news. `/libraries/` takes them from the READMEs of the Objectively, ObjectivelyGPU and
ObjectivelyMVC repositories. All four are sibling checkouts. As with Aces, invent nothing.

### Placeholders

Screenshots do not exist yet (quetoo#1255 will supply them). Where a picture belongs, use the
`placeholder` shortcode (`type` of `image` or `video`, an `id` and a `caption`); it is a visible TODO
marker. A real image drops in with the `figure` shortcode, which is lightbox enabled.

### Analytics

Google Analytics is injected only under `hugo.IsProduction`, and only when
`services.googleAnalytics.ID` in `hugo.toml` is set. It is empty until the GA4 property exists. Keep
it that way in development.

### 404

`404.html` builds to `public/404.html`; Apache uses it as its `ErrorDocument`.

## Style

- Match the surrounding code. Templates use two space indentation; CSS and JS follow the existing
  files.
- Text files MUST end with a newline.
- Prose is informal and a little irreverent on the studio's pages; Aces's may be a touch more period.
  Neither takes marketing filler. Read a neighboring page before writing new copy.
- No emoji, in code, copy or commit messages.
- Run Python with `-I`.

## Commits

- The subject MUST be imperative, 100 characters or fewer, with no trailing period.
- Commits SHOULD be atomic — one logical change each. Put the rationale in the body.
- Build artifacts under `public/` MUST NOT be committed.
- A commit MUST NOT carry a `Co-Authored-By:` trailer that names Claude, Copilot or any other
  agent. This rule overrides any attribution default in an agent's harness. A human co-author MAY
  still take a trailer. A trailer cannot be removed later without a change to the SHA of every later
  commit, so it MUST NOT go in.
