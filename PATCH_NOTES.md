# Patch notes

Newest first. Add an entry here for every deploy, and keep "Next session" up to date.

## Next session

Waiting on the owner:

- [ ] Try one save as an editor (open a hero, Save changes) to confirm the new rules accept it. It
      adds one history entry.
- [ ] Turn on two-step verification for every editor's Google account, and check that Google is the
      only sign-in method enabled in Firebase.
- [ ] Upload a picture for Demonic Solari (edit the hero).
- [ ] Check in game: the gems "Accuracy" (only on Eve) and "Balas" (only on Sovereign).
- [ ] Confirm that "Nadja" in the store notes is Wadjet (a guess).
- [ ] Check the Evil weapon costs for levels 17–20 in game. The site uses 500 for 17–18 and 600 for
      19–20, so that the total matches 15,900. The notes say 600 and 800.
- [ ] Confirm the awakening rules: can every hero on the site reach Awakening Skill?
- [ ] Optional: upload a picture for Prophet's Blessing (Tools > Items > Artifacts).
- [ ] Check on an iPhone: the Tools page, and whether the hero popup feels smooth.

To decide:

- [ ] Optional: let editors rename and delete items.
- [ ] Make the rules refuse a save without its history entry (needs Java for the Firestore emulator
      to test it; a wrong rule would block every save).
- [ ] Firebase App Check, so other sites cannot use the database quota.
- [ ] Link previews with the hero's name and picture (the worker would fill the page's preview tags).
- [ ] Install and use offline (service worker).
- [ ] Visitor statistics (Cloudflare Web Analytics; allow it in `_headers`).

## 2026-12-29: navigation redesign, phone layout and security headers

Visible

- One-row header (desktop and phone) with a highlighted current page.
- Sidebar with icons that collapses to a narrow strip and remembers it.
- Phones: smaller match draft hero picker, tidier hero page buttons, calculator levels on their own rows.
- Share button on hero pages, back to top button on long pages.
- Editors: a warning before unsaved hero changes are lost, and an Editor / View only label.

Behind the scenes

- Security headers in `public/_headers` (Content Security Policy, no framing).
- The rules only accept a history entry with the signed-in account's email.
- The page reloads if a script is missing after a new deploy. Added `robots.txt`.

## 2026-12-28: data safety, speed and editor tools

Visible

- Visitors read a cached copy of the data and no longer download Firebase: first load 810 to 346 kB.
- Editors: hide a hero, see its history and undo a change.
- Newly added heroes appear on the Updates page by themselves.

Behind the scenes

- Full backup (heroes, items, match drafts) without a key, daily on GitHub; `npm run restore`.
- GitHub runs format, tests, build and data checks on every push.
- Angular 22, Firebase 13, `@angular/fire` removed, no known vulnerabilities in app packages.

## 2026-12-28: Updates page

- New page `/updates`, linked in the header and mobile menu: recent changes, new and updated heroes and
  image work. Its text is in `public/data/updates.json`.

## 2026-12-28: review clean-up

Visible

- Phones: compact hero cards, so the home page is about a quarter as long.
- One search box: on the home page the header search filters the list.
- "Back to heroes" keeps the search and filters.
- Items page: tap an item to see which heroes use it.
- Match draft: tap a hero to open the build; equipment is listed under the board.
- Hero page shows the PvP talent once, and "-" placements show as "Not specified".
- Header and sidebar no longer repeat links. "About" is now only "Introduction".
- A failed sign-in shows a message. A save is refused if the hero changed since the popup opened.
- Link preview and home screen icon.

Behind the scenes

- Missing files return 404 (new `worker/index.js`), so scripts are cached for a year.
- 66 icons converted to real WebP (785 to 155 kB).
- Shared picture and sign-in components, one search function.
- Hero backup files moved to `data/heroes/` and no longer deployed. Removed the one-time migrate and
  route list scripts and the old GitHub Pages workflow.
- The data check no longer expects 90 heroes.

## 2026-12-10: Ignis in the summon store

- Tools: Ignis now shows a price of 120 universe crystals per copy.

## 2026-12-08: code cleanup and tests

