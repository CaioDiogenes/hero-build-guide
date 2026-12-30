# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Continuing work

Read `PATCH_NOTES.md` first: it lists what changed in each deploy and what is still open under "Next
session". Update it with every deploy, and add the visible changes and new or updated hero slugs to
`public/data/updates.json` (shown on `/updates`, one entry per date, newest first; no names or emails). Commit, push or deploy only when the owner asks. To publish:
`npm run deploy:cloudflare` (needs `npx wrangler@4 login` once). If `firestore.rules` changed, publish the
rules first: the app may depend on them. The site is at
https://hbg.hero-build-guide.workers.dev, set up in `wrangler.jsonc` (static files; unknown page
addresses serve `index.html`; KV binding `DATA`), `worker/index.js` (runs only for addresses without a
file: serves `/api/data` and answers 404 for anything with a file extension; do not add
`run_worker_first`, which stops that 404) and `public/_headers` (hashed JS and CSS are cached for a year,
`data/assets` for 7 days). Never give JS or CSS a long cache without that 404. The old GitHub Pages
address (branch `gh-pages`) only serves `redirect/index.html`, which opens the same page on the new
site and passes saved Tools levels in the URL hash; `importToolsProgress()` (`core/utils/`) validates
and stores them once, before the app starts. Publish changes to the redirect with
`npx angular-cli-ghpages@latest --dir=redirect`. A new site address must be changed there and added to
Firebase's authorized domains.
`good to know.txt` holds the owner's game notes (costs, store list); it is local only, not in git.

## Commands

```bash
npm start                 # dev server at localhost:4200 (ng serve)
npm run build              # production build, outputs to dist/
npm test                   # run unit tests (Vitest via @angular/build:unit-test)
npm run validate:data      # validate all hero JSON files in data/heroes/
npm run test:worker       # Node tests for worker/
npm run format              # prettier --write across src/, scripts/ and worker/
npm run format:check        # prettier --check (same scope) — run before considering work done
npm run deploy:cloudflare  # build and deploy to Cloudflare

npm run backup             # public Firestore data -> data/heroes/, items.json, lineups.json (no key)
npm run sync:heroes        # backup, then validate

# needs GOOGLE_APPLICATION_CREDENTIALS pointing at a Firebase service account key
npm run restore -- <slug> lineups/<id> <type>/<slug>   # dry run: compare the backup with the database
npm run restore -- --all --apply                       # write the differences, with audit entries
```

To run a single test file, pass a path filter to the Vitest-backed test runner, e.g.
`npm test -- src/app/app.spec.ts`. There is no separate lint script — Prettier is the only
formatting gate (`.prettierrc`: single quotes, 100 print width, `angular` parser for `*.html`).

**After editing any file under `data/heroes/*.json`, run `npm run validate:data`.** It
hard-fails on required fields, valid `tier`/`types` enums (sourced from
`core/constants/hero-taxonomy.json`), a faction without heroes, and
duplicate `id`/`slug`. It also **warns** (non-fatal) on missing icon assets for portraits, gems,
artifacts, stigmata, and collections (see the icon-mapping pattern below) and on PNG files named
`.webp`.

**Do not write comments in code** (no `//`, `/* */`, `/** */` or `<!-- -->`). Use clear names, and put
anything that needs explaining in this file.

## Architecture

Angular 22 standalone components throughout — no NgModules, `standalone: true` omitted (implicit
default). Component classes use **no `Component` suffix** (`HeroCard`, `AppShell`, `Chip`, not
`HeroCardComponent`) — this is an enforced convention, not an accident. All feature routes are
lazy-loaded via `loadComponent` in `src/app/app.routes.ts`.

**`src/app/`**
- `app.routes.ts` — all route definitions; the root path (`''`) is the hero directory (the home
  page). `/heroes` redirects there (query params survive the redirect); hero details stay at
  `/heroes/:slug`. Links to the home page use `HOME_LINK_ACTIVE_OPTIONS`
  (`core/constants/navigation.ts`) so `?search=`/filter params don't drop the active highlight
