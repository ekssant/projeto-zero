# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev     # dev server at http://localhost:3000
npm run build   # production build, includes type checking
npm start       # serve the production build
npm run lint    # ESLint (lint one file: npx eslint src/path/file.tsx)
```

There is no test framework or test script. Verify changes with lint, build, and a check of the affected routes on a running server. `package.json` requires Node 24.x (used by the Vercel deploy, which runs on every push to `main`).

## What this is

Marketing and educational site for **Núcleo Equilibra**, a psychology and psychopedagogy practice in Rio de Janeiro. All UI text and content is in Brazilian Portuguese. There is no database, auth, or API; the contact form only builds a WhatsApp link.

`RELATORIO_TESTES.md` is a historical report from before the rebrand (the site was called "Aprender em Foco"). Where it disagrees with the code, follow the code.

## Architecture

**Two sources of site data:**

- `src/lib/site.ts`: business data (name, URL, WhatsApp, Instagram, nav links, team, services, steps). Change it there, not in components. Some text still repeats it literally (footer links, JSON-LD and metadata in `src/app/layout.tsx`, contact form subjects, the CVV number).
- `src/content/`: editorial data. `disorders.ts`, `interventions.ts`, `glossary.ts` and `references.ts` are typed arrays parsed with the Zod schemas in `schemas.ts` at import time, so invalid data fails the build. Records cite sources by `id` from `references.ts`; nothing checks that those ids exist.

**Articles** are `src/content/articles/*.mdx`, but they are not compiled as MDX: `src/lib/content.ts` reads them with `gray-matter` and renders them with `marked`, so JSX in an article will not work. The `@next/mdx` and `@mdx-js/*` dependencies are unused. Missing frontmatter gets defaults, and the file name is the slug. `src/content/articles.ts` only re-exports from `lib/content.ts`.

**Adding content needs manual registration:**

- A new disorder also needs its slug in `generateStaticParams` in `src/app/transtornos/[slug]/page.tsx`, which is hardcoded.
- A new static route needs an entry in `src/app/sitemap.ts`.
- Search (`src/app/busca/page.tsx`) filters each content collection separately, so a new collection must be added there.

**Rendering:** `next.config.ts` enables `cacheComponents` and `partialPrefetching`, which change how caching and request data work. `params` and `searchParams` are promises, and a page that reads `searchParams` must do so inside `<Suspense>` (see `src/app/busca/page.tsx`). Read the Next docs named in `AGENTS.md` before touching data loading or caching. Tailwind 4 runs through the `@tailwindcss/turbopack` loader configured there (there is no PostCSS or Tailwind config file).

**Styling:** design tokens live in the `@theme` block of `src/app/globals.css`, along with the `container-page`, `section-y` and `eyebrow` classes. The site is deliberately light-only (`color-scheme: light`); do not add dark mode. `src/components/ui/` holds the shadcn-style primitives.

## Content rules

The site covers health and education for children, so these are requirements, not style preferences:

- Never invent references, DOIs or research results. Leave `doi`/`url` null when unverifiable.
- No self-diagnosis, clinical scoring or therapeutic promises.
- Keep psychopedagogical assessment distinct from medical or psychological diagnosis.
- ADHD (TDAH) is a neurodevelopmental disorder, not a specific learning disorder.
- Do not collect or store clinical data (LGPD). Keep the CVV 188 crisis notice.
- The phone number is intentionally not displayed; link to WhatsApp via `whatsappLink()`.