- No visible changes, except: pressing arrow up first in the header search now goes to the last hero (it
  skipped one), and a hero card shows a newly uploaded picture without a reload.
- Shared code for saving to Firestore, broken pictures, both search boxes and the guide pages.
- Tests went from 46 to 105. They cover the hero pages and popup, filters, search, factions, guide pages,
  mobile menu, match draft roster and Firestore saves.

## 2026-12-08: hero pictures

- Editors can choose a hero's picture in the add and edit hero popup. It is saved with the hero.
- Firestore rules allow the new `portrait` field on heroes.

## 2026-12-08: Items page

- New page, Tools > Items: lists every stigma, artifact, collection and gem with its picture and how
  many heroes use it. Editors can add items and change pictures there.
- The hero popup can also add artifacts, collections and gems.
- Uploaded pictures show on hero pages, in match draft and in the calculators.
- Firestore rules now cover `artifacts`, `collections`, `gems` and `itemEdits`.

## 2026-12-08: add stigmata with a picture

- Editors can save a new stigma, or a new picture for an existing one, in the add and edit hero popup
  ("+ New stigma or image").
- New Firestore rules for `stigmata` and `stigmaEdits`. Hero and match draft rules are unchanged.

## 2026-12-08: GitHub Pages redirects to Cloudflare

- The site's address is now https://hbg.hero-build-guide.workers.dev. Old links open the same page
  there. Keep the GitHub repo and its Pages setting on, or old links stop working.
- Saved Tools levels are copied over on the first visit from the old address.
- The owner confirmed that sign-in and saving a hero and a match draft work on the new site, with the
  stricter Firestore rules.
- Removed the GitHub Pages deploy tool. Do not commit the local `.github/` workflow: it would deploy
  the app to GitHub Pages.

## 2026-12-08: Cloudflare and popup typing fix

- The site is also live on Cloudflare. This version is not on GitHub Pages.
- Fields in the add and edit hero popup accept typing again (broken by the previous release).
- The suggestion list closes after adding a tag, so it no longer covers the next field.

## 2026-12-08: smoother hero popup and Tools fix on phones

Add and edit hero

- New popup layout: grouped fields, wider on desktop, full screen on phones. Cancel, Save and errors
  stay visible at the bottom.
- Opens and closes with a short animation, and the slow background blur is gone.
- Releasing the mouse outside the popup after selecting text no longer closes it.

Tools page

- The Clear button no longer runs off the screen with long names on phones.
- The awakening cost table fits on very small phones.

## 2026-12-08: store prices and mobile (`b0260af`)

Tools page

- Missing hero copies show their cost in faction crystals: 120 per copy for God and Universe, 60 for
  the other factions.
- 68 heroes have a price. The other 22 show "Not in the store".

Phones

- Home filters are behind a "Filters" button.
- Match draft cards have smaller badges, so faces are visible.
- Match draft editing: swipe scrolls the hero list, press and hold drags a hero.
- Tools fields are two per row, and search text is larger to avoid iPhone zoom.

## 2026-12-07: tools page and full clean-up (`c384da3`)

New

- Tools page with one search bar for heroes and weapons: awakening copies missing, and Source of Evil
  or Light of Divine missing. Levels are remembered in the browser, and Clear empties the page.

Faster

- Heroes are cached in the browser: about 0.04 s on repeat visits instead of 0.7 s on the first.
- Smaller first load (873 to 804 kB), and 8 oversized icons converted to real WebP (4.7 MB saved).

Better behaviour

- Opening a hero starts at the top, and Back returns to the same place in the list.
- Match draft warns before leaving with unsaved changes.
- The hero form says what is missing, and failed loads show a message.
- Home filter bar, skip link, mobile menu (Esc closes it) and dark scrollbars fixed.

Security

- Stricter Firestore rules (deployed after this version went live).
- Each save and its history entry succeed or fail together. A new hero cannot overwrite another.
- The migrate and export scripts refuse to wipe existing data.
- Packages updated: known vulnerabilities down from 57 to 16, none in code that runs in the browser.

Removed

- Style guide page, unused components and files, and all code comments.
