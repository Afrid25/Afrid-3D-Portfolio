@AGENTS.md

# Afrid Portfolio

Personal portfolio of MD Afrid Foisal Opu ("Afrid" / "Opu"): CSE student at IIUC, full-stack web developer in progress, founder of Bookeeds, video editor.

- Live: https://md-afrid-foisal-opu.xyz. The production alias md-afrid-foisal-opu.vercel.app redirects there (308, `next.config.mjs`); preview URLs are not redirected.
- Hosting: Vercel (project `afrid_portfolio`). `main` deploys to Production; every other branch gets a preview.

## Current status

Live on `main`: the Next.js version (admin dashboard, MongoDB content, SEO, photo icons, Geist type, streaming assistant panel, pinned video showcase, glass bars and popups) is in production at https://md-afrid-foisal-opu.xyz. Work happens on short-lived branches merged into `main` with a merge commit after the preview build is Ready. The old Vite version and its `VITE_*` env vars are gone.

- Home page sections, in order: Hero → Overview → Projects → Selected edits (up to 4 published videos, hidden while there are none or `showVideoPage` is off) → Journey → Skills → About → Certificates → Testimonials (hidden while empty) → Contact
- `/video`: video gallery from the `videos` collection. Returns 404 when `showVideoPage` is off, shows "Coming soon" and is `noindex` while there are no published videos, and goes live (indexed, in the sitemap, Video tab in the mobile bar) once there is one.
- `/admin`: content dashboard, Google sign-in limited to an allowlist (see Admin below)

## Navigation

- Desktop (768px+): header with logo, direct links (Projects, "Video Editing" while `showVideoPage` is on, Contact) and a Menu dropdown holding the other section links plus View Resume / Download. The current section is marked; "Video Editing" also stands for Selected edits, and Menu gets an accent border for a section inside it.
- Phones (<768px): the header is only the logo and a small Resume button (opens the PDF in a new tab). The bottom tab bar (`components/navbar/MobileTabBar.jsx`, tabs from `getMobileTabs` in `lib/data/navigation.js`) is the only navigation: Home · Projects · Certificates · Video · Contact, with Skills in place of Video while the video page is not live. Five tabs at most, icon + short label. Sections without a tab (Journey, About, Skills while Video shows) are reached by scrolling; the resume download link is in the hero. Never add a menu button back on phones, and keep the chat launcher above the bar (`--chat-bottom`). While the assistant is open it covers the header and the tab bar, and Back closes it first.

## Stack

- Next.js 16 App Router, React 19, JavaScript (`.jsx` for components, `.js` for logic). No TypeScript.
- Tailwind CSS 3 + `src/app/globals.css` (theme tokens live there)
- framer-motion only in `components/certificates/CertificatesSection.jsx` and the chatbot
- react-icons for icons, `next/image` for every image, `next/font` for Geist (UI) and Geist Mono (eyebrows, tags, stack chips, dates)
- Contact form: EmailJS from the browser (`NEXT_PUBLIC_EMAILJS_*`)
- Assistant: `src/app/api/chat/route.js` streams Gemini replies as newline-delimited JSON events (`delta`, then `done` with actions, or `error`). Model comes from `GEMINI_MODEL` (default in `lib/chat.js`), key from `GEMINI_API_KEY` (server only). Each request sends a short core profile summary plus the top 15 records found by `lib/chat.js`, the last 6 history messages, and a 500-character message cap; knowledge is always built on the server by `lib/content/knowledge.js` (database + `lib/knowledge/*.json`), never taken from the browser. Status codes: 400 bad input, 429 rate limit, 503/504 Gemini failure or timeout. The browser (`lib/chatStream.js`) falls back to `lib/assistantEngine.js` on any error before text arrives; if the stream breaks mid-reply it keeps the partial text and shows a Try again button. Replies may use short markdown, rendered safely by `components/chatbot/ChatMarkdown.jsx`.
- Assistant UI: one native modal `<dialog>` (`ChatPanel.jsx`, `.chat-panel` in `globals.css`): a 420px side panel from 768px, the whole screen below. `ChatLauncher.jsx` owns the open state and the unread badge, and is the only launcher button: it is hidden while the panel is open and takes focus back on close. `lib/hooks/useChatOpen.js` adds one history entry on phones and touch screens so Back closes the chat; `lib/hooks/useChatPanel.js` keeps the panel on the visual viewport (keyboard); `lib/scrollLock.js` (shared with `ui/Modal.jsx`) locks the page without a sideways shift. `PortfolioChatbot.jsx` holds the logic, the other files only UI. A new question scrolls to the top of the view and the list never follows a reply on its own. The text box is focused on opening only with a mouse.
- Database: MongoDB (`MONGODB_URI`, database name in `lib/db-config.js`)
- Auth: Better Auth + Google (`lib/auth.js`), sessions stored in MongoDB

