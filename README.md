# Namma Seva

A bilingual (English and Kannada) directory that helps people in Tumakuru, Karnataka find, book and message independent local workers.

React + Vite frontend, Vercel Functions, Supabase for database, sign-in and photo storage.

## What it does

- **Find workers** by service, area, visit fee, experience and availability, as a list or on a map.
- **Book a worker** and follow the booking from request to completion, then leave a review.
- **Post a job** so matching workers are alerted, reply, and talk in a private chat.
- **Worker accounts** to register, edit the public profile, set availability and manage bookings.
- **Owner page** at `/admin` to suspend, publish or verify profiles.
- Works on phones, tablets and laptops, in English and Kannada.

The site takes no payments. Workers are independent and set their own prices.

## Run it

```sh
npm ci
cp .env.example .env.local   # optional: without Supabase keys the site shows sample workers
npm run dev                  # http://localhost:3000
npm test
npm run build
```

## Where things are

| Path | What it holds |
| --- | --- |
| `src/pages/` | One file per page; `account/` has the customer and worker dashboards |
| `src/components/` | Pieces shared by several pages (navigation, footer, worker card, location search) |
| `src/api/` | All Supabase calls |
| `src/i18n/` | English and Kannada text (`en*.js`, `kn*.js`: same keys in both) |
| `src/data/` | Service categories, and sample workers shown when no real worker is listed |
| `src/lib/` | Small helpers (errors, dates, redirects) |
| `src/styles/` | Stylesheets; colours and spacing are in `tokens.css` |
| `src/routes.jsx` | Page addresses |
| `api/` | Vercel Functions: worker registration and location search |
| `supabase/migrations/` | Database changes, applied in filename order |
| `docs/SETUP.md` | Supabase, Turnstile and Vercel setup, access rules |

In Vercel, **Root Directory** must be empty (the repository root).
