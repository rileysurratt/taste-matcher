# taste matcher

**Find what to watch — together.** You and a friend each add favorite movies and shows. Taste Matcher scores how well your tastes line up and picks something you'll both like.

**Live:** [taste-matcher.vercel.app](https://taste-matcher.vercel.app) · **Roadmap:** [project board](https://github.com/users/rileysurratt/projects/6)

![Home page](docs/screenshots/home.png)

## How it works

1. **Start a room.** You get a short code and a link to send a friend.
2. **Both add favorites.** Search any movie or show and pick at least 3 genres. Double-click a genre (or tap ☆) to star up to 3 top favorites; they count the most.
3. **See your match.** A live compatibility score, the titles you both love, and a **Watch together** list ranked so every pick works for both of you.

Alone for now? **Solo mode** shows "Picked for you" recommendations while you wait, and switches to Watch together as soon as your friend joins.

| A room, both people in | On a phone |
| --- | --- |
| ![Room with a live 85% match](docs/screenshots/room.png) | ![Room on a phone](docs/screenshots/room-phone.png) |

![Start or join a room](docs/screenshots/start-room.png)

## Features (v1.0)

- **Rooms**: shareable 6-character codes, no accounts needed. Each device remembers who you are.
- **Live updates**: both screens update within seconds through Supabase Realtime, with a polling fallback.
- **Taste score**: cosine similarity of the two genre profiles, built from your favorites plus your picked genres. Starred genres weigh 3×.
- **Watch together**: TMDB recommendations for each favorite, ranked by the *lower* of the two fit scores, mixed with highly rated picks, and kept to one title per franchise. Filter by Movies, Shows or Either.
- **Phone-first room**: You / Friend / Together tabs, swipeable poster rows, no sideways scrolling.
- **Friendly states**: spinners and loading posters, helpful empty messages, and a 404 page.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) + React 19
- [Tailwind CSS v4](https://tailwindcss.com)
- [Supabase](https://supabase.com): Postgres tables for rooms, members and favorites, Row Level Security, Realtime
- [TMDB API](https://www.themoviedb.org/documentation/api) for search, posters and recommendations, called from server routes so the token stays private
- Deployed on [Vercel](https://vercel.com)
- Tests run with Node's built-in `node --test`

## Run it locally

You need Node 22+, a free [TMDB](https://www.themoviedb.org/settings/api) API read token and a free [Supabase](https://supabase.com) project.

```bash
git clone https://github.com/rileysurratt/taste-matcher.git
cd taste-matcher
npm install
cp .env.example .env.local   # then fill in the three values
```

In the Supabase dashboard, open **SQL Editor**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**. That creates the tables, the security policies and Realtime.

```bash
npm run dev     # http://localhost:3000
npm test        # unit tests for matching, ranking, genres and room codes
npm run lint
```

To try it on your phone, open `http://<your-computer's-ip>:3000` on the same Wi-Fi.

## Project structure

```
src/
  app/            pages (/, /match, /compare, /room, /room/[code]) and API routes
    api/          search, trending, similar, discover, details, room (TMDB + Supabase)
  components/     UI: poster cards, picks panel, genre chips, Watch together
    room/         room screens: start/join, name box, share bar, live match
  lib/            pure logic with tests: match, recommend, genres, roomCode, normalize
supabase/
  schema.sql      database tables, Row Level Security and grants
```

## Roadmap

Follow progress on the [public project board](https://github.com/users/rileysurratt/projects/6).

- **v2.0**: accounts (email + Google), a saved profile you can reuse in any room, title details (description, trailer, where to stream), a tappable "why this pick" badge, and Taste Twins.
- **v3.0**: groups of 3–5, swipe mode, smarter matching from plot descriptions.
- **v4.0**: a taste quiz and cross-genre "blend" suggestions.

## Credits

<img src="public/tmdb.svg" alt="TMDB" width="160">

This product uses the TMDB API but is not endorsed or certified by TMDB. Movie and show data and posters come from [The Movie Database](https://www.themoviedb.org).