- `core/`
  - `services/` — `HeroService`, `GuideService`, `ItemService`, `HeroImageService` (portraits) and
    `ItemImageService` (icons of all four item types). All URL building goes through
    `AppPathService.getUrl(path)` — no service builds a `new URL(...)` itself.
  - `models/` — `Hero`, `HeroFaction`, `HeroNavigation`, guide page shapes, etc. (all suffixed
    `*.model.ts`)
  - `constants/` — `factions.ts` (`FACTIONS`, `FACTION_NAVIGATION`, `getFactionBySlug`),
    `hero-options.ts` (`HERO_FACTION_OPTIONS`/`HERO_TIER_OPTIONS`/`HERO_TYPE_OPTIONS`, all derived
    from `hero-taxonomy.json`), `hero-taxonomy.json` (the single source of truth for the
    faction/tier/type lists — read by both the Angular constants above *and*
    `scripts/validate-heroes.mjs`, so they can't drift), `artifact-icons.json` (see below),
    `firebase-config.json` (the Firebase web app config — not a secret, safe to commit; the worker
    and backup read it too), `hero-fields.json` (every `Hero` field, in file order; used by the backup
    and by restoring an old version)
- `features/` — one folder per route: `heroes` (`hero-directory`, `hero-detail`, `hero-card`,
  `hero-filters`, `hero-history`, `hero-form` — the shared reactive form embedded by both `hero-edit` and
  `hero-add`, which are modal content, not routes — see "Collaborative hero editing" below),
  `factions/faction-details`, `guide` (`guide-index` plus one folder per guide page:
  `beginner-team`, `a-hero-pve`, `cc-dot`, `acronyms-faq`, `credits`), `about`, `match-draft`, `tools`, `updates`
- `layout/` — `AppShell` wraps every route (header, sidebar, mobile-navigation, footer,
  `router-outlet`); it auto-closes the mobile menu on `NavigationEnd`. The header holds
  `HeroSearch` (`layout/hero-search/`) right under the nav links: live hero suggestions (click or
  arrow+Enter opens a hero), plain Enter navigates to `/?search=`, which `HeroDirectory` follows
  via `queryParamMap`. On the home page it is the only search box: it shows no suggestions and filters
  the list while typing. `DirectoryStateService` keeps the list's query params so "Back to heroes"
  restores them. The header's height is the `--header-height` token (`_variables.scss`,
  differs per breakpoint) — the sidebar and app shell offset by it, so never hardcode it
- `shared/components/` — presentational components: `tier-badge`, `faction-badge`,
  `faction-icon` (renders the faction's in-game emblem — use it anywhere a faction is shown;
  `faction-badge` already embeds it),
  `chip`, `panel`, `status-message`, `build-section`, `modal` (native `<dialog>` wrapper — see
  "Collaborative hero editing" below), `tag-list-input` (a `ControlValueAccessor` chip editor for
  the `string[]` fields on `Hero`, used throughout `HeroForm`; its optional `options` input drives
  a suggestion dropdown), `portrait` (picture with a first-letter fallback; the parent sets size and
  border on the element, `--portrait-position/-text/-background` adjust it), `auth-controls` (sign in,
  sign out and the sign-in error, used by the header and the mobile menu)

**Where content comes from:** `ContentService.watch()` (`core/services/`) is the only source of heroes,
items and match drafts. Visitors get one cached copy from `/api/data` and do not load Firebase. Signed-in
people read Firestore live. If `/api/data` fails (as on `ng serve`), everyone reads Firestore. The worker
(`worker/content.js`) keeps the copy in KV: at most once a minute it reads `meta/content.updatedAt`, which
every write stamps, and rebuilds only if it changed (or after a day). Hidden heroes are left out.
Changes made in the Firebase console do not stamp it.

