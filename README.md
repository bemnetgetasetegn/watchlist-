# Our Movie Date ❤️

A beautiful, premium romantic movie app for couples. Built with Next.js 15, TypeScript, Tailwind CSS, Supabase, and Framer Motion.

## Setup Guide

### 1. Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your values:

```bash
cp .env.local.example .env.local
```

You need:
- **Supabase**: Create a project at [supabase.com](https://supabase.com). Get the URL and anon key from Settings > API.
- **TMDB API Key**: Register for free at [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api).

### 2. Set Up Database

1. Go to your Supabase project
2. Open the **SQL Editor**
3. Copy and paste the contents of `supabase/schema.sql`
4. Run it

Optionally set up Storage for photo uploads:
1. Go to Storage in Supabase
2. Create a new bucket called `memories`
3. Set it to **Public**

### 3. Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## How It Works

### For Couples
1. **One partner** visits the app and clicks "Create our space"
2. Enter your names and create the space
3. You get a **6-character invite code** (e.g. `MOON42`)
4. Share the code with your partner
5. Your partner visits the app, clicks "Join with code", and enters the code
6. You now **share one watchlist**!

### Features
- 🍿 **Shared Watchlist** — Add movies together
- 🔭 **Discover** — Search by title, genre, year, actor, or director
- 🎬 **Movie Detail** — Trailers, cast, overview, IMDb link
- ❤️ **Date Night Picker** — Random movie selector with confetti
- 📝 **Watched Timeline** — Track every movie with ratings & notes
- 📸 **Memories** — Add quotes and notes to watched movies
- 📅 **Calendar** — Plan upcoming movie nights
- 👥 **Profile** — Stats, compatibility, favorite genres

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 15 (App Router) | Framework |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Framer Motion | Animations |
| Supabase | Database & Storage |
| TMDB API | Movie data |
| React Query | Data fetching |
| Lucide React | Icons |

## Project Structure

```
src/
├── app/                    # Pages (App Router)
│   ├── page.tsx           # Landing page
│   ├── onboarding/        # Create/join couple space
│   ├── dashboard/         # Home dashboard
│   ├── discover/          # Movie discovery
│   ├── movie/[id]/        # Movie detail
│   ├── watchlist/         # Shared watchlist
│   ├── watched/           # Watched timeline
│   ├── memories/          # Movie memories
│   ├── date-night/        # Random picker
│   ├── calendar/          # Movie night planner
│   └── profile/           # Couple profile & stats
├── components/             # Reusable components
├── features/               # Server actions by feature
├── lib/                    # Supabase, TMDB clients
└── types/                  # TypeScript types
```

## Recommendations

- Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as environment variables in your deployment platform (Vercel, etc.)
- `TMDB_API_KEY` should be kept **server-side only** (no `NEXT_PUBLIC_` prefix)
- The app uses cookies to persist the couple ID — no auth required!

---

Made with ❤️ for couples who love movies.
