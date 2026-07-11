# Flowboard

**[Live demo → https://migsrkrd.github.io/Trello-Mock/](https://migsrkrd.github.io/Trello-Mock/)**

A production-quality, Trello-inspired project management application built as a portfolio piece. It recreates the *feeling* of using Trello — the workflow, interactions, and information density — with a cleaner 2026 enterprise aesthetic inspired by Linear, GitHub, and Notion.

![Flowboard — Engineering Sprint board](public/screenshot.png)

## Overview

Flowboard is a fully client-side kanban application with no backend or authentication. It demonstrates advanced frontend engineering: multi-board state management, physics-inspired drag-and-drop, command palette navigation, undo flows, theme persistence, and simulated team collaboration.

Someone familiar with Trello should know how to use it within seconds.

## Features

### Core Workflow
- **Multi-board workspaces** — Engineering Sprint, Product Roadmap, Marketing, Personal, Design
- **Five-column kanban** — Backlog, To Do, In Progress, Review, Done
- **Rich cards** — Title, emoji, description, labels, members, priority, due dates, checklists, attachments, comments, activity, cover colors
- **Card detail modal** — Full editing with sidebar actions (move, copy, archive, delete, watch, share)

### Drag & Drop
- Move and reorder cards within and across lists
- Reorder entire lists horizontally
- Auto-scroll on horizontal board and vertical list edges
- Lift animation with scale, rotation, and soft shadow overlay
- Animated placeholders — no snapping or jumpy behavior

### Productivity
- **Command palette** (`Ctrl/Cmd + K`) — Search boards, cards, members, and actions
- **Global search & filters** — By member, label, priority, due date, completion, text
- **Active filter chips** — Removable chips with clear-all
- **Keyboard shortcuts** — Escape, Enter, Delete to archive, arrow navigation in palette
- **Undo toast** — Archive/delete shows "Undo" with 8-second auto-dismiss
- **Save feedback** — "Saving…" / "Saved" indicator in board toolbar

### Polish
- **Light & dark mode** with system-aware CSS custom properties
- **Fake collaboration** — Simulated teammate activity feed
- **Context menus** — Right-click on cards and lists
- **Microinteractions** — Hover lift, smooth progress bars, modal scale+fade
- **Empty states** — Helpful prompts when lists or boards are empty
- **LocalStorage persistence** — Everything survives page refresh

## Architecture

```
src/
├── components/     # Reusable UI (card, list, board, header, modal, common)
├── features/       # Feature modules (filters, command palette, collaboration)
├── hooks/          # useKeyboardShortcuts, useFakeCollaboration, useAutoScroll
├── store/          # Zustand app store with debounced persistence
├── types/          # TypeScript interfaces
├── utils/          # Storage, dates, ID generation
├── data/           # Seed data factory
├── pages/          # BoardPage shell
└── styles/         # Design tokens (light/dark) and globals
```

### State Management

A single **Zustand** store (`store/appStore.ts`) holds all domain and UI state:

| Layer | Contents |
|-------|----------|
| Domain | Workspaces, boards, lists, cards, labels, members, comments, activity |
| UI | Selected card, search, filters, command palette, context menu, toast |
| Meta | Theme, save status, collaboration feed |

Mutations call `schedulePersist()` which debounces writes to `localStorage` (key: `trello-mock-v2`) and updates save status.

### Drag-and-Drop

Built with **@dnd-kit**:
- `DndContext` wraps the board canvas
- Lists use horizontal `SortableContext`
- Cards use vertical `SortableContext` per list
- `DragOverlay` renders the lifted card with transform effects
- `onDragOver` handles cross-list card movement in real time
- Custom `useAutoScroll` hook scrolls the board when dragging near edges

### Persistence

All state serializes to a versioned `AppData` blob. On first load, seed data provides five realistic boards with engineering cards (Authentication Refactor, Dark Mode, Performance Audit, etc.).

## Technology Choices

| Choice | Why |
|--------|-----|
| React 19 + Vite | Fast dev, modern concurrent features |
| TypeScript | Strong typing across store and components |
| Zustand | Minimal boilerplate, no provider nesting, easy persistence |
| dnd-kit | Accessible, performant, multi-container DnD |
| CSS custom properties | Theme switching without runtime CSS-in-JS |
| date-fns | Lightweight date formatting and comparisons |

## Installation

```bash
git clone <repo-url>
cd trello-mock
npm install
```

## Development

```bash
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
npm run preview
```

## Deployment

### GitHub Pages (automatic)

Pushing to `main` triggers the [deploy workflow](.github/workflows/deploy.yml), which builds and publishes the site using GitHub's official `configure-pages` action to set the correct asset paths.

**Live URL:** https://migsrkrd.github.io/Trello-Mock/

**If you see a blank screen**, open DevTools → Network and check which files 404:

- `main.tsx` → the built `dist/` was not deployed; check the **Verify production build** step in Actions logs — `index.html` must reference `./assets/*.js`, not `/src/main.tsx`
- `assets/*.js` → wrong base path; the workflow now uses `configure-pages` to fix this automatically
- Hard-refresh with `Ctrl+Shift+R` after each deploy

### Manual / other hosts

```bash
npm run build
# Upload dist/ to Vercel, Netlify, or any static host
```

For a local production preview:

```bash
npm run build
npm run preview
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + K` | Open command palette |
| `Escape` | Close modal, palette, or menus |
| `Enter` | Save inline edits |
| `Delete` | Archive selected card |

## Future Improvements

- [ ] Real-time collaboration via WebSockets
- [ ] Board templates and custom fields
- [ ] Calendar and timeline views
- [ ] Export/import board JSON
- [ ] PWA offline support
- [ ] Automated E2E tests with Playwright
- [ ] Virtualized lists for 1000+ cards

## License

MIT — portfolio use. Not affiliated with Atlassian or Trello.