**Firebase loading:** nothing imports `firebase/*` except `core/firebase/firebase-client.ts`, which
`FirebaseService.load()` imports on demand; keep it that way or visitors download it again. It is loaded
for people who signed in before (`core/utils/session-flag.ts`) and when someone points at, focuses or
touches "Sign in", so the popup is not blocked. `AuthService.signedIn$` chooses cached or live content.

**App setup:** Firestore uses a persistent multi-tab cache. All lazy routes are preloaded, and the router
restores scroll positions; navigations that only change filters pass `scroll: 'manual'`. Streams read
with `toSignal()` need a `catchError`, because an errored signal throws in the template.

**re2js:** `package.json` points `re2js` at `vendor/re2js-stub`. Firestore bundles that 150 kB regex
engine only for pipeline regex functions, which this app does not use. To use them, remove the
`re2js` dependency and run `npm install`. The stub's version must keep satisfying the range
`@firebase/firestore` asks for, otherwise npm installs the real package next to it.

**Navigation links** for the sidebar and mobile menu live in `core/constants/navigation.ts`
(`MAIN_LINKS`, `HEADER_LINKS`, `GUIDE_LINKS`). From 900px up the header is one row (links, search, account) and the
sidebar holds factions and guide pages. The sidebar collapses to an icon rail (remembered in
localStorage `hbg-sidebar`); its widths are the `--sidebar-width` and `--sidebar-width-collapsed`
tokens. Every link needs an `icon`, a name from `shared/components/nav-icon/`.

**Shared helpers** (`core/utils/`): `createImageFallback(source)` hides a broken picture until its URL
changes; `createSuggestionList()` holds the keyboard and open/close logic of both search boxes;
`toGuideResult` loads the guide pages; every text filter uses `includesText`/`rankByName`
(`text-search.util.ts`, ignores case, apostrophes and punctuation); `injectIsEditor()` gives the
editor flag; `TIER_RANK` (`hero-options.ts`) is the tier order. Every Firestore write goes through
`AuditedWriteService` (`core/services/`), which saves the document and its audit entry in one
transaction.

**Tests:** specs check behavior through the page, with `createTestHero()`, `stubDialog()` (jsdom has no
`showModal`) and `provideTestServices()` from `src/app/testing/`. `vitest.config.mts` isolates spec files,
because the Firebase mocks in `firestore-writes.spec.ts` do not work when files share modules. GitHub runs
the checks on every push (`.github/workflows/checks.yml`); it never deploys.
`guide-pages.spec.ts` loads the real guide JSON.

**Security headers:** `public/_headers` sets a Content Security Policy and the other browser
protections for every page. A new outside service (script, request, frame or image host) must be added
there, or the browser blocks it; `ng serve` does not apply the file, so check with
`npx wrangler@4 dev` after a build. `inlineCritical` is off in `angular.json` because it adds an inline
script that the policy blocks.

**Leaving a popup:** `Modal` takes `confirmClose`; the hero popups pass `HeroForm.confirmDiscard`, so
unsaved edits are not lost by Escape, the backdrop or Cancel. Use `requestClose()` for anything the
user presses and `dismiss()` after a successful save.

**Data loading pattern:** guide/faction content lives as static JSON under `public/data/` (not an
API), fetched with `HttpClient` and cached via `shareReplay({ bufferSize: 1, refCount: true })`.
URLs for that content are always resolved via `AppPathService.getUrl(path)`, which builds against
`document.baseURI` rather than a root-absolute path — so the app also works when it
is served from a subpath. Every new
data/asset fetch must go through this service. **Hero data is the exception** — see below.

**Hero data:** lives in Firestore (collection `heroes`, one document per hero, doc ID = hero
`slug`), not static JSON — this is what lets editors add and change heroes in the app. `HeroService`
emits heroes sorted by name, reads a placement of `-` as not set (`withoutPlaceholders`), and drops
`hidden` heroes for everyone but editors. `updateHero(hero, opened)` saves only if the live hero still
equals the one that was opened. `addHero()` sets `addedAt` (the date shown on `/updates`), which the
rules never allow to change. The shape is the `Hero` interface in `core/models/hero.model.ts`; add new
fields there, in `hero-fields.json`, in `firestore.rules`, and keep them in `HeroEdit.onSave()`.
`data/` is a generated backup (not deployed); `.github/workflows/backup.yml` commits it daily to the
`backup` branch. Hand edits there don't affect the live app unless restored.

