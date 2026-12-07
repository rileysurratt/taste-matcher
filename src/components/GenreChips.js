"use client";

import { useFavorites } from "./FavoritesProvider";
import { GENRE_OPTIONS, MAX_TOP_GENRES, MIN_GENRES, genreCount, genreLabel } from "@/lib/genres";

// Genre chips: tap to pick (no limit). Double-click the chip or tap ☆ to star it as one of your top 3.
// Works anywhere there's a favorites context: /match and inside rooms.

export default function GenreChips({ className = "" }) {
  const { genres, toggleGenre, toggleTopGenre, starGenre } = useFavorites();
  const pickedGenres = genreCount(genres);

  return (
    <div className={className}>
      <p className="text-xs font-medium text-lavender">
        YOUR GENRES · {pickedGenres} PICKED · {genres.top.length}/{MAX_TOP_GENRES} ★
      </p>
      <p className="mt-1 text-xs text-muted">
        Pick at least {MIN_GENRES}. Double-click (or tap ☆) to star up to {MAX_TOP_GENRES} favorites, they count the most.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {GENRE_OPTIONS.map((genre) => {
          const isTop = genres.top.includes(genre);
          const picked = isTop || genres.also.includes(genre);
          const starsFull = !isTop && genres.top.length >= MAX_TOP_GENRES;
          return (
            <div
              key={genre}
              className={`flex h-8 items-center rounded-2xl text-xs font-medium capitalize transition ${
                isTop
                  ? "bg-purple"
                  : picked
                    ? "border border-purple bg-purple/20"
                    : "border border-line hover:border-muted"
              }`}
            >
              <button
                // 1st click picks/unpicks. A double-click fires a 2nd click with
                // detail = 2: instead of undoing the 1st, star the genre.
                onClick={(e) => (e.detail === 2 ? starGenre(genre) : toggleGenre(genre))}
                aria-pressed={picked}
                className={`h-full select-none capitalize ${picked ? "pl-3 pr-1" : "px-3"}`}
              >
                {genreLabel(genre)}
              </button>
              {picked && (
                <button
                  onClick={() => toggleTopGenre(genre)}
                  disabled={starsFull}
                  aria-pressed={isTop}
                  aria-label={isTop ? `Unstar ${genreLabel(genre)}` : `Star ${genreLabel(genre)}`}
                  title={starsFull ? `You already starred ${MAX_TOP_GENRES}` : undefined}
                  className="h-full pl-1 pr-3 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isTop ? "★" : "☆"}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
