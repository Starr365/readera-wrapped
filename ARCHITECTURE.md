# Technical Architecture & Codebase Guide

**Reading Tracker** is a local-first Progressive Web App (PWA) built with React 19, TypeScript, Tailwind CSS v4, Zustand, and Dexie (IndexedDB). It turns ReadEra `.bak` backup archives into a permanent, non-destructive reading history, complete with review workflows, quote/vocabulary management, cover extraction, yearly analytics, and an animated "Wrapped" story player.

---

## 1. Core Architectural Concepts

### 1.1 Strict Layered Architecture (Dependency Rule)
The codebase enforces a strict unidirectional dependency flow where **a layer may only import from layers below it**:

```text
  src/ui       (Screens, Components, Wrapped Player)
     │
     ▼
  src/state    (Zustand Store, Actions / Use Cases, Memoized Selectors)
     │
     ▼
  src/services (IndexedDB, Backup Zip Parser, Cover Extractors, Web Share Target)
     │
     ▼
  src/domain   (Pure Rules, Types, Merge Engine, Stats, Persona — Zero External Imports)
```

- **`src/domain`**: Pure TypeScript business logic and types. It imports nothing from React, Zustand, Dexie, or browser APIs (aside from `@/config/constants` and pure helpers in `@/lib`). Because it has no platform dependencies, it is directly portable to React Native or Node.
- **`src/services`**: The boundary to the outside world (IndexedDB via Dexie, `.bak`/`.epub` decompression via `fflate`, PDF rendering via `pdfjs-dist`, Open Library & Google Books HTTP APIs, Cache API for Web Share Target).
- **`src/state`**: Coordinates domain rules and services. `actions.ts` acts as the application's use-case layer, updating Zustand and persisting atomically via `repository.applyChanges()`.
- **`src/ui`**: Pure presentation and user interaction. Screens and components never touch IndexedDB or parse `.bak` files directly.

### 1.2 Local-First & Non-Destructive Merge Model
- **Stable Book Identity**: Every book is keyed by its ReadEra `doc_sha1` checksum (`Book.id`).
- **Dual Ownership**:
  - *ReadEra-owned fields* (`ratio`, `page`, `pages`, `lastOpenedAt`, `haveReadAt`, `toReadAt`, `quotes`, `bookmarks`, `words`) are refreshed on each backup import.
  - *Reader-owned fields* (`reads`, `statusOverride`, `hidden`, `titleEdited`, `authorEdited`, `dismissedAt`, `autoReadLogged`) are **never overwritten** by newer backups.
- **Idempotency & Append-Only History**: Notes and words use ReadEra's own IDs (`note_uri`, `word_uri`), and snapshots are keyed by `backupDate`. Importing the same backup twice is a no-op (`summary.duplicate === true`), and books/notes removed from ReadEra later are preserved in the tracker.
- **Pure `Changes` Pattern**: Domain mutations (`mergeBackup`, `logRead`, `editDetails`, etc.) do not mutate state in place or call the database. They return a `Changes` object (`books`, `reads`, `removedReadIds`, `quotes`, `bookmarks`, `words`, `snapshots`). The exact same `Changes` object is applied to in-memory state via `applyChanges(lib, changes)` and persisted in a single IndexedDB read-write transaction via `repository.applyChanges(changes)`.

### 1.3 Repository Port & Future Portability
`src/services/storage/repository.ts` defines a storage-agnostic `Repository` interface (`loadLibrary`, `applyChanges`, `replaceLibrary`, `loadCovers`, `saveCover`, `clearCovers`), wired in `src/services/index.ts` (the composition root). Swapping IndexedDB/Dexie for SQLite (e.g., in React Native) or a cloud-synced backend requires changing only the repository implementation.

### 1.4 Three-Tier Cover Resolution
1. **Local File Extraction (`localCovers.ts`)**: Users can pick `.epub` or `.pdf` files from their device. Files are matched to tracked books by normalized filename (`matchByName`) or SHA-1 checksum (`matchByChecksum` via Web Crypto API for files up to 80 MB).
   - *EPUB*: Unzips with `fflate`, parses `META-INF/container.xml` and the `.opf` manifest with `DOMParser`, and extracts the cover image.
   - *PDF*: Dynamically imports `pdfjs-dist` + worker and renders page 1 onto an HTML5 `<canvas>`.
   - *Compression*: `toSmallJpeg` resizes covers to `COVER_MAX_WIDTH` (240px) at `0.82` JPEG quality via `createImageBitmap` + `<canvas>` so IndexedDB stays lightweight.
