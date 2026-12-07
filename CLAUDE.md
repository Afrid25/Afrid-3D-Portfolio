@AGENTS.md

# Afrid Portfolio

Personal portfolio of MD Afrid Foisal Opu ("Afrid" / "Opu"): CSE student at IIUC, full-stack web developer in progress, founder of Bookeeds, video editor.

- Live: https://md-afrid-foisal-opu.xyz (also afrid-3d-portfolio.vercel.app)
- Hosting: Vercel
- Home page sections, in order: Hero → Overview → Projects → Journey → Skills → About → Certificates → Contact
- `/video`: video-editing page (placeholder, `noindex` until real content ships)

## Stack

- Next.js 16 App Router, React 19, JavaScript (`.jsx` for components, `.js` for logic). No TypeScript.
- Tailwind CSS 3 + `src/app/globals.css` (theme tokens live there)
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

## Theme tokens (dark professional)

Single source of truth: the CSS variables in `src/app/globals.css` (`:root`, stored as RGB channels). `tailwind.config.js` reads the same variables, so use the Tailwind names in components (`bg-surface`, `text-muted`, `bg-accent text-on-accent`). No raw hex in components.

| Token | Tailwind | Value | Use |
|---|---|---|---|
| `--color-bg` | `bg` | #070B14 | page background |
| `--color-surface` | `surface` | #0D1322 | cards, panels, navbar |
| `--color-raised` | `raised` | #131B2E | inputs, chips, nested panels |
| `--color-border` | `border` | #1E2A3F | borders, dividers |
| `--color-text` | `text` | #E6EDF7 | body text |
| `--color-muted` | `muted` | #94A3B8 | secondary text |
| `--color-accent` | `accent` | #22D3EE | primary actions, active nav, focus ring, key highlights |
| `--color-accent-hover` | `accent-hover` | #67E8F9 | hover on accent |
| `--color-on-accent` | `on-accent` | #04111A | text/icons on accent (never white on accent) |
| `--color-video` | `video` | #F5A524 | only on /video |

- Radii: 8px (`rounded-lg` / `rounded`), 16px (`rounded-2xl`) or full. Other radius classes do not exist in the Tailwind config.
- Buttons: exactly two styles, `.btn-primary` and `.btn-secondary` (globals.css). Min height 44px.
- Small text must keep at least 4.5:1 contrast: use `text` or `muted`, never translucent white.
- Motion: only `Reveal` and the "Up next" ticker. framer-motion parts sit inside `<MotionConfig reducedMotion="user">`. No hover lifts, glows, gradients or looping decoration.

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
