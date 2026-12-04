"use client";

import { useEffect, useState } from "react";
import PosterCard from "./PosterCard";
import { rankRecommendations, onePerFranchise } from "@/lib/recommend";

// "Watch together": asks /api/similar about every pick on both lists,
// ranks the pile so the top titles suit both people, then keeps only
// one title per franchise so it isn't all Marvel

// how many top-ranked titles to check for franchises (extra room for ones we drop)
const CHECK = 40;
const SHOW = 12;

export default function WatchTogether({ listA, listB }) {
  const [candidates, setCandidates] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | done | error
  const [details, setDetails] = useState({ key: "", byId: {} });

  // only refetch when the set of picks changes, not on every render
  const ids = [...new Set([...listA, ...listB].map((item) => item.id))].sort();
  const idsKey = ids.join(",");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setStatus("loading");
      try {
        const lists = await Promise.all(
          idsKey.split(",").map(async (id) => {
            const res = await fetch(`/api/similar?id=${encodeURIComponent(id)}`);
            // one bad title shouldn't sink the whole section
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
  }, [idsKey]);

  const top = status === "done" ? rankRecommendations(candidates, listA, listB, CHECK) : [];
  const topKey = top.map((item) => item.id).join(",");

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
  const ranked = detailsReady ? onePerFranchise(top, details.byId, SHOW) : [];
  const loading = status === "loading" || (topKey !== "" && !detailsReady);

  return (
    <section>
      <h2 className="text-2xl font-semibold tracking-[-0.04em]">Watch together</h2>

      {loading && (
        <div className="mt-4 flex items-center gap-3 text-sm text-muted">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-lavender border-t-transparent" />
          Finding picks for both of you…
        </div>
      )}

      {status === "error" && (
        <p className="mt-3 text-sm text-muted">Couldn&apos;t load recommendations. Try refreshing.</p>
      )}

      {status === "done" && topKey === "" && (
        <p className="mt-3 text-sm text-muted">No recommendations yet. Add a few more picks.</p>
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