2. **Online Fallback (`onlineCovers.ts`)**: For books without a local cover (excluding `Just opened`), queries Open Library first and Google Books second, caching results (and only caching `'none'` if a service actually responded, never on network failure).
3. **Deterministic Generated Covers (`Cover.tsx`)**: If no image is available or an `<img>` fails to load, renders a typographic book cover using a deterministic hash of `book.id` mapped to 6 semantic gradient pairs.

### 1.5 Three-Layer Design Token System (`src/styles/global.css`)
All colors live in `src/styles/global.css` using Tailwind CSS v4 `@theme inline`:
1. **Primitives**: Raw palette hex values (`--navy-900`, `--cream-100`, `--gold-400`, etc.) — "Midnight Library" aesthetic.
2. **Semantic Tokens**: Purpose-driven variables (`--canvas`, `--surface`, `--ink`, `--accent`, `--status-reading-bg`, `--wrap-1-a`..`--wrap-13-b`) redefined under `.dark`.
3. **Tailwind Mapping**: `@theme inline` exposes semantic tokens as utilities (`bg-canvas`, `text-ink`, `from-wrap-1-a`). Components never use raw hex values.

### 1.6 PWA, Offline Caching & Android Web Share Target
- `public/manifest.webmanifest` registers the app as a standalone portrait PWA and declares a `share_target` accepting `.bak` / `.zip` files via `POST ./share-target`.
- `public/sw.js` intercepts `POST /share-target`, stores the uploaded backup file in the `rt-share` Cache API bucket, and redirects to `./?shared=1`. On app boot, `shareIntake.ts` retrieves the file from cache, cleans the URL, and triggers `importFile()`.
- Static assets use a network-first strategy with cache fallback (`rt-v1`), while Google Fonts and cover image hosts (`covers.openlibrary.org`, `books.google.com`, etc.) use stale-while-revalidate runtime caching (`rt-runtime`).

---

## 2. Technology Stack

| Category | Technology | Purpose |
| :--- | :--- | :--- |
| **UI Framework** | React 19 (`react`, `react-dom`) | Component rendering and hooks |
| **Language** | TypeScript 7 (`strict: true`) | Static typing across all layers |
| **Build Tool** | Vite 8 + `@vitejs/plugin-react` | Dev server, ES2022 bundling, `preview` single-file mode (`vite-plugin-singlefile`) |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) | Utility-first styling with CSS-variable semantic tokens |
| **State Management** | Zustand v5 (`zustand`, `useShallow`) | Lightweight global store outside React tree |
| **Local Database** | Dexie v4 (`dexie`) | Typed IndexedDB wrapper with schema versioning & atomic transactions |
| **Archive Parsing** | `fflate` | Fast synchronous zip decompression for `.bak` and `.epub` files |
| **PDF Rendering** | `pdfjs-dist` | Lazy-loaded page-1 cover rendering for PDFs |
| **Testing** | Vitest v5 + `fake-indexeddb` | Unit & integration tests in Node environment |

---

## 3. Complete File-by-File Reference

### Root & Configuration
| File | Role |
| :--- | :--- |
| `package.json` | Defines dependencies, devDependencies, and scripts (`dev`, `typecheck`, `test`, `build`, `build:preview`). |
| `tsconfig.json` | Strict TypeScript config (`ES2022`, `bundler` resolution, `@/*` path alias to `src/*`, `noUnusedLocals`, `noUnusedParameters`). |
| `vite.config.ts` | Configures React, Tailwind v4, `@` alias, Vitest (`tests/**/*.test.ts`), and `preview` mode (`viteSingleFile()` outputting to `dist-preview/`). |
| `index.html` | App shell, Google Fonts (`Newsreader` & `Figtree`), manifest/icon links, and inline pre-paint theme script (`rt-theme`) to prevent dark-mode flash. |
| `src/main.tsx` | React root mount (`StrictMode`), imports `global.css`, and registers `./sw.js` in HTTP/HTTPS non-preview builds. |
| `src/config/constants.ts` | App-wide constants: `TRACKED_FORMATS` (`['PDF', 'EPUB']`), `FINISHED_RATIO` (`0.97`), `WRAPPED_SLIDE_MS` (`6500`), `COVER_MAX_WIDTH` (`240`), `MAX_HASH_BYTES` (80 MB), `LIST_PAGE_SIZE` (`80`), `MONTHS`. |

