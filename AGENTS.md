# AGENTS.md

Guidance for coding agents working in this repository. See [README.md](README.md) for the human
oriented introduction.

## What this is

A [Hugo](https://gohugo.io) static site for [wickedoldgames.com](https://wickedoldgames.com): the
front page of Wicked Old Games, Jay Dolan's one-person studio; `/aces/`, the site of its game
Aces: Wind in the Wires; `/quetoo/`, the site of its game Quetoo, which was quetoo.org's own until
December 2026; `/engine/`, the Quetoo engine; and `/libraries/`, Objectively, ObjectivelyGPU and
ObjectivelyMVC. There is no build tooling beyond Hugo itself — no npm, no bundler, no SCSS.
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
  section: `aircraft/`, `media/`, `docs/`, `servers/`, `stats/`, `download/` and `host/`.
  `content/quetoo/` is Quetoo's: `news/`, `docs/`, `media/`, `downloads/`, `servers/`, `stats/` and `privacy.md`.
- `themes/wickedoldgames/layouts/` — the base templates, partials and shortcodes.
- `themes/wickedoldgames/static/` — the stylesheets, the scripts and the images.
- `static/quetoo/` — Quetoo's pictures, icons and `.well-known/`, by which Flathub knows that the site is Quetoo's.
- `layouts/` — project level overrides. A template here wins over the theme's at the same path.
  `layouts/aces/` holds the Aces landing, aircraft and media layouts, which pages select with `layout:`
  in their front matter. `layouts/quetoo/` holds Quetoo's, and `layouts/_default/` the stats, servers and
  join pages, which both games use.
- `data/aircraft.json` — the roster. Generated; see below.
- `scripts/aircraft.py` — generates it.
- `public/` and `resources/` — build output. These are gitignored and MUST NOT be edited or committed.

## Conventions

### Bump `cssVersion` after CSS changes

`baseof.html` fingerprints the stylesheet with `now.Unix` in development and with the `cssVersion`
param from `hugo.toml` in production. Any change to a `.css` file MUST be accompanied by an increment
of `cssVersion`, or deployed visitors keep the cached stylesheet.

### Three looks

The studio pages are plain: near-black, bone and one red. Everything under `/aces/` is the game's menus,
"doped linen": the palette and type of `src/cgame/aces/ui/aces.css` in the quetoo repository, in Stardos
Stencil and Libre Franklin. Everything under `/quetoo/` is dark glass and teal, in Coda, as Quetoo's menus are.

`hugo.toml` describes each as a product: its name, stylesheet, fonts, icons, social card and analytics
property. `partials/product.html` picks a page's by its address, and `baseof.html` puts `theme-studio`,
`theme-aces` or `theme-quetoo` on `<body>`. `style.css` holds the studio's look and Aces's, whose rules are all
under `.theme-aces`; `quetoo.css` holds Quetoo's; and `common.css`, which every page loads first, holds what all
three share, colored by the variables that each look sets. Keep the studio's look plainer than Aces's.

What two parts of the site both have MUST be written once: a script or a layout asks for its product, and never
gets copied for one.

The studio's logo is an old laptop with a horned, grinning flame on its screen, over "Wicked Old Games" and "No
Publisher · No DRM · No Masters" in IM Fell English SC. The SVGs in `themes/wickedoldgames/static/images/` are the
source of truth and have their type outlined; use them, and do not redraw or retype the logo. All are for dark grounds:

- `wog-lockup.svg`, the whole of it, for the front page and the social card, `social-wog.jpg`;
- `wog-lockup-wide.svg`, the laptop with the name beside it, for the studio's header and every footer;
- `wog-mark.svg`, the laptop alone, for the games' headers, and `apple-touch-icon.png`;
- `favicon.svg`, the flame alone, which is all that can be read at a tab's size.
- `wog-roundel.svg`, a disc with the laptop in it, the name curved over it and the tagline under it, for an avatar or a
  sticker. Its script, `roundel.py`, is beside `logo.py` in aces-sources' `tools/logo/`.
- `wog-avatar.svg` and `wog-avatar-mark.svg`, with a `.png` of each at 1024 pixels, for a profile picture, which a site
  crops to a circle and shows at 128 pixels or less: a square with the art well inside it. The first has the name in
  two arcs, the second the laptop alone.

### The roster is generated

`data/aircraft.json` is committed, and is written by `python3 -I scripts/aircraft.py` from aces-data's
`target/aces/models/aircraft/*/aircraft.json` (JSON with `//` comments, which the script strips) and
the aircraft tables of the aces README in the quetoo repository. Both are sibling checkouts. Regenerate
it when an aircraft is added or retuned; do not edit it by hand. Counts on the site come from it.

`/aces/media/aircraft/`, the media page's third tab, teases three aircraft of each team, which the front matter of the two fleets' pages names, and each
fleet's page holds all of its own. Each aircraft has a page too, `/aces/media/aircraft/<id>/`, with the viewer at its top:
`layouts/aces/aircraft-page.html` draws it from the roster, and its story is in `content/aces/media/aircraft/<id>.md`, without
which the site does not build. A story has three parts, Development, At the front and In the air, and takes its facts
from published histories that agree. It does not give a speed, a ceiling or an engine's power that the figures above it
contradict: those are the game's own.

### Where a model came from

Jay wants the site to be open about it. Every aircraft says who made its original model and where it was found, by
`SOURCES` in `scripts/aircraft.py`, and wears the badge of its source in `data/sources.yaml`. Take both from the
model's record, aces-data's `target/aces/docs/models-<model>.txt`; where that does not name the maker, say so, and never guess.

### Models

`static/media/aces/models/*.glb` are baked from aces-data by `scripts/models.py`; do not edit them by hand. Bake an
aircraft again when its model or its default livery changes, or the hangar goes on showing the old one: nothing checks.

A page shows one in a `.viewer`, whose `data-model` is the address of the `.glb`, and loads `viewer.js`, which brings
three.js with it: see `layouts/aces/aircraft-page.html`. Nothing in the viewer is about aircraft: Quetoo's models can use
it once something bakes them. The wheel scrolls the page until the visitor has clicked the model. The vertex colors of a
model are the game's baked occlusion, which `viewer.js` takes from the light of the sky alone, as the game does.

`static/js/vendor/three-<version>.js` in the theme is three.js, cut down to what `viewer.js` imports. To add to it or
to move to a newer one, bundle these with esbuild (`--bundle --minify --format=esm --legal-comments=inline`), and
name the file for the version:

```js
export {
  BackSide, Box3, Color, DirectionalLight, Mesh, NeutralToneMapping, PerspectiveCamera, PMREMGenerator, Quaternion, Scene,
  ShaderMaterial, SphereGeometry, Vector3, WebGLRenderer,
} from 'three';
export { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
export { OrbitControls } from 'three/addons/controls/OrbitControls.js';
```

### Teams, not sides

The Entente and the Central Powers are "teams", in code and in prose. "Side" means a brush side.

### Front matter

Every page MUST set `description`; it overrides the site level description in the SEO partial and is
used for meta and OpenGraph tags.

### Facts about Aces

Take them from the aces README, aces-data and the game's code. Invent nothing; where a fact is not
known, leave it out.

`/aces/downloads/` and `/aces/docs/server-admin/` link to GitHub's releases page and MUST NOT name a version, as releases
come several times a week. Aces shares its repository with Quetoo, whose release is the "latest", so they link to
a search for "First World War", which only the notes of an Aces release say: `description` in the engine's
`.github/workflows/release.yml`. A search for `aces-v` finds nothing. The client cards name their file in
`data-asset`, and `main.js` asks GitHub's API for the newest `aces-v` release and points each at that file, so
that the card downloads at once; the search is what a visitor gets until then, or if the API does not answer.

### Stats and servers

Each game's `stats/` and `servers/` are filled in the visitor's browser by `stats.js` and `servers.js`, from the
quetoo-stats service named by `statsApi` in `hugo.toml`. The service allows this site's origin and any localhost
port in its Apache vhost. `partials/service.html` names the game in the script's tag, and every request names it as
`product`. The games' own words, and the columns that one has and the other lacks, are in the scripts.

`/aces/join/?<host>:<port>` and `/quetoo/join/?<host>:<port>` open the game on a server. The master server's
Discord notices link to them, so their addresses MUST NOT change.

### Quetoo's addresses

quetoo.org redirects each address to the same one under `/quetoo/`, and released games, Discord notices, Flathub
and other sites link to it there. A page of Quetoo's MUST NOT move without an alias.

### Support

`/support/` and the dialog after a download share `partials/support-panel.html`, a button that opens the studio's Ko-fi
page (`kofi` in `hugo.toml`) in a new tab. The `support-dialog` shortcode puts the dialog in a
page, and `main.js` opens it once a download from that page starts.

### Facts about the engine and the libraries

`/engine/` takes its facts from the quetoo repository's README and AGENTS.md and from Quetoo's
docs and news. `/libraries/` takes them from the READMEs of the Objectively, ObjectivelyGPU and
ObjectivelyMVC repositories. All four are sibling checkouts. As with Aces, invent nothing.

### Placeholders

Screenshots do not exist yet (quetoo#1255 will supply them). Where a picture belongs, use the
`placeholder` shortcode (`type` of `image` or `video`, an `id` and a `caption`); it is a visible TODO
marker. A real image drops in with the `figure` shortcode, which is lightbox enabled.

### Analytics

Google Analytics is injected only under `hugo.IsProduction`, and only for a product whose `analytics` is set in
`hugo.toml`. The ID is a Tag Manager container (`GTM-...`, which the partial loads with `gtm.js`) or a GA4 property
(`G-...`, loaded with `gtag.js`). All three products share one container. Keep it
off in development.

### 404

`404.html` builds to `public/404.html`; Apache uses it as its `ErrorDocument`.

## Style

- Match the surrounding code. Templates use two space indentation; CSS and JS follow the existing
  files.
- Text files MUST end with a newline.
- Prose is Jay's voice: plain, direct and short. Say what a thing is, what it does and what to do with it, in
  whole sentences, then stop. Leave out aphorisms, wry closing lines, rows of clipped fragments, aircraft with
  feelings, and headings that need decoding. Read `content/aces/_index.md` and Quetoo's news before writing copy.
- No emoji, in code, copy or commit messages. Quetoo's pages have a few on purpose; leave them alone.
- Run Python with `-I`.

## Commits

- The subject MUST be imperative, 100 characters or fewer, with no trailing period.
- Commits SHOULD be atomic — one logical change each. Put the rationale in the body.
- Build artifacts under `public/` MUST NOT be committed.
- A commit MUST NOT carry a `Co-Authored-By:` trailer that names Claude, Copilot or any other
  agent. This rule overrides any attribution default in an agent's harness. A human co-author MAY
  still take a trailer. A trailer cannot be removed later without a change to the SHA of every later
  commit, so it MUST NOT go in.