## Folder structure (mirrors the Rentora client)

Only routes (plus `src/proxy.js`, the request middleware) live under `src/`. Everything else sits at the repo root. The `@/` alias points to the repo root (`@/components/...`, `@/lib/...`). Never create `src/components` or `src/lib`.

```
src/proxy.js        middleware: cookie check in front of /admin and /api/admin (real checks are in lib/auth-guard.js)
src/app/
  layout.jsx        root: <html>, Geist + Geist Mono, site metadata (buildMetadata)
  globals.css  not-found.jsx
  favicon.ico  icon.png  apple-icon.png      photo icons (file conventions)
  sitemap.js  robots.js                       generated from the database
  (site)/           public pages: layout.jsx (navbar, footer, chatbot, tab bar, JSON-LD), page.jsx,
                    opengraph-image.js, video/page.jsx, video/opengraph-image.js
  admin/            login/, (protected)/ (layout checks the admin, page.jsx, [section]/page.jsx)
  api/              chat/, knowledge/, auth/[...all]/, admin/{content,settings,me,oembed}/
components/
  home/             one file per home section (Hero, Overview, Projects, SelectedEdits, Journey, Skills, About,
                    Testimonials, Contact) + IntroVideoButton
  certificates/     CertificatesSection (accordion, timeline and modal)
  video/            VideoGallery (filters, grids), VideoShowcase (home page panels), MutedPreview, VideoModal (shared player popup)
  chatbot/          ChatLauncher (button, lazy loader), PortfolioChatbot (logic), ChatPanel, ChatHeader, ChatStart,
                    MessageList, ChatInput, ChatMarkdown, TypingIndicator, chatMessages
  navbar/  footer/  site chrome (Navbar, MobileTabBar, Footer), rendered by the (site) layout
  shared/           Section, SectionHeading, Reveal
  ui/               small primitives (Card, Modal, LiteYouTube, YouTubeThumbnail)
  admin/            admin shell, collection manager, forms, fields/
lib/
  content/          MongoDB content: schemas, fields, queries (cached), repo (writes), api, knowledge,
                    images, youtube, collections, revalidate
  data/             static config only: navigation, admin sections, SEO constants and JSON-LD builders
  knowledge/        static chatbot JSON (FAQ, education, experience, achievements, updates, assistant)
  hooks/            client hooks (useActiveSection, useChatOpen, useChatPanel)
  auth.js  auth-client.js  auth-guard.js  admins.js  admin-api.js   admin login and checks
  db.js  db-config.js                                               MongoDB client
  scrollLock.js     page scroll lock for modals and the chat
  shareImage.jsx    1200×630 share cards for the opengraph-image routes
  chat.js           server helpers for the assistant API
  assistantEngine.js, portfolioKnowledge.js, styles.js
scripts/            seed.mjs + seed-data.json, admin.mjs (allowlist), icons.mjs (site icons)
assets/fonts/       Geist-Bold.ttf + OFL.txt, for the share images only
assets/icon-source/ portrait.png, the source photo for the site icons
public/             images, certificates, CV, icons/, seo/, site.webmanifest, browserconfig.xml
```

## Code style

- In each file, define functions, constants and logic at the top; JSX and design go below.
- Server components by default. Add `"use client"` only when a file uses state, effects, refs, browser APIs or event handlers.
- Initial HTML must contain all section text. Never render `opacity: 0` (or hidden text) from the server: use `components/shared/Reveal.jsx`, which only hides below-the-fold blocks after hydration.
- Content lives in MongoDB (see Content below), not in components or `lib/data`.
- Images: `next/image` with real `width`/`height` and a correct `sizes`; only the hero portrait gets `priority`. Keep project posters around 800px wide and under 150 KB.
- In-page links use `/#id` so they work from every route. Sections keep the `hash-span` anchor offset under the fixed navbar.
- Use named constants instead of magic numbers; no `console.log`.
- Secrets stay server-only. Never prefix a secret with `NEXT_PUBLIC_`.