### Public / PWA (`public/`)
| File | Role |
| :--- | :--- |
| `public/manifest.webmanifest` | PWA metadata, icons (`192`, `512`, `maskable`), and `share_target` configuration for receiving `.bak` files from ReadEra. |
| `public/sw.js` | Service worker handling `POST /share-target` file handoff, network-first app shell caching, and runtime caching for fonts/covers. |
| `public/favicon.svg`, `icon-*.png`, `apple-touch-icon.png` | App icons for browser tabs, Android/iOS home screens, and maskable PWA surfaces. |

### Domain Layer (`src/domain/`)
| File | Role |
| :--- | :--- |
| `src/domain/index.ts` | Barrel file re-exporting all domain types and pure functions. |
| `src/domain/types.ts` | Core domain models (`Book`, `Read`, `Note`, `Word`, `Snapshot`, `CoverRecord`, `Library`, `Changes`, `ParsedBackup`, `ImportSummary`, `YearStats`, `Persona`, `ReviewItem`). |
| `src/domain/library.ts` | `emptyLibrary()`, `noChanges()`, `applyChanges()` (pure upsert/delete reducer), `booksById()`, and `readsByBook()`. |
| `src/domain/status.ts` | `bookStatus()` (derives `'Reading' | 'Finished' | 'Want to read' | 'Dropped' | 'Just opened'` from `statusOverride`, `reads`, `toReadAt`, and `ratio`) and `lastFinishedAt()`. |
| `src/domain/reads.ts` | Pure change-creators for user actions: `makeRead()`, `logRead()`, `removeRead()`, `setStatusOverride()`, `hideBook()`, `dismissReview()`, `editDetails()`. |
| `src/domain/merge.ts` | `mergeBackup()`: merges a `ParsedBackup` into `Library`, filtering to tracked formats, preserving reader-owned fields, auto-logging ReadEra `haveReadAt` once, and computing `ImportSummary`. |
| `src/domain/inbox.ts` | `reviewInbox()`: surfaces books needing confirmation — either near-finished (`ratio >= 0.97` without reads/override) or possible rereads (`ratio < 0.5` opened >1 day after `lastFinishedAt`). |
| `src/domain/stats.ts` | `yearStats()` and `yearsWithReads()`: aggregates confirmed reads, rereads, monthly counts, author counts, time-of-day buckets, page totals, quotes, words, longest book, and featured quote/word for a given year. |
| `src/domain/persona.ts` | `buildPersona()`: computes a reading personality (e.g., *"The Night-Owl Binger"*) from time-of-day, monthly pace, and author diversity signals, with human-readable reasons for each trait. |
| `src/domain/names.ts` | `cleanName()`: strips `OceanofPDF.com` watermarks and file extensions, splits `title - author` patterns, and normalizes underscores/whitespace. |
| `src/domain/matching.ts` | `normaliseName()`, `matchByName()`, and `matchByChecksum()` for matching local files to tracked `Book` records. |

### Utilities & Hooks (`src/lib/`, `src/hooks/`)
| File | Role |
| :--- | :--- |
| `src/lib/format.ts` | Date formatting (`en-GB`), ISO date helpers (`toIsoDate`, `fromIsoDate`), `percent()`, and `plural()`. |
| `src/lib/id.ts` | `newId()` using `crypto.randomUUID()` with a timestamp/random fallback. |
| `src/lib/theme.ts` | `getTheme()` and `applyTheme()` managing `'system' | 'light' | 'dark'` in `localStorage` (`rt-theme`) and toggling `.dark` on `<html>`. |
| `src/hooks/useCountUp.ts` | `useCountUp()` hook using `requestAnimationFrame` with cubic ease-out for Wrapped numbers (respects `prefers-reduced-motion`). |

