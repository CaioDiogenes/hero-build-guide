# Improvement plan

Review of 2026-12-28. Sizes are relative: S, M, L.

**Status:** done and deployed the same day: phases 1 and 2, the image plan, and 4.1 to
4.4, 4.7 and 4.8. Compact cards apply to phones only. From 4.5 only the repeated header styles were
merged.

**Left:** 3.1 (needs Cloudflare setup and your decision), the rest of 4.5, 4.6 and phase 5.

The tables below describe the app as it was before the changes.

## Where the app stands

| Check | Result |
| --- | --- |
| Production build | 6 s cold (9 s with CLI start), 5 s warm |
| Unit tests | 105 of 105 pass, 13 s |
| First load | 808 kB of JS and CSS, 214 kB compressed |
| Firebase share of first load | about 460 of 803 kB of JS (58%) |
| Images in `public/data/assets` | 181 files, 1.5 MB |
| Home page height on a 390 px phone | 45,900 px (93 cards of 468 px) |
| `npm run validate:data` | passes, but expects 90 heroes while the site has 93 |

Already in good shape, leave as is: lazy routes, OnPush and zoneless, the Firestore offline cache,
lazy images, no duplicate image files, no unused style classes, one audited write path.

Build speed is not a problem. No work is planned for it.

Not checked: a real phone, a slow network, a Lighthouse run, and the editor save flows (nothing was
saved). Phone numbers come from a 390 px frame in desktop Chrome.

## Phase 1: fix what is broken or risky

| # | Problem | Change | Size |
| --- | --- | --- | --- |
| 1.1 | "Back to heroes" on a hero page links to `/`, so search and filters are lost | Return to the last list address | S |
| 1.2 | A missing script or image returns `index.html` with status 200 and is cached for an hour | Small Worker that returns 404 for missing files | S |
| 1.3 | Hashed JS and CSS are cached for 1 hour only | `max-age=31536000, immutable` in `public/_headers`. Only after 1.2, else a broken file could stick for a year | S |
| 1.4 | `scripts/validate-heroes.mjs` expects 90 heroes, so the next `npm run sync:heroes` will report errors | Drop the fixed per-faction counts, require at least one hero per faction | S |
| 1.5 | `npm run format:check` fails on 13 files on Windows, only because of CRLF line endings | `.gitattributes` with `eol=lf` | S |
| 1.6 | The untracked `.github/` workflow would publish to GitHub Pages and replace the redirect if committed | Delete it; add `pdf/`, `hero-screenshots/` and the note files to `.gitignore` | S |
| 1.7 | `public/data/heroes/*.json` (70 kB) is deployed but the app never reads it | Move to `data/heroes/` and update the scripts | S |

## Phase 2: usability and layout

| # | Problem | Change | Size |
| --- | --- | --- | --- |
| 2.1 | Phone home page is about 54 screens long; on desktop only one row of cards is visible | Compact card: portrait, name, faction, tier and types in one row of about 90 px. Page drops to about 9,000 px on a phone | M |
| 2.2 | Home has two search boxes (header and filter bar) | Keep one. On home, the header search filters the list | M |
| 2.3 | Title, intro and filters push the first card to 485 px on desktop and 552 px on a phone | Shorter page header, tighter filter bar | S |
| 2.4 | Hero page shows the PvP talent twice | Keep one | S |
| 2.5 | Eight heroes show "-" as placement | Treat "-" as not set | S |
| 2.6 | Header and sidebar repeat the same links; "Introduction" and "About" are one page under two names | One link list from `navigation.ts`, one name per page | S |
| 2.7 | "Sign in" is the most prominent button although only editors gain from it; a failed sign-in is silent | Quieter button, error message | S |
| 2.8 | Match draft visitors cannot open a hero's build, and artifact names only show on hover | Tap a hero to see the build and artifact name | M |
| 2.9 | Items page says "14 heroes" but cannot show which | Tap an item to list those heroes | M |
| 2.10 | Small grey text is just under the 4.5:1 contrast minimum; phone search and menu are 38 px high | Lighter `--color-text-subtle`, 44 px targets | S |
| 2.11 | Shared links have no preview, and the site cannot be added to a home screen properly | Open Graph tags, web manifest, touch icon | S |

## Phase 3: speed

Image work is in its own file, `IMAGE_PLAN.md` (steps I1 to I3).

| # | Change | Gain | Size |
| --- | --- | --- | --- |
| 3.1 | Visitors read a cached snapshot and do not load Firebase; editors load it on demand | About 460 kB less JS, and no daily visitor limit | L |

### 3.1 in detail

Today each first visit reads 93 hero documents, so the free 50,000 reads allow about 540 visits a day.

1. A scheduled Worker copies heroes, items and lineups from Firestore into Cloudflare KV every 15
   minutes. Reads become a fixed daily amount whatever the traffic.
2. Visitors fetch that JSON.
3. Firebase is imported only when someone presses "Sign in" or has signed in before. Editors keep
   live data.

Cost: visitors can see data up to 15 minutes old, and the data services get two sources. Check the
Cloudflare free limits before starting.

## Phase 4: code clean-up (no visible change)

| # | Duplication | Change | Size |
| --- | --- | --- | --- |
| 4.1 | Picture with fallback is written in hero card, hero page, draft card, A-Hero guide and item card | One `app-portrait` component. Do this before 2.1 | M |
| 4.2 | Five search filters behave differently (title, punctuation, ordering) | One search and ranking function | M |
| 4.3 | `isEditor` set up 4 times; sign-in code in header and mobile menu | `injectIsEditor()` and one auth component | S |
| 4.4 | Tier order defined in `hero-filter.util.ts` and `draft-roster.ts` | One constant | S |
| 4.5 | Guide pages repeat header, loading and error markup; section header styles repeat in 4 files | `app-page-header`, one guide wrapper, global style | M |
| 4.6 | `match-draft.ts` mixes editing state and view | Move editing operations to a small store | M |
| 4.7 | `migrate:heroes` was one-time, `list:hero-routes` has no user in the app | Remove | S |
| 4.8 | Two editors saving the same hero: the last one silently wins | Reject the save if the hero changed since the popup opened | S |

## Phase 5: upgrades

Angular 22, `@angular/fire` 22 and Firebase 13, as its own deploy. `npm audit --omit=dev` reports 5
high findings, all from a gRPC library that is not in the browser bundle.

## Order

1. Phase 1.
2. 4.1, then Phase 2.
3. `IMAGE_PLAN.md`.
4. 3.1, if wanted.
5. Rest of Phase 4, then Phase 5.

Each step ends with `npm test`, `npm run build`, `npm run format:check` and a `PATCH_NOTES.md` entry.

## Owner decisions

- [ ] 3.1: is data up to 15 minutes old acceptable for visitors?
- [ ] 2.1: compact cards everywhere, or on phones only?
- [ ] 1.6: delete the local `.github/` workflow?
