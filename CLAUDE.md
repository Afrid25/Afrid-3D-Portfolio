@AGENTS.md

# Afrid Portfolio

Personal portfolio of MD Afrid Foisal Opu ("Afrid" / "Opu"): CSE student at IIUC, full-stack web developer in progress, founder of Bookeeds, video editor.

- Live: https://md-afrid-foisal-opu.xyz (also afrid-3d-portfolio.vercel.app)
- Hosting: Vercel
- Home page sections, in order: Hero → Overview → Projects → Journey → Skills → About → Certificates → Contact
- `/video`: video-editing page (placeholder, `noindex` until real content ships)

## Stack

- Next.js 16 App Router, React 19, JavaScript (`.jsx` for components, `.js` for logic). No TypeScript.
- Tailwind CSS 3 + `src/app/globals.css`
- framer-motion only in client components that need it (certificates accordion and modal, chatbot)
- react-icons for icons, `next/image` for every image, `next/font` for Inter
- Contact form: EmailJS from the browser (`NEXT_PUBLIC_EMAILJS_*`)
- Assistant: `src/app/api/chat/route.js` calls Gemini (`GEMINI_API_KEY`, server only) with knowledge from `public/knowledge/*.json`; the chatbot falls back to `lib/assistantEngine.js` when the API fails

## Folder structure (mirrors the Rentora client)

Only routes live under `src/app/`. Everything else sits at the repo root. The `@/` alias points to the repo root (`@/components/...`, `@/lib/...`). Never create `src/components` or `src/lib`.

```
src/app/            routes only: layout.jsx, page.jsx, not-found.jsx, globals.css, video/, api/chat/route.js
components/
  home/             one file per home section (Hero, Projects, Journey, Skills, About, Contact, Overview)
  certificates/     certificates accordion, timeline and modal
  chatbot/          ChatLauncher (lazy loader) + PortfolioChatbot
  navbar/  footer/  site chrome, rendered by the root layout
  shared/           Section, SectionHeading, Reveal
  ui/               small primitives (Card)
lib/
  data/             content: site, navigation, home, projects, certificates, seo
  chat.js           server helpers for the assistant API
  assistantEngine.js, portfolioKnowledge.js, styles.js
public/             images, certificates, CV, knowledge JSON, SEO files
```

## Code style

- In each file, define functions, constants and logic at the top; JSX and design go below.
- Server components by default. Add `"use client"` only when a file uses state, effects, refs, browser APIs or event handlers.
- Initial HTML must contain all section text. Never render `opacity: 0` (or hidden text) from the server: use `components/shared/Reveal.jsx`, which only hides below-the-fold blocks after hydration.
- Content lives in `lib/data/*`, not hard-coded in components.
- Images: `next/image` with real `width`/`height` and a correct `sizes`; only the hero portrait gets `priority`. Keep project posters around 800px wide and under 150 KB.
- In-page links use `/#id` so they work from every route. Sections keep the `hash-span` anchor offset under the fixed navbar.
- Use named constants instead of magic numbers; no `console.log`.
- Secrets stay server-only. Never prefix a secret with `NEXT_PUBLIC_`.

## Theme tokens (current: Midnight Navy + Electric Blue)

Defined in `src/app/globals.css` (`:root`) and `tailwind.config.js`:

| Token | Value | Use |
|---|---|---|
| `--color-bg` / `primary` | #0b1120 | page background |
| `--color-surface` | #111827 | surfaces |
| `--color-raised` / `tertiary` | #172033 | raised surfaces |
| `--color-accent` | #38bdf8 | accent, focus ring, primary action |
| `--color-hover` | #7dd3fc | accent hover |
| `--color-text` | #f8fafc | body text |
| `--color-muted` / `secondary` | #94a3b8 | secondary text |
| `--color-border` | #263449 | borders |

The redesign prompt will replace these. When it does, update this table and do not add other colours without asking.

## Rules

- Never remove certificates. Every certificate in `lib/data/certificates.js` and every file in `public/certificates/` stays.
- No fake testimonials, reviews, metrics or numbers. Only real, verifiable content.
- Keep the security headers in `vercel.json`.
- Commits: short, natural, human-sounding messages (for example "Add video page placeholder", "Fix contact form focus ring"). No prefixes like `feat:`, no AI attribution.

## Commands

- `npm run dev`: local dev server
- `npm run build`: production build (must pass before committing)
- `npm run lint`: ESLint (eslint-config-next)

Environment variables are listed in `.env.example`.