### Services Layer (`src/services/`)
| File | Role |
| :--- | :--- |
| `src/services/index.ts` | Composition root instantiating `DexieRepository` and re-exporting service functions. |
| `src/services/storage/repository.ts` | `Repository` interface (storage port). |
| `src/services/storage/db.ts` | `TrackerDb` Dexie subclass defining IndexedDB schema `version(1)` across 7 tables (`books`, `reads`, `quotes`, `bookmarks`, `words`, `snapshots`, `covers`). |
| `src/services/storage/dexieRepository.ts` | `DexieRepository` implementing `Repository` with atomic Dexie `rw` transactions. |
| `src/services/readera/backupParser.ts` | `parseBackup()` and `BackupFormatError`: unzips `.bak` with `fflate`, supports both `docs_N.json` and legacy `library.json`, plus `meta.json` and `words.json`, outputting neutral `ParsedBackup`. |
| `src/services/importService.ts` | `importBackup()`: orchestrates `parseBackup` -> `mergeBackup` -> `repo.applyChanges` -> `applyChanges`. |
| `src/services/exportService.ts` | `exportLibrary()` and `parseExport()`: JSON export/restore with backward compatibility for an older prototype export format (`fromPrototype`). |
| `src/services/shareIntake.ts` | `hasSharedFlag()` and `takeSharedBackup()`: retrieves `.bak` files handed off by `sw.js` via the `rt-share` Cache API. |
| `src/services/covers/imageUtil.ts` | `toSmallJpeg()`: scales `Blob` or `HTMLCanvasElement` to max 240px width and exports JPEG data URL. |
| `src/services/covers/epubCover.ts` | `extractEpubCover()`: unzips EPUB, parses `container.xml` + `.opf` manifest, locates cover image, and converts via `toSmallJpeg`. |
| `src/services/covers/pdfCover.ts` | `extractPdfCover()`: lazy-loads `pdfjs-dist` (skipped in `preview` mode), renders page 1 to canvas, and converts via `toSmallJpeg`. |
| `src/services/covers/localCovers.ts` | `scanLocalFiles()`: matches picked files by name or Web Crypto SHA-1 and extracts EPUB/PDF covers. |
| `src/services/covers/onlineCovers.ts` | `findOnlineCover()`: queries Open Library Search API then Google Books Volumes API for missing covers. |

### State Layer (`src/state/`)
| File | Role |
| :--- | :--- |
| `src/state/store.ts` | Zustand `useStore` holding `loaded`, `lib`, `covers`, `tab`, `sheet`, `wrappedYear`, `toast`, `theme`, `busy`, `filter`, `query`, `notesKind`, `insightsYear`, and `showAllReview`. |
| `src/state/actions.ts` | Application use cases: `initApp`, `importFile`, `confirmFinished`, `logReadOn`, `deleteRead`, `dismiss`, `setStatus`, `saveDetails`, `hide`, `fetchOnlineCovers`, `scanFiles`, `exportData`, `restoreData`, `setThemeMode`, and navigation/toast helpers. |
| `src/state/selectors.ts` | `useLibraryView()`: memoized selector computing `visible` books, `readsOf`, `statusOf`, and `reviewInbox(lib)`. |

