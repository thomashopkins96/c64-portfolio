# C64 Portfolio

A Commodore 64-themed technical SEO + engineering portfolio.
Built with Next.js (App Router) + TypeScript, deployed on Vercel.

## Commands

```bash
npm run dev        # http://localhost:3000
npm test           # vitest in watch mode (unit + jsdom component tests)
npm run typecheck
npm run lint
uv run scripts/build_og_font.py   # rebuild the social-card font (rarely needed)
```

Copy `.env.example` to `.env.local` before running a local production build.

## Architecture

```
src/
  content/portfolio.ts      WHAT the site says (typed data, no UI)
  content/queries.ts        pure lookups over content
  lib/site.ts               env-driven site URL (canonicals, sitemap)
  lib/routes.ts             every URL path, in one table
  lib/seo/                  metadata, JSON-LD builders, social card renderer
  lib/disk.ts               C64 disk-directory listing (LOAD "$",8)
  lib/terminal/             HOW commands work (pure TS, no React)
    types.ts                contracts: Command, CommandResult, CommandEffect
    parser.ts               raw text -> ParsedInput
    registry.ts             name -> Command lookup
    commands/               one file per command (help.ts is the example)
  components/C64Screen/     server-rendered C64 frame (crawlable)
  components/Terminal/      interactive prompt (client component)
  app/                      Next.js routes (`/` is just the C64 screen; bio on `/about`)
```

Dependencies point one way: `components -> lib -> content`. Never the reverse.

## Roadmap

Server-rendered, crawlable pages with a C64 skin; the terminal is a progressive
enhancement for navigation.

- [x] P1: Foundation: SEO-focused content model, site config, parser + registry, C64 screen shell
- [x] P2: Crawlable routes (`/about`, `/projects/[slug]`, `/skills`, `/experience`) + metadata, JSON-LD, sitemap, robots, OG image
- [x] P3: Terminal navigation
  - [x] `LOAD "<NAME>",8` (disk), `LOAD "<NAME>"` (tape: PRESS PLAY ON TAPE), `LOAD "$",8`, wildcards, `?SYNTAX  ERROR`
  - [x] `HELP` (commands + pages), `MENU` (hidden nav + clickable menu button in the HELP hint), `LIST`, `CLR`
  - [x] ↑/↓ command history, typing reaches the prompt from anywhere, component tests
- [ ] P4: Boot sequence (first visit per session, skippable, reduced-motion aware)
- [ ] P5: Deploy to Vercel (set `NEXT_PUBLIC_SITE_URL`)

Later: CRT effects, SID-style sounds, easter eggs (`POKE 53280,n`, `SYS 64738`), blog.
