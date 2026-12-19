# Reading Tracker

A **local-first, privacy-respecting PWA** that turns your [ReadEra](https://readera.org/) backups into a permanent reading history — complete with reading progress, reread tracking, quotes & vocabulary notes, cover extraction, yearly insights, and an animated **Reading Wrapped** story.

> **Your data stays on your device.** Everything runs in your browser using IndexedDB. No accounts, no tracking, no servers.

---

## Features

- **Non-Destructive Backup Imports**: Import ReadEra `.bak` files (or share them directly from ReadEra on Android via Web Share Target). New progress, quotes, bookmarks, and saved words are merged in without overwriting your manual edits, rereads, or hidden books — even if you later delete a book file from your phone.
- **Smart Review Inbox**: Automatically detects books you've likely finished (`>= 97%`) or started rereading, and lets you confirm or dismiss them with one tap.
- **Complete Read & Reread History**: Track multiple reads per book with custom finish dates, status overrides (`Reading`, `Want to read`, `Dropped`), and editable titles/authors (including automatic cleanup of watermarked filenames).
- **Notes & Vocabulary**: Search and browse all your ReadEra quotes, bookmarks, and saved vocabulary words with context and page numbers.
- **Three-Tier Book Covers**:
  1. Extract covers directly from your local `.epub` and `.pdf` files (matched by filename or SHA-1 checksum).
  2. Automatic fallback to Open Library and Google Books APIs.
  3. Deterministic typographic covers generated from book titles when offline.
- **Yearly Insights & Reading Wrapped**: Interactive monthly bar charts, yearly reading totals, and a 13-slide tap-through **Wrapped** story featuring your reading personality (e.g., *The Night-Owl Binger*), top authors, featured quote, and shareable summary.
- **Installable Offline PWA**: Works offline with a service worker, supports system/light/dark **"Midnight Library"** themes, and includes full JSON export/restore.

---

## Tech Stack

- **Frontend**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) with a 3-layer semantic token system (`Newsreader` + `Figtree` typography)
- **State Management**: [Zustand v5](https://zustand-demo.pmnd.rs/)
- **Local Storage**: [Dexie.js v4](https://dexie.org/) (IndexedDB)
- **File & Media Processing**:
  - [`fflate`](https://github.com/101arrowz/fflate) for `.bak` and `.epub` zip decompression
  - [`pdfjs-dist`](https://mozilla.github.io/pdf.js/) for lazy-loaded PDF cover rendering
- **Build & Testing**: [Vite 8](https://vite.dev/) + [Vitest](https://vitest.dev/) + [`fake-indexeddb`](https://github.com/dumbmatter/fakeIndexedDB)

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- npm

### Installation & Local Development

```bash
# Clone the repository
git clone https://github.com/Starr365/readera-wrapped.git
cd readera-wrapped

# Install dependencies
npm install

# Start the development server
npm run dev
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server with hot reload |
| `npm test` | Run unit & integration tests with Vitest |
| `REAL_BAK=/path/to/backup.bak npm test` | Run tests including a smoke test against a real ReadEra backup |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run build` | Typecheck and build production bundle to `dist/` |
| `npm run build:preview` | Build a single self-contained HTML file to `dist-preview/` |

---

## How to Export a Backup from ReadEra

1. Open **ReadEra** on your device.
2. Go to **Settings** → **Backup & Restore** → **Create a backup**.
3. Either **Share** the `.bak` file directly to the installed Reading Tracker PWA, or save it to your device and select it via **Choose a ReadEra backup** in the app.

---

## Architecture Overview

The project follows a strict unidirectional layered architecture where each layer may only import from layers below it:

```text
src/ui        Screens, components, and Wrapped slides (no storage or parsing)
  ▼
src/state     Zustand store, selectors, and action use-cases
  ▼
src/services  IndexedDB (Dexie), .bak/.epub/.pdf parsers, cover APIs, Share Target
  ▼
src/domain    Pure TypeScript rules, merge engine, stats, and persona (zero external deps)
```

For a deep dive into every module, data model, and design decision, see **[ARCHITECTURE.md](./ARCHITECTURE.md)**.

### Key Conventions
- **Semantic Colors Only**: All colors are defined in [`src/styles/global.css`](src/styles/global.css) (primitives → semantic tokens → Tailwind utilities). Never hardcode hex values in components.
- **Database Migrations**: Never edit a shipped schema in [`src/services/storage/db.ts`](src/services/storage/db.ts); always append a new `this.version(n)`.
- **Adding Wrapped Slides**: Create a slide module in [`src/ui/wrapped/slides/`](src/ui/wrapped/slides/) implementing `SlideDef` and register it in [`src/ui/wrapped/slides/index.ts`](src/ui/wrapped/slides/index.ts).
- **Service Worker Releases**: Bump `VERSION` in [`public/sw.js`](public/sw.js) on every release so cached assets update cleanly.

---

## Deployment

Reading Tracker is a static PWA. Run `npm run build` and deploy the `dist/` folder to any static host (GitHub Pages, Cloudflare Pages, Netlify, or Vercel).

> **Note**: HTTPS (or `localhost`) is required for Service Worker registration and Android Web Share Target support.

---

## Roadmap

- Optional account sync across devices
- Active reading time tracking
- Music / audio support in Reading Wrapped
- React Native port (reusing `src/domain`, `src/state`, and `Repository` interface with SQLite)

---

## Contributing

Contributions, bug reports, and feature ideas are welcome! Feel free to open an issue or submit a pull request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/my-feature`)
3. Run `npm run typecheck && npm test` to verify your changes
4. Commit and open a Pull Request

---

## License

This project is open source. 