### UI Layer (`src/ui/`)
| File | Role |
| :--- | :--- |
| `src/styles/global.css` | Complete design system: Midnight Library palette, light/dark semantic tokens, cover & Wrapped gradients, Tailwind `@theme` mappings, and keyframe animations. |
| `src/ui/App.tsx` | Mobile-first (`max-w-[480px]`) app shell rendering the active tab screen, `TabBar`, `SheetHost`, `Toast`, and `WrappedPlayer`. |
| `src/ui/screens/HomeScreen.tsx` | "Continue reading" hero card with `ProgressRing`, yearly summary link, "Did you finish these?" review inbox, "Also reading" horizontal shelf, and first-run `Welcome` view. |
| `src/ui/screens/LibraryScreen.tsx` | Searchable, status-filtered library list (paginated to `LIST_PAGE_SIZE`) with `BookCard`, `StatusPill`, and `ProgressBar`. |
| `src/ui/screens/NotesScreen.tsx` | Searchable reader notes view switching between `Quotes`, `Bookmarks`, and `Words`. |
| `src/ui/screens/InsightsScreen.tsx` | Year selector, Wrapped launch button, Finished/Rereads/Quotes counters, animated monthly bar chart, and chronological read list. |
| `src/ui/screens/SyncScreen.tsx` | Backup import & snapshot history, local/online cover scanning, theme switcher, JSON export/restore, and v2 roadmap notes. |
| `src/ui/screens/SheetHost.tsx` | Hosts bottom sheets for `BookDetails` (status override, read history, finish date picker, title/author editor, quotes, hide), `ImportSummaryView`, `export`, and `scan` results. |

### UI Components (`src/ui/components/`)
| File | Role |
| :--- | :--- |
| `BookCard.tsx` | Pressable card showing `Cover`, title, author, and slot for status/progress. |
| `Button.tsx` | `primary`, `quiet`, and `danger` button variants. |
| `Chips.tsx` | Horizontal scrollable pill tablist for filters, years, note kinds, and themes. |
| `Cover.tsx` | Renders real cover (`dataUrl` or `url`) with error fallback to a deterministic gradient typographic cover. |
| `FilePicker.tsx` | Wraps hidden `<input type="file">` with `Button`. |
| `Header.tsx` | Screen title, subtitle, and optional right-side action. |
| `icons.tsx` | Inline SVG icon set (`home`, `library`, `notes`, `insights`, `sync`, `close`). |
| `ProgressBar.tsx` | Thin horizontal reading progress indicator. |
| `ProgressRing.tsx` | Signature animated SVG circular progress ring. |
| `Sheet.tsx` | Accessible modal bottom sheet (`Escape` key and backdrop click to close). |
| `StatusPill.tsx` | Semantic status badge (`Reading`, `Finished`, `Want to read`, `Dropped`, `Just opened`). |
| `TabBar.tsx` | Bottom 5-tab navigation bar with active top indicator and safe-area padding. |
| `Toast.tsx` | Auto-dismissing top notification pill. |

### Wrapped Story (`src/ui/wrapped/`)
| File | Role |
| :--- | :--- |
| `WrappedPlayer.tsx` | Full-screen tap-to-navigate story player (left 1/3 back, right 2/3 forward, 6.5s auto-advance, progress segments, Web Share / clipboard export). |
| `types.ts` | `SlideContext` and `SlideDef` plugin contract. |
| `parts.tsx` | Shared animated typography primitives (`Kicker`, `Huge`, `Title`, `Line`, `Quiet`). |
| `slides/index.ts` | Ordered list of 13 slides (`SLIDES`), automatically skipping any slide where `available(ctx)` returns `false`. |
| `slides/*.tsx` | 13 individual slide modules: `intro`, `finished`, `pages`, `firstLast`, `months`, `timeOfDay`, `authors`, `persona`, `longest`, `quote`, `word`, `coverWall`, `summary`. |

### Tests (`tests/`)
| File | Role |
| :--- | :--- |
| `tests/fixtures/buildBackup.ts` | Helper that constructs valid zipped ReadEra `.bak` byte arrays (`docs_0.json`, `meta.json`, `words.json`) for tests. |
| `tests/domain/merge.test.ts` | Tests format filtering, idempotency, reader-owned field preservation, non-deletion, `haveReadAt` auto-logging, filename cleaning, word filtering, and `reviewInbox`. |
| `tests/domain/names.test.ts` | Tests `cleanName()` against watermarked and normal filenames. |
| `tests/domain/stats.test.ts` | Tests `yearStats()` aggregation and `buildPersona()` trait/reason generation. |
| `tests/services/repository.test.ts` | Integration tests using `fake-indexeddb` for `DexieRepository`, `importBackup`, `BackupFormatError`, and `exportLibrary`/`parseExport`. |
| `tests/services/realBackup.test.ts` | Optional smoke test against a real ReadEra backup when `REAL_BAK=/path/to/file.bak` is set. |
