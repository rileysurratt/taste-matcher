"use client";

import { useEffect, useState } from "react";
import PosterCard from "./PosterCard";
import { rankRecommendations, onePerFranchise, sharedTopGenres, interleave } from "@/lib/recommend";

// "Watch together": asks /api/similar about every pick on both lists, adds
// top-rated titles from the genres you both like (/api/discover), ranks the pile so the top titles suit both people, then keeps only
// one title per franchise so it isn't all Marvel

// how many top-ranked titles to check for franchises (extra room for ones we drop)
const CHECK_SIMILAR = 30;
const CHECK_DISCOVER = 20;
const SHOW = 12;

const TYPES = [
  { value: "either", label: "Either" },
  { value: "movie", label: "Movies" },
  { value: "tv", label: "Shows" },
];

// genresA / genresB = each person's picked genres { top, also }
// solo: just one person ("Picked for you"): leave out listB/genresB and their own picks are used
export default function WatchTogether({ listA, listB: otherList, genresA = {}, genresB: otherGenres = {}, solo = false }) {
  const listB = solo ? listA : otherList;
  const genresB = solo ? genresA : otherGenres;
  const [candidates, setCandidates] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | done | error
  const [details, setDetails] = useState({ key: "", byId: {} });
  const [type, setType] = useState("either"); // either | movie | tv

  // only refetch when the set of picks changes, not on every render
  const ids = [...new Set([...listA, ...listB].map((item) => item.id))].sort();
  const idsKey = ids.join(",");
  // the genres you both like most, for the Discover search
  const picked = { genresA, genresB, solo };
  const genresKey = sharedTopGenres(listA, listB, 3, picked).join(",");
  // only Discover the kinds of titles you actually picked (movies, shows or both)
  const typesKey = [...new Set([...listA, ...listB].map((item) => item.type))].sort().join(",");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setStatus("loading");
      try {
        const urls = idsKey.split(",").map((id) => `/api/similar?id=${encodeURIComponent(id)}`);
        // plus the best-rated movies and shows in the genres you both like
        if (genresKey) {
          for (const kind of typesKey.split(",")) {
            urls.push(`/api/discover?type=${kind}&genres=${genresKey}`);
          }
        }

        const lists = await Promise.all(
          urls.map(async (url) => {
            const res = await fetch(url);
            // one bad request shouldn't sink the whole section
            if (!res.ok) return [];
            const data = await res.json();
            return data.results;
          })
        );
        if (!cancelled) {
          setCandidates(lists.flat());
          setStatus("done");
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [idsKey, genresKey, typesKey]);

  // filter by type before ranking, so the top picks are all the kind you asked for
  const pool = type === "either" ? candidates : candidates.filter((item) => item.type === type);
  // rank "people also watched" and Discover separately; Discover gets every
  // third spot below, otherwise it loses every tie and never shows up
  const ready = status === "done";
  const similarTop = ready
    ? rankRecommendations(pool.filter((item) => item.source !== "discover"), listA, listB, CHECK_SIMILAR, picked)
    : [];
  const discoverTop = ready
    ? rankRecommendations(pool.filter((item) => item.source === "discover"), listA, listB, CHECK_DISCOVER, picked)
    : [];
  const topKey = [...new Set([...similarTop, ...discoverTop].map((item) => item.id))].join(",");

  // look up collections + studios for the top candidates
  useEffect(() => {
    if (!topKey) return;
    let cancelled = false;

    fetch(`/api/details?ids=${topKey}`)
      .then((res) => (res.ok ? res.json() : { results: {} }))
      .catch(() => ({ results: {} })) // no details = no franchise filtering, still show picks
      .then((data) => {
        if (!cancelled) setDetails({ key: topKey, byId: data.results });
      });

    return () => {
      cancelled = true;
    };
  }, [topKey]);

  const detailsReady = topKey !== "" && details.key === topKey;
  // one per franchise within each list first, so dropped titles don't throw
  // off the 2-to-1 mix, then once more across both (e.g. Marvel in each)
  const ranked = detailsReady
    ? onePerFranchise(
        interleave(
          onePerFranchise(similarTop, details.byId, CHECK_SIMILAR),
          onePerFranchise(discoverTop, details.byId, CHECK_DISCOVER)
        ),
        details.byId,
        SHOW
      )
    : [];
  const loading = status === "loading" || (topKey !== "" && !detailsReady);

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-[-0.04em]">{solo ? "Picked for you" : "Watch together"}</h2>

        {/* Movie / Show / Either */}
        <div className="flex gap-3">
          {TYPES.map((option) => (
            <button
              key={option.value}
              onClick={() => setType(option.value)}
              aria-pressed={type === option.value}
              className={`h-10 rounded-[20px] px-7 text-sm font-medium transition ${
                type === option.value ? "bg-purple" : "border border-line hover:border-muted"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="mt-4 flex items-center gap-3 text-sm text-muted">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-lavender border-t-transparent" />
          {solo ? "Finding picks for you…" : "Finding picks for both of you…"}
        </div>
      )}

      {status === "error" && (
        <p className="mt-3 text-sm text-muted">Couldn&apos;t load recommendations. Try refreshing.</p>
      )}

      {status === "done" && topKey === "" && (
        <p className="mt-3 text-sm text-muted">
          {type === "either"
            ? "No recommendations yet. Add a few more picks."
            : `No ${type === "tv" ? "shows" : "movies"} to suggest yet. Try Either, or add a few ${type === "tv" ? "shows" : "movies"} to your picks.`}
        </p>
      )}

      {ranked.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
          {ranked.map((item) => (
            <div key={item.id}>
              <PosterCard item={item} />
              <p className="mt-[7px] text-xs font-medium text-lavender">{item.reason}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
