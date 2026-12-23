# CLAUDE.md

## Purpose
Personal profile / portfolio site for j6nca (Jonathan Ng), a DevOps engineer. A static Next.js site exporting a landing page (`Hero`, `Contact`) and a `/resume` page driven by `resume.json`.

## Tech stack
- Next.js 14 (App Router, `output: 'export'` static export)
- React 18, TypeScript 5
- Tailwind CSS 3, PostCSS, Autoprefixer
- Node.js 18.17.0 (see `.tool-versions`)
- ESLint (`next` config)
- Renovate for dependency updates; GitHub Actions for build/deploy and profile metrics

## Commands
- `npm run dev` — start Next.js dev server
- `npm run build` — production build (static export to `out/`)
- `npm run start` — serve the production build
- `npm run lint` — run `next lint`

## Structure
- `src/app/` — Next.js App Router entry (`layout.tsx`, `page.tsx`, `globals.css`)
- `src/app/components/` — landing sections (`Hero`, `About`, `Experience`, `Projects`, `Skills`, `Contact`, `ContactItem`) and `Reveal` (JSX). `Reveal` is a `'use client'` IntersectionObserver wrapper for scroll-triggered animations; the section components are server components.
- `src/app/lib/resume.ts` — `getResume()` reads `resume.json` at build time, plus `formatDate`/`formatRange`. `page.tsx` composes the landing sections from this data, so `resume.json` drives both `/` and `/resume`.
- Landing page design system (dark theme, animated gradient mesh, glass cards, `.reveal` scroll animations, scroll-driven progress bar) lives in `globals.css`; `/resume` styling stays scoped under `.resume` in `resume.css`.
- `src/app/canvas/HelloGlobe.jsx` — the "Hello World" particle globe on `/`: look-and-feel knobs in `TUNE`, colors in the `--globe-*` variables of `canvas.module.css`. Its continents are hand-placed pills in `continents.mjs`.
- `src/app/canvas/MainWord.jsx` — the other main-line stops (Work, Projects, Hobbies, Contact): words with no panel, set in bold Inter (sizes and measured widths are in `journey.js`), with small links from `wordLinks` in `content.js` (the line under the globe is `intro`). Only cards off the main line have panels.
- `src/app/resume/` — `/resume` route, `resume.css`, and `resume.json` (source of truth for resume content)
- `public/` — static assets; `public/resume.json` is a symlink to `src/app/resume/resume.json`
- `.github/workflows/` — `nextjs.yml` (build/deploy), `metrics.yml`, `update_profile_stats.yml`

## Conventions
- Site is statically exported (`next.config.js`: `output: 'export'`, `images.unoptimized: true`) — do not use server-only Next features (no API routes, no `next/image` optimization, no dynamic server rendering).
- Resume content lives in `src/app/resume/resume.json`; the `public/` copy is a symlink, so edit the source file only.
- Components mix `.jsx` (components) and `.tsx` (pages/layout) — match existing style when adding files.
