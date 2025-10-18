# TOP 3 — Liquid Focus

TOP 3 is a local-first focus companion that keeps you honest about the three moves that matter today, this week, this month, and this quarter. Everything runs client-side — no auth, no sync, no cruft.

## Features

- Liquid-glass workspace with responsive layout, high contrast theme, and smooth Framer Motion transitions.
- Period switcher covering Today / This Week / This Month / This Quarter, plus instant keyboard shortcuts (`1–4`, `⌘K` quick palette).
- Exactly three inline-editable slots per period, auto-seeded placeholders, and gentle toast when a fourth item is attempted.
- One-tap completion toggle with spring animation, keyboard `Space` support, and realtime persistence.
- Momentum ring that reflects progress (0/33/66/100) and displays completion count.
- Installable PWA with service worker caching, offline fallback, and standalone launch mode.
- Offline-only persistence backed by Dexie (IndexedDB) + Zustand store that enforces the triple invariant and hydrates current periods.
- JSON export/import controls for quick local backups or restores.
- `/stats` performance dashboard covering current period completion, momentum percentages, and a 14-day streak heatmap.
- Per-period reflection note with autosave-on-blur (`⌘⏎` to commit) stored locally.
- Accessibility: labelled controls, ARIA states, focus outlines, semantic lists, and tab-friendly navigation.

## Implementation Steps

1. **Project scaffold** – Initialized Next.js 15 App Router with React 19 RC, strict TypeScript, Tailwind CSS, ESLint, Prettier, and Playwright tooling (`package.json`, `tsconfig.json`, `tailwind.config.ts`, `playwright.config.ts`).
2. **Styling foundation** – Added `globals.css` with liquid glass theme, aurora backdrops, dark-mode-first palette, and Tailwind utility layers.
3. **Data layer** – Defined `PeriodType` models (`lib/types.ts`), date helpers for canonical keys and ranges (`lib/date.ts`), Dexie database schema (`lib/db.ts`), and momentum scoring (`lib/scoring.ts`).
4. **State management** – Built Zustand store (`lib/store.ts`) ensuring exactly three items per period, seeding placeholders, syncing reflections, and hydrating current periods on load.
5. **Core layout** – Implemented `app/layout.tsx` with Inter font, metadata, and global toaster; added route pages for day/week/month/quarter views.
6. **UI components** – Crafted liquid-glass UI primitives (`app/components/ui`), `PeriodView` orchestration, `PeriodSwitcher` with keyboard palette, `Top3List` + `Top3Item` inline editors, `MomentumRing`, `EmptyState`, and `ReflectionArea`.
7. **Feedback and accessibility** – Integrated Sonner-based toasts, ARIA labels, keyboard shortcuts, and motion states respecting constraint limits.
8. **Testing** – Authored Playwright E2E (`playwright/tests/top3.spec.ts`) covering triple enforcement, toast messaging, and completion persistence; verified via `pnpm test:e2e`.
9. **Runtime validation** – Confirmed development server (`pnpm dev`) and production build/start flow to ensure readiness for local-first deployment.
10. **PWA & offline** – Added `app/manifest.ts`, offline fallback HTML, gradient app icons, and service worker registration for installable, offline-first usage.
11. **Backups & stats** – Implemented Dexie-backed JSON export/import controls and a `/stats` dashboard summarising momentum plus streak visualisation.
12. **Invariant & accessibility polish** – Hardened triplet seeding, interval rollovers, Alt-based focus shortcuts, and quick palette enhancements for keyboard users.

## Tech Stack

- Next.js 15 (App Router) + React 19 + TypeScript (strict)
- Tailwind CSS + custom shadcn-inspired UI primitives
- Framer Motion for subtle feedback
- Dexie (IndexedDB) + Zustand for local-first data
- ESLint + Prettier + Playwright E2E (three-slot guard + persistence check)

> **Privacy-first:** Data never leaves the device. Everything lives in your browser’s IndexedDB.

## Getting Started (macOS / Apple Silicon)

```bash
pnpm install
pnpm dev
```

The app boots at http://localhost:3000. First contentful paint stays under ~1 s on M-series Macs thanks to a small bundle and no network dependencies.

### Production build

```bash
pnpm build
pnpm start
```

### Quality gates

- `pnpm lint` — TypeScript + ESLint (strict)
- `pnpm test:e2e` — Playwright headless run (auto-launches dev server)

## Keyboard Shortcuts

- `1, 2, 3, 4` — Jump to Today / Week / Month / Quarter
- `⌘K` (or `Ctrl+K`) — Quick switch palette
- `Tab` — Navigate focus slots
- `Enter` — Commit inline edits
- `Space` — Toggle completion
- `⌘⏎` — Save reflection note
- `Alt+1/2/3` — Focus slot 1–3 from anywhere (`Alt+Shift+number` toggles completion)
- `S` (while not typing) — Open the performance dashboard (`/stats`)
- `⌘⏎ / Ctrl+Enter` (inside a slot) — Toggle completion without leaving the field

## Design Notes

TOP 3 leans into an Apple-inspired “liquid glass” aesthetic: translucent surfaces, soft depth, diffused glow, and restrained motion. All components are responsive, dark-mode-first, and tuned for clarity over ornamentation. The layout is tuned for edge-to-edge feel without compromising contrast ratios (>4.5:1) for accessibility.

Enjoy shipping your top three.