## Theme tokens (Midnight Navy)

Single source of truth: the CSS variables in `src/app/globals.css` (`:root`, stored as RGB channels). `tailwind.config.js` reads the same variables, so use the Tailwind names in components (`bg-surface`, `text-muted`, `bg-accent text-on-accent`). No raw hex in components.

| Token | Tailwind | Value | Use |
|---|---|---|---|
| `--color-bg` | `bg` | #0b1120 | page background |
| `--color-band` | `band` | #0e1626 | full-width section bands on the home page |
| `--color-surface` | `surface` | #111827 | cards, panels, navbar |
| `--color-raised` | `raised` | #172033 | inputs, chips, nested panels |
| `--color-border` | `border` | #263449 | borders, dividers |
| `--color-text` | `text` | #f8fafc | body text |
| `--color-muted` | `muted` | #94a3b8 | secondary text |
| `--color-accent` | `accent` | #38bdf8 | primary actions, active nav, focus ring, key highlights |
| `--color-accent-hover` | `accent-hover` | #7dd3fc | hover on accent |
| `--color-on-accent` | `on-accent` | #0b1120 | text/icons on accent (never white on accent) |
| `--color-video` | `video` | #F5A524 | only on /video |

- Type: Geist for all text, Geist Mono (`font-mono` or `.eyebrow`) for eyebrows, small tags, stack chips and dates. The scale (body 15/16px, line-height 1.6; `h1` clamp(2.25rem, 5vw, 3.75rem)/700; `h2` 1.75rem on phones, up to 2.5rem on desktop, /650) lives in the base layer of `globals.css`: don't put size, weight or tracking classes on page and section headings.
- Rhythm: home sections share `.section-space` and the `.portfolio-wrap` container. Selected edits, Skills and Certificates are full-width bands (`<Section isBand>` / `bg-band`), the others sit on the page background. The first featured project is the large card, the rest an equal grid; the Journey is a timeline, not cards.
- Radii: 8px (`rounded-lg` / `rounded`), 16px (`rounded-2xl`) or full. Other radius classes do not exist in the Tailwind config.
- Buttons: exactly two styles, `.btn-primary` and `.btn-secondary` (globals.css). Min height 44px.
- Small text must keep at least 4.5:1 contrast: use `text` or `muted`, never translucent white.
- Motion: only `Reveal`, the "Up next" ticker, the chat panel opening (transform and opacity, no slide with reduced motion), the pinned video showcase and the thin scroll progress line (`.scroll-progress`, CSS only, off with reduced motion).
- Pinned showcase (`.edit-stack` in `globals.css`, `components/video/VideoShowcase.jsx`): from 768px wide and 480px high, panels fit between the navbar and the bottom of the screen, use `position: sticky` and cover each other; the shrink and dimming are CSS scroll-driven animation inside `@supports`, off with reduced motion. Never add scroll listeners or slow the scroll, and never put `overflow` on a parent (it breaks sticky). The panel in front plays muted after 0.7s: one YouTube iframe at a time, shown only once it really plays, never on phones, with reduced motion or with data saver. Below that size it is a scroll-snap swipe row.
- Glass: only the navbar (and its menu), phone tab bar, popups (`ui/Modal.jsx`), chat header and the text over videos. Values are the `--glass-*` variables in `globals.css`: translucent navy, blur of 12px or less, thin light border, text at least 4.5:1 even over a white image, solid without `backdrop-filter` or with `prefers-reduced-transparency`. Content cards stay solid. On an element that contains another glass layer, put the blur on a pseudo-element (see `.site-nav::before`).
- No parallax, cursor effects or 3D. framer-motion parts sit inside `<MotionConfig reducedMotion="user">`. No hover lifts, glows, gradients or looping decoration.

## Content (MongoDB)

All site content lives in MongoDB (database `portfolio`) and is edited at `/admin`. Never hard-code content in components or `lib/data`; only layout and static UI text (section headings, button labels) stay in code.

