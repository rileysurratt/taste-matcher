"use client";

import Image from "next/image";
import { useFavorites } from "./FavoritesProvider";
import { useRouter } from "next/navigation";
import { MIN_GENRES, genreCount } from "@/lib/genres";
import GenreChips from "./GenreChips";

const WORDS = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
];
const MIN_PICKS = 3;

// "Your picks" panel is designed in Figma
// title: heading text. findMatches: show the "Find matches" button (off inside a room,
// where matching happens live on the same page). sticky: stay in view while the page
// scrolls (off in rooms, where another panel sits underneath it)

export default function PicksPanel({ title = "Your Picks", findMatches = true, sticky = true }) {
  const { favorites, removeFavorite, genres } = useFavorites();
  const router = useRouter();
  const count = favorites.length;
  const countWord = WORDS[count] ?? count;
  const pickedGenres = genreCount(genres);
  const ready = count >= MIN_PICKS && pickedGenres >= MIN_GENRES;

  // what's still missing before you can find matches
  const goal = findMatches ? "to find your people" : "to get recommendations";
  let hint = findMatches ? "Ready when you are." : "You're all set. Keep adding if you like.";
  if (count < MIN_PICKS) {
    hint = `Add ${MIN_PICKS - count} more favorite${MIN_PICKS - count === 1 ? "" : "s"} ${goal}.`;
  } else if (pickedGenres < MIN_GENRES) {
    hint = `Pick ${MIN_GENRES - pickedGenres} more genre${MIN_GENRES - pickedGenres === 1 ? "" : "s"} ${goal}.`;
  }

  return (
    <aside
      className={`flex w-full flex-col rounded-[28px] bg-surface p-6 lg:w-[384px] lg:shrink-0 ${
        sticky ? "lg:sticky lg:top-6 lg:min-h-[690px]" : ""
      }`}
    >
      <div className="flex items-start justify-between">
        <h2 className="text-[32px] font-semibold leading-10 tracking-[-0.04em]">
          {title}
        </h2>
        <span className="flex h-10 w-14 -rotate-5 items-center justify-center rounded-[20px] bg-lavender text-sm font-medium text-background">
          {String(count).padStart(2, "0")}
        </span>
      </div>
      <p className="mt-3 text-sm font-medium text-muted">
        {count === 0
          ? "Nothing yet. Tap + on anything you love!"
          : `${countWord} favorite${count === 1 ? "" : "s"}. A little bit of you.`}
      </p>

      <ul className="mt-6 flex max-h-[392px] flex-col gap-[26px] overflow-y-auto">
        {favorites.map((item) => (
          <li key={item.id} className="flex items-center gap-4">
            <div className="relative h-[72px] w-12 shrink-0 overflow-hidden rounded-lg bg-elevated">
              {item.poster && (
                <Image
                  src={item.poster}
                  alt=""
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate">{item.title}</p>
              <p className="mt-1 text-xs font-medium text-muted">
                {item.year ?? "-"} · {item.type === "tv" ? "Show" : "Movie"}
              </p>
            </div>
            <button
              onClick={() => removeFavorite(item.id)}
              aria-label={`Remove ${item.title}`}
              className="px-2 text-muted hover:text-foreground"
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      <GenreChips className="mt-8" />

      <div className="mt-auto pt-8">
        <p className="text-xs font-medium text-lavender">
          GOOD TASTE TAKES A FEW PICKS
        </p>
        <p className="mt-2 text-sm font-medium text-muted">
          {hint}
        </p>
        {findMatches && (
          <button
            disabled={!ready}
            onClick={() => router.push("/compare")}
            className="mt-6 h-12 w-full rounded-3xl bg-purple text-sm font-medium hover:bg-purple/85 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Find matches&nbsp;&nbsp;↗
          </button>
        )}
      </div>
    </aside>
  );
}
