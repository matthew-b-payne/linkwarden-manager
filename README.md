# Linkwarden Manager (Unofficial)

**Browse and manage your entire Linkwarden library from the browser toolbar.**

Unofficial community extension for [Linkwarden](https://linkwarden.app).  
**Not affiliated with or endorsed by Linkwarden.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## Why this exists

Confirmed against [official extension](https://github.com/linkwarden/browser-extension)
source at time of writing: its popup renders one thing — an **Add Link** form for the
current tab (`src/pages/Popup/App.tsx`). The only "list your links" call in the
codebase, `getLinksFetch`, is commented out. To find something you saved, it sends you
to the web app.

**Linkwarden Manager** is the opposite bet: a **popup client for the library you already
have** — collections, tags, search, edit/delete, sessions — without opening the web app
for every tweak.

Keep both if you want; they don't conflict, and the official one still owns screenshot
archiving and bookmark sync.

| | Official extension | **Linkwarden Manager** |
|---|---|---|
| The popup is | an Add Link form for the current tab | a browser for your whole library |
| Save current page | Yes (+ context menu, omnibox `lk`, `Ctrl+Shift+F`) | Yes (+ right-click menu, `Ctrl+Shift+S`, pre-filled) |
| Screenshot / archive upload | **Yes** | — |
| Sync browser bookmarks | **Yes** (experimental) | — |
| Sign in with | username + password, or API key | host + API key |
| Browse the collection tree | — | **Yes** (icons + colours from your instance) |
| Search your library from the popup | — | **Yes** (title, URL, notes, tag names; `tag:` / `in:` / `site:` filters) |
| Tag browse with counts and dates | — | **Yes** |
| Edit / delete existing links | — (its edit/delete calls only serve bookmark sync) | **Yes** |
| Drag links between collections | — | **Yes** (spring-loaded folders) |
| Create / rename / delete collections | — | **Yes** |
| Nested path create (`Dev/Rust`) | — | **Yes** |
| Save all open tabs | Yes (context menu) | **Yes** (new dated session collection, nest under `Sessions`, tags) |
| Reopen a collection as a window | — | **Yes** |
| Already-saved signal | in the popup, current page only; "view" opens the web app | **toolbar badge**, background-refreshed, no popup needed |
| Works with self-hosted + cloud | Yes | **Yes** |


## Screenshots

<p align="center">
  <img src="docs/folders.png" alt="Folder tree in the popup" width="48%" />
  <img src="docs/tags.png" alt="Tag browse grid with counts" width="48%" />
</p>

<p align="center">
  <img src="docs/add-link.png" alt="Add bookmark dialog" width="48%" />
  <img src="docs/session.png" alt="Save all tabs session dialog" width="48%" />
</p>

<p align="center">
  <img src="docs/options.png" alt="Options / configuration" width="48%" />
  <img src="docs/badge.png" alt="Already-saved checkmark on the toolbar icon" width="48%" />
</p>

| | |
|---|---|
| **Folders** | Nested collections, colors/icons, hover actions |
| **Tags** | Multi-column cards, counts, latest date, filter |
| **Add link** | URL, title, folder (create inline), tags, notes |
| **Sessions** | Save every open tab to a new or existing folder |
| **Options** | Host, API token, appearance, sort, badge refresh, shortcut |
| **Badge** | Toolbar checkmark when the current page is already saved |

---

## Features

### Library in the popup
- **Folder tree** with expand/collapse, colors, and icons from Linkwarden
- **Tags pane** — multi-column cards, link counts, latest date, compact name filter
- **Search** across title, URL, notes, and tag names, with matches highlighted
- **Search filters** — `tag:rust`, `in:Development` (includes subfolders), `site:github.com`; combine them with each other and with plain text, and quote names with spaces: `in:"Reading List"`
- Cached locally for snappy open; refresh on demand or on an interval

### Real CRUD (not view-only)
- **Links:** add, edit, delete, tags, optional notes
- **Move links by dragging** them onto any folder row — hovering a closed folder springs it open, so nested targets take one gesture
- **Folders:** add, rename, reparent, delete
- **Path-aware create:** type `AI/analysis` to nest under an existing `AI` folder instead of a literal slash name
- Create a folder **inline** while saving a link

### Power-user flows
- **Keyboard shortcut** to save the current tab (default `Ctrl+Shift+S` / `⌘⇧S`)
- **Right-click to save** a page, a link, or selected text as a note, into a default folder you choose in Options. The toolbar icon shows a checkmark, or `!` with the reason in its tooltip. Nothing is saved twice: selecting text on a page you already saved adds it to that link's notes
- **Save all tabs** in the window as a session (new folder, nest under `Sessions`, or existing folder + tags)
- **Open all links** in a folder or tag in a new window
- **Already-saved badge** on the toolbar icon, with configurable background refresh
- Sort links and folders independently (name / date)

### Looks the part
- **Light / Dark / System** appearance setting, matching Linkwarden's own three options — and the palette is Linkwarden's, token for token
- **All seven Linkwarden accent colours**, using its exact OKLCH values, so the popup matches the web app you already themed. (Linkwarden keeps the accent in browser storage rather than on your account, so it can't be synced — pick it once here.)
- **Folder icons follow your accent** — a folder you have never given a colour picks up the accent instead of Linkwarden's stock sky blue, so the whole tree matches. Colour a collection deliberately in Linkwarden and that colour is kept, here and there
- Compact popup UI aimed at daily use, not a one-shot save dialog
- **Resizable popup** — drag the bottom-left grip to enlarge it (up to the browser's 800×600 popup limit); the size is remembered, double-click resets it. Shrinking applies fully on the next open, since Chrome won't shrink a popup window that's already on screen

---

## Install (unpacked)

### Requirements
- A Linkwarden instance (cloud or self-hosted)
- An **API token** from Linkwarden
- Node.js + Yarn for building

### Build

```bash
git clone https://github.com/matthew-b-payne/linkwarden-manager.git
cd linkwarden-manager
yarn install
yarn build:chrome    # or: yarn build:firefox
```

Output lands in `dist/`.

### Chrome / Chromium / Edge / Brave
1. `chrome://extensions` → enable **Developer mode**
2. **Load unpacked** → select the `dist` folder

### Firefox
1. `yarn build:firefox`
2. `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on** → pick the built manifest under `dist`  
   (or install a signed `.xpi` from Releases when published)

### First-run setup
Open the extension **Options** and set:
- **Host** — e.g. `https://cloud.linkwarden.app` or your self-hosted URL  
- **API Token** — from Linkwarden settings  
- Optional: appearance (Light / Dark / System + accent colour), sort order, default folder, open-in-new-tab, badge refresh interval, keyboard shortcut link

On Chrome, saving prompts once for access to the host you entered — the extension
ships with no site access at all and asks only for that origin.

---

## Usage tips

| Goal | How |
|---|---|
| Jump the library | Open popup → search, or **Folders** / **Tags** tabs |
| Narrow a search | `tag:`, `in:` (folder) and `site:`, e.g. `borrow tag:rust site:rust-lang.org` |
| Filter tags | Tags pane → compact **Filter tags…** (space/comma = OR) |
| Nest a folder | Add folder → name `Parent/Child` (reuses existing parent segments) |
| Reorganize links | Drag a link onto another folder row (hold over a closed folder to open it) |
| Make the popup bigger | Drag the grip in its bottom-left corner (double-click to reset) |
| Save without opening popup | Right-click the page, a link or selected text |
| Open the save dialog from the keyboard | `Ctrl+Shift+S` / `⌘⇧S` (customize in browser shortcut settings) |
| Bulk-save a research window | **Save all tabs** → session folder + tags |
| Spot duplicates | Enable **already saved** badge in Options |

---

## Build targets

```bash
yarn build:chrome     # default TARGET_BROWSER=CHROME
yarn build:firefox
# equivalent: TARGET_BROWSER=CHROME yarn build
```

---

## Project status

Actively used and extended. Core library manage flows are solid; see [`CHANGELOG.md`](CHANGELOG.md) for recent work (theming, tag browse, path folders, sessions, badge, shortcuts).

### What the official extension still does that this one doesn't

Verified against its source, not guessed:

| Official-only | Where | Verdict here |
|---|---|---|
| **Full-page screenshot upload** — hides scrollbars, neutralises fixed elements, scrolls and stitches through a canvas, then POSTs to `/api/v1/archives/<id>?format=0` | `src/@/lib/screenshot.ts` | The one real capability gap. Browser-side capture reaches pages behind a login that your server cannot fetch. Worth adding. |
| **Right-click on images, video and audio**, and "Save all tabs to Linkwarden" in the same menu | `src/pages/Background/index.ts` | Page, link and selection are covered here; saving all tabs is in the popup. |
| **Omnibox keyword `lk`** | same | It only filters the links *it* saved, from its own cache. We already cache the whole library, so ours could search everything. Wanted. |
| **Browser-bookmark sync** (`syncBookmarks`, experimental) | `src/@/lib/cache.ts` | Its own `bookmarks.onCreated/onChanged/onRemoved` listeners are commented out, so live sync is inert. Not planned. |
| **Username + password sign-in** (`/api/v1/session`) as well as API key | `src/@/lib/auth/auth.ts` | Not planned — an API token is revocable and worth less if leaked. |
| **Safari build** (Xcode project + `manifest.safari.json`) | `safari/` | Out of scope. |

### Not a goal
- Mobile
- Non-Linkwarden backends (architecture allows it; not shipped)

---

## Disclaimer

This is an **unofficial** community project.  
It is **not** the official Linkwarden browser extension and is **not affiliated with, endorsed by, or supported by** the Linkwarden project or its authors.

- Official app: [linkwarden.app](https://linkwarden.app)  
- Official extension: [linkwarden/browser-extension](https://github.com/linkwarden/browser-extension)

Use at your own risk with your own API token and instance.

What the extension stores and what leaves your machine: [`PRIVACY.md`](PRIVACY.md).

---

## Credits

Forked from community Linkwarden browser work (originally based on earlier open-source starters). Heavily extended for library management, tags, sessions, theming, and UX.

## License

[MIT](LICENSE)