- Collections: `settings` (one doc, `_id: "site"`), `projects`, `skills`, `journey`, `certificates`, `videos`, `testimonials`. Schemas: `lib/content/schemas.js` (zod), used by the admin forms and re-checked on every write.
- Reads: `lib/content/queries.js` (`unstable_cache` + one tag per collection). Writes: `lib/content/repo.js`, only via the admin API (`src/app/api/admin/content/*`, `/api/admin/settings`), each wrapped in `adminHandler` (admin session, same-origin writes, validation) and followed by `revalidateContent(tag)`.
- Admin UI: `components/admin/CollectionManager.jsx` + `ContentForm.jsx`, driven by `lib/content/fields.js`. Add a field = schema + field definition + where it renders.
- Images: no uploads. Image fields take a `/public` path or an ImgBB direct link (`https://i.ibb.co/...` or `https://i.ibb.co.com/...`); allowed hosts live in `lib/content/images.js` (also feeds `next.config.mjs`).
- Videos: store only the 11-character YouTube ID (`lib/content/youtube.js` parses links, Shorts, embed code). Titles auto-fill via `/api/admin/oembed`. Thumbnails: optional custom image (`thumbnail` on videos, `introVideoThumbnail` in settings), else the largest YouTube size that exists (maxres → sd → hq), chosen on the server by `lib/content/thumbnails.server.js` (cached a day) and used for the cards, the modal poster and JSON-LD `thumbnailUrl`. `components/ui/YouTubeThumbnail.jsx` falls back further on the client if an image fails. `/video` plays them in a modal; the amber `video` token is used only there.
- Chatbot: profile (including contact details from `settings.socials`), projects, skills and certificates come from the database (`lib/content/knowledge.js`, served at `/api/knowledge`); FAQ, education, experience, achievements and updates are static JSON in `lib/knowledge/`. No contact details or names are hard-coded in the chatbot.
- Cache: content is cached with `unstable_cache` tags and only refreshed by `revalidateContent` after an admin write. A change made straight in the database (a script, Atlas) does not show until that tag is revalidated (save the item once in /admin) or the build cache is cleared (`.next/cache`).
- `npm run seed` imports the original content from `scripts/seed-data.json`. It only inserts missing items, so it never overwrites admin edits.
- Admins: `npm run admin:add -- email`, `admin:remove`, `admin:list`. The `admins` collection is the allowlist: Better Auth refuses to create a user whose email is not in it, and `lib/auth-guard.js` re-checks the session, role and allowlist on every admin page and API call.

## SEO

- Metadata: `buildMetadata` in `lib/data/seo.js` (from settings). Pages set their own `title`, `description`, `canonical` and `openGraph`.
- Share images: `opengraph-image.js` routes render 1200×630 cards with `lib/shareImage.jsx` (name, role line, `settings.seo.ogImage` photo, which must be JPG or PNG). Do not set `openGraph.images` in metadata: it would override them.
- Icons: a face-centred circular crop of the portrait photo on navy. `src/app/favicon.ico` (16/32/48), `icon.png` (192, a multiple of 48 as Google asks), `apple-icon.png` (180); manifest icons in `public/icons/` (192, 512, maskable 512 with the face inside the safe zone). Source: `assets/icon-source/portrait.png` (1024×1536); regenerate them all with `npm run icons` (`scripts/icons.mjs`), never by hand.
- JSON-LD: `buildJsonLd` (Person with every `alternateNames` entry, school, address, socials; WebSite; ProfilePage; intro VideoObject; Bookeeds) in the (site) layout, and `buildVideoPageJsonLd` on /video. A VideoObject needs the real YouTube upload date (`uploadDate` on videos, `introVideoUploadDate` in settings); without it the video is left out. Never invent a date.
- `src/app/sitemap.js` and `robots.js`: `/` always, `/video` only while live; `/admin` and `/api` disallowed.

## Rules

- Never remove certificates. Every certificate in the `certificates` collection (17 today; originals in `scripts/seed-data.json`) and every file in `public/certificates/` stays.
- No fake testimonials, reviews, metrics or numbers. Only real, verifiable content.
- Keep the security headers in `vercel.json`. `microphone=(self)` is needed by the assistant's voice button; camera and geolocation stay off.
- Never create scratch, temp, audit or clone folders inside the repo (no `.tmp/`, no copies of the project). Use the OS temp dir for throwaway files.
- Commits: short, natural, human-sounding messages (for example "Add video page placeholder", "Fix contact form focus ring"). No prefixes like `feat:`, no AI attribution.

## Commands

- `npm run dev`: local dev server
- `npm run build`: production build (must pass before committing)
- `npm run lint`: ESLint (eslint-config-next)

Environment variables are listed in `.env.example`.