**Icon-mapping pattern (portraits/gems/artifacts/stigmata/collections):** each type has a folder under
`public/data/assets/` (stigmata use `stigmas/`). `ItemImageService.getImageUrl(type, name)` returns the
picture uploaded by an editor if there is one, else the built-in file: `<slug>.webp`, where the slug is
the name lowercased, without apostrophes, other characters as dashes. Artifact art mixes extensions, so
artifacts are looked up in `core/constants/artifact-icons.json` (a generated `{slug: filename}`
manifest) instead.

Icons are wired into `hero-detail` via `Chip`'s optional `icon`/`iconSize` inputs and
`BuildSection`'s matching `iconFor`/`iconSize` inputs (`iconFor: (item: string) => string |
undefined`, resolved per chip). Current sizes: gems 32px (default), stigmata/collections 50px,
artifacts 60px — each `<app-build-section [iconSize]="N">` call sets its own. An item with no
matching icon renders as a plain text chip with no request/error — `ItemImageService.getImageUrl`
returns `undefined` for unmapped names (artifacts) or `Chip`'s `(error)` handler hides a 404'd
`<img>` (everything else). `scripts/validate-heroes.mjs` has a matching warn-only check for each
icon type, so a missing/misnamed asset shows up in `npm run validate:data` output instead of
silently degrading in the UI.

**Collaborative hero editing:** only allowlisted editors can add or edit heroes — being signed in
with Google (via `AuthService`, `core/services/auth.service.ts`) is not enough by itself.
`AuthService.isEditor$` derives editor status from whether a doc exists at
`editors/{uid}` in Firestore; that collection is not client-writable, so it's managed exclusively
via `scripts/manage-editors.mjs` (`npm run editors -- add|remove|list <email>`) or directly in
the Firebase console. `hero-directory`/`hero-detail` only render their "Add hero"/"Edit hero"
triggers when `isEditor()` is true, and `firestore.rules` independently re-checks the same
`editors/{uid}` existence before allowing any write — the UI check is convenience, the rules
check is the actual enforcement.

Add/edit happens in a modal, not a routed page — clicking "Add hero" or "Edit hero" opens
`HeroAdd`/`HeroEdit` (`features/heroes/hero-add/`, `features/heroes/hero-edit/`) inline over the
current page via the shared `Modal` component (`shared/components/modal/`, a native `<dialog>`
wrapper: presence in the DOM *is* the open state, mirroring how `MobileNavigation` already works
— no separate `open` input). Close it with `modal.dismiss()`, which plays the closing animation
before `closed` fires. Setting `heading` gives the wide form layout (title bar, full screen on
phones). Keep `backdrop-filter` off its backdrop: it makes the popup lag. Angular cancels an event whose
template handler returns `false`, so handlers on the dialog must return nothing (an inline
`flag = false` blocked every field in the popup once). Both wrap the shared
`HeroForm` (`features/heroes/hero-form/`),
which emits a `HeroDraft` (`Hero` minus `id`/`slug`); the caller attaches the slug — generated
from the name via `core/utils/slug.util.ts` for new heroes, checked for uniqueness against the
live database inside the transaction (`addHero()` resolves to `false` if the slug is taken). Because `hero-detail` stays mounted underneath the edit modal
and reads Firestore live, closing the modal after a successful save shows the updated data with
no extra refetch. There is no review queue — writes go live immediately. Every
`HeroService.addHero()`/`updateHero()` call is one transaction that also appends an entry to the `heroEdits` Firestore
collection (`heroSlug`, `editorUid`/`editorEmail`, `previousValue`, `newValue`, `timestamp`) — an
append-only audit trail that exists specifically *because* there's no review step. Editors read it on the
hero page ("History") and can restore the version from before any change. Heroes are never deleted;
editors hide them.

For the closed-vocabulary fields (stigmata, collections, artifacts, gems — the game rarely
introduces genuinely new ones), `HeroForm` derives suggestion lists from every hero already in
Firestore via `HeroService.getDistinctValues()`, and passes them to `TagListInput`'s optional
`options` input, which shows a filtered dropdown while typing. Typing something not in the list
is still accepted as freeform on Enter/Add — the dropdown is a convenience, not a restriction, so
new game content is never blocked.

**Items (stigmata, artifacts, collections, gems):** `ITEM_TYPES` (`core/constants/item-types.ts`)
describes the four types. Editors save a name and picture with `ItemEditor` (`shared/components/`), used
in `HeroForm` (through `item-add`) and on the Items page (`/tools/items`, `features/tools/items/`, public
list; tapping an item lists the heroes using it; editor-only changes). `toIconDataUrl()` crops the picture to a 128px square data URL, stored in
Firestore `<type>/{slug}` by `ItemService` (public read, editor-only write, audit in `itemEdits`; the
first stigma saves are in `stigmaEdits`), because Firebase Storage needs a paid plan.
`injectItemNames(type)` lists names used by heroes plus saved ones (and the calculator weapons for
artifacts). Items cannot be renamed or deleted in the app. `validate:data` still warns about items
without a file.

**Hero portraits:** `HeroImageService.getImageUrl(hero)` returns `hero.portrait` (a 128px data URL an editor
picked in `HeroForm` with `ImagePicker`, stored in the hero document) or else
`assets/heroes/<slug>.webp`. Some hero documents still have an old, unused `image` path; the form drops
it on save.

**Match draft** (`/match-draft`, `features/match-draft/`): per team tab 1–5, an enemy formation and
the counter formation, each 2 rows × 3 slots (`core/models/lineup.model.ts`: indexes 0–2 front row,
3–5 back, empty = `null`; a filled slot is `{ hero, artifact? }` so equipment moves with the
hero — `LineupService` also upgrades older drafts whose slots were bare slug strings), styled
after the in-game match screen. Editors equip artifacts per hero via `artifact-picker` (the
hero's recommended `Hero.artifacts` first, then every artifact in use). The board drafts
`DraftHero`s (`core/models/draft-hero.model.ts`) from `DraftHeroService`, which merges Firestore
heroes with the A-heroes in `public/data/guide/a-hero-pve.json` (plus draft-only A-heroes the
guide doesn't cover, listed in `core/constants/extra-a-heroes.json` as `{ id, name, image }`); A-heroes are stored as
`a-hero:<id>` (no faction/tier in our data — the card shows an "A-Hero" label instead). A-hero
portraits live in `public/data/assets/a-heroes/<id>.webp`, referenced by each entry's optional
`image` field (also shown on the A-Hero PVE guide page). Stored in Firestore `lineups/{1..5}`
via `LineupService` (public read, editor-only write, every save also appended to `lineupEdits` —
same allowlist and audit pattern as heroes). Editors drag with `@angular/cdk/drag-drop`: roster →
slot places, slot → slot swaps, slot → roster removes; click a slot then a hero does the same
without dragging. Outside editing, a slot links to the hero's build and the equipped artifacts are
listed under the board. Placing from the roster always adds a new copy (replacing only the target
slot), so the same hero can fill several slots. The roster strip is its own component
(`draft-roster`, pinned to the viewport bottom in edit mode) and joins the board's
`cdkDropListGroup` through DI; the team tabs are `draft-team-tabs`. Editing is offered only once the
lineups are live (`canEdit`), so a cached copy is never saved over newer data.

**Tools** (`/tools`, `features/tools/`): public upgrade calculators. One search bar (`item-search`)
finds heroes and weapons (artifacts); the chosen item decides which calculator shows: awakening
copies for a hero, upgrade material for a weapon. Cost tables and the evil/divine weapon lists live
in `core/constants/upgrade-costs.ts` (normal artifacts are left out because their costs are
unknown; the evil costs for levels 17–20 are inferred from the confirmed 15,900 total, not read in
game), the math in `core/utils/upgrade-cost.util.ts`. Hero copies also show their price in faction crystals from `SUMMON_STORE` (per faction: price and
the slugs sold in game); heroes not listed there show "Not in the store". Progress is remembered per hero/weapon in
localStorage via `storedSignal()`.

Firestore security is defined in `firestore.rules` (public read on heroes, items, lineups and
`meta/content`; writes require `isEditor()` plus field/enum checks mirroring
`scripts/validate-heroes.mjs`; the edit logs are create-only, and editors may read `heroEdits`;
`editors` is read-only to its own owner, never client-writable); deploy changes with
`npx firebase-tools deploy --only firestore:rules --project hero-build-guide` (add `--dry-run` to only
compile). `scripts/restore.mjs` and `scripts/manage-editors.mjs` use `scripts/firebase-admin.mjs`, which
needs `GOOGLE_APPLICATION_CREDENTIALS` pointing at a service account key — never commit that key;
`.gitignore` already excludes `*firebase-adminsdk*.json`/`*serviceAccountKey*.json`.

**Updates page** (`/updates`): notes come from `public/data/updates.json`; heroes with an `addedAt` date are
added to it automatically.

**Guide content:** `public/data/guide/*.json` (`introduction`, `beginner-team-building`,
`a-hero-pve`, `cc-dot`, `acronyms-faq`, `credits`, `navigation`), loaded by `GuideService`.

**Styles** (`src/styles/`)
- Single dark theme only — no light/dark toggle. All design tokens are CSS custom properties in
  `_variables.scss`: colors, tier colors (`--tier-s-plus/-s/-a/-b`), faction colors
  (`--faction-<name>`), spacing (`--space-1`–`--space-7`), radii, shadows, transitions
- `_mixins.scss` provides `page-hero`, `eyebrow-label`, `card-surface`, `respond-min`/
  `respond-max`, and `faction-variants($property)` (generates one
  `&[data-faction='<slug>'] { <property>: <color> }` block per faction from the `$faction-colors`
  map — use this instead of hand-writing per-faction selectors). Component styles use these via
  `@use 'mixins' as *;` — `angular.json`'s `stylePreprocessorOptions.includePaths: ["src/styles"]`
  makes `src/styles/*` resolvable from any component `.scss` regardless of nesting depth, so
  always `@use 'mixins'` / `@use 'variables'` by that bare name, not a relative path.
- Component styles live next to their component as a sibling `.scss` file, set via `styleUrl`

**Factions:** `superman`, `technology`, `dark`, `nature`, `god`, `universe` — each has a
`--faction-<name>` CSS variable, a `/factions/:slug` route, and its own hero JSON file. The
faction list is centralized in `core/constants/factions.ts` — don't hardcode it elsewhere. Each
faction's name/description is built from its slug there (look one up with
`getFaction(id)`), and its icon is the in-game emblem at
`public/data/assets/factions/<slug>.webp` (transparent, 96×96). Its color — sampled from that
emblem — lives only in `_variables.scss`/`$faction-colors`, applied via
`[data-faction]` + `faction-variants()`, or `faction-nav-link()` for nav links.

**Guide version:** `core/constants/guide-version.ts` (`GUIDE_VERSION`) drives the header,
footer and credits; bump it with each new guide PDF alongside `public/data/guide/*.json`.

**TypeScript:** `strict: true` plus `noImplicitOverride`, `noPropertyAccessFromIndexSignature`,
`noImplicitReturns`, `noFallthroughCasesInSwitch`, `resolveJsonModule: true` (needed for the
`.json` constant imports above), and Angular's `strictTemplates`/`strictInjectionParameters`/
`strictInputAccessModifiers` are all on.
