# Afrid Portfolio

Personal portfolio of MD Afrid Foisal Opu: CSE student at IIUC, full-stack web developer in progress, founder of Bookeeds and video editor.

Live: [md-afrid-foisal-opu.xyz](https://md-afrid-foisal-opu.xyz)

## Stack

- Next.js 16 (App Router), React 19, JavaScript (no TypeScript)
- Tailwind CSS 3, with theme tokens as CSS variables in `src/app/globals.css`
- MongoDB for all site content, edited in a small admin dashboard
- Better Auth with Google sign-in, limited to an allowlist of admin emails
- Gemini for the portfolio chatbot (server-side, streamed), with a local fallback engine
- EmailJS for the contact form
- Deployed on Vercel

## Pages

- `/`: Hero, Overview, Projects, Journey, Skills, About, Certificates, Testimonials (hidden while empty) and Contact
- `/video`: video editing gallery. Turned on or off in admin settings; shows "Coming soon" until a video is published.
- `/admin`: content dashboard (sign-in required)

## Folder structure

```
src/proxy.js     request middleware: blocks /admin and /api/admin without a session cookie
src/app/         routes only: (site) public pages, admin/, api/, sitemap.js, robots.js, icons
components/      UI by area: home/, video/, certificates/, chatbot/, navbar/, footer/, shared/, ui/, admin/
lib/
  content/       MongoDB content: zod schemas, admin form fields, cached queries, writes
  data/          static config: navigation, admin sections, SEO and JSON-LD builders
  knowledge/     static chatbot JSON (FAQ, education, experience, achievements, updates)
  hooks/         client hooks
  auth*.js, admins.js, db.js, chat.js, shareImage.jsx, ...
scripts/         seed.mjs + seed-data.json, admin.mjs
assets/fonts/    Geist Bold for the generated share images (OFL licence included)
public/          images, certificates, CV, icons, site.webmanifest
```

`CLAUDE.md` has the full conventions (code style, theme tokens, content rules).

## Getting started

```bash
npm install
cp .env.example .env   # then fill in the values
npm run seed           # first run only: imports the original content
npm run admin:add -- you@example.com
npm run dev            # http://localhost:3000
```

## Environment variables

Names only; see `.env.example` for notes. Never put a secret behind `NEXT_PUBLIC_`.

| Name | Where | Purpose |
|---|---|---|
| `MONGODB_URI` | server | MongoDB connection (database name is in `lib/db-config.js`) |
| `BETTER_AUTH_SECRET` | server | Session signing secret |
| `BETTER_AUTH_URL` | server | Site origin, e.g. `http://localhost:3000` or the production domain |
| `BETTER_AUTH_TRUSTED_ORIGINS` | server | Optional, comma-separated extra origins (e.g. a preview URL) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | server | Google OAuth for admin sign-in |
| `GEMINI_API_KEY` | server | Chatbot |
| `GEMINI_MODEL` | server | Optional Gemini model override (default `gemini-3.5-flash-lite`) |
| `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `_TEMPLATE_ID`, `_PUBLIC_KEY`, `_TO_EMAIL`, `_TO_NAME` | browser | Contact form |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` | ESLint |
| `npm run seed` | Inserts content from `scripts/seed-data.json` that is missing from the database. Never overwrites edits. |
| `npm run admin:add -- email` | Adds an email to the admin allowlist |
| `npm run admin:remove -- email` | Removes it and signs that user out |
| `npm run admin:list` | Lists admin emails |

## Editing content

Sign in at `/admin` with an allowlisted Google account. Projects, skills, journey, certificates, testimonials, videos and site settings (profile, hero, ticker, socials, SEO, intro video, video page switch) are all edited there. Every save is validated on the server and refreshes the affected pages.

- Images are not uploaded: use a path under `/public` or an ImgBB direct link (`https://i.ibb.co/...` or `https://i.ibb.co.com/...`).
- Videos: paste a YouTube link, Shorts link or embed code. Only the ID is stored and the title fills in automatically. Add the YouTube upload date so the video is included in structured data.
- Content changed directly in the database (not through `/admin`) stays cached until it is saved once in `/admin` or the build cache is cleared.

## Deployment (Vercel)

- Add the environment variables above for each environment (Production, Preview).
- MongoDB Atlas must accept connections from Vercel (Network Access); the build reads the database too.
- Google OAuth needs `<origin>/api/auth/callback/google` registered for every origin you sign in from. Preview URLs change per deployment, so use a fixed preview domain (or the branch alias) as `BETTER_AUTH_URL` and register that.
- The production alias `md-afrid-foisal-opu.vercel.app` redirects to the main domain (`next.config.mjs`). Preview URLs are not redirected.
- Security headers live in `vercel.json`.
