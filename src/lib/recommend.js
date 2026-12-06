import { genreProfile, cosineSimilarity } from "./match.js";
import { genreLabel } from "./genres.js";

// Turns a pile of TMDB recs. into ranked "watch together" list


// How one title fits the user's taste 0 to 1
export function fitScore(item, profile){
    return cosineSimilarity(genreProfile([item]), profile);
}

// One line reason: genre in this title that you BOTH like most,
// plus the favorite it came from if we know it ("· because of Dune")
// solo = one person on their own: "You love sci-fi" instead of "You both love sci-fi"
export function reasonFor(item, profileA, profileB, sourceTitle, solo = false){
    let best = null;
    let bestCount = 0;

    for(const genre of item.genres){
        const both = Math.min(profileA[genre] ?? 0, profileB[genre] ?? 0);
        if(both > bestCount){
            best = genre;
            bestCount = both;
        }
    }

    const because = sourceTitle
        ? ` · because of ${sourceTitle}`
        : item.source === "discover" ? " · highly rated" : "";
    if(!best) return `Something new for ${solo ? "you" : "both of you"}${because}`;
    return `${solo ? "You love" : "You both love"} ${genreLabel(best)}${because}`;
}

// genresA / genresB = each person's picked genres { top, also } (optional)
// Solo mode: pass the same list and genres as A and B, plus solo: true for the wording
export function rankRecommendations(candidates, listA, listB, limit = 12, { genresA = {}, genresB = {}, solo = false } = {}){
    // Titles either person already picked shouldn't be recommended
    const alreadyPicked = new Set([...listA, ...listB].map((item) => item.id));
    const profileA = genreProfile(listA, genresA);
    const profileB = genreProfile(listB, genresB);
    // id -> title for both lists, so "from: movie-438631" can become "Dune"
    const titles = new Map([...listA, ...listB].map((item) => [item.id, item.title]));

    // The same title can come back from several favorites
    // Keep copy + count how many times it showed up (votes)
    const pool = new Map();
    for(const item of candidates){
        if(alreadyPicked.has(item.id)) continue;
        const entry = pool.get(item.id);
        if(entry){
            entry.votes += 1;
        } else {
            pool.set(item.id, { item, votes: 1 });
        }
    }

    const ranked = [...pool.values()].map(({ item, votes }) => ({
        ...item,
        votes,
        // use lower of 2 fits so pick has to work for both people
        score: Math.min(fitScore(item, profileA), fitScore(item, profileB)),
        reason: reasonFor(item, profileA, profileB, titles.get(item.from), solo),
    }));

    // best score first, if tied the one with recommended more often wins
    ranked.sort((a, b) => b.score - a.score || b.votes - a.votes);
    return ranked.slice(0, limit);
}


// ---- One per franchise ----

// Studios whose films are all one shared universe. TMDB splits the MCU into
// many collections (Iron Man, Avengers, Thor…), so collections alone can't
// catch it; these studio ids tie them together. Big general studios like
// Warner Bros. are left out on purpose: they make lots of unrelated films.
const UNIVERSE_STUDIOS = {
    420: "marvel", // Marvel Studios
    7505: "marvel", // Marvel Entertainment
    1: "lucasfilm", // Lucasfilm (Star Wars, plus Indiana Jones)
    429: "dc", // DC
    9993: "dc", // DC Entertainment
    128064: "dc", // DC Films
    184898: "dc", // DC Studios (the new DCU, e.g. Superman 2025)
};

// Which franchise a title belongs to, or null if it stands alone.
// details = { collection: { id, name } | null, companies: [{ id, name }] }
export function franchiseKey(details){
    if(!details) return null;
    for(const company of details.companies ?? []){
        if(UNIVERSE_STUDIOS[company.id]) return `universe:${UNIVERSE_STUDIOS[company.id]}`;
    }
    if(details.collection) return `collection:${details.collection.id}`;
    return null;
}

// Walk the ranked list best-first and keep only the top title from each franchise.
// detailsById = { "movie-1726": { collection, companies }, ... }
export function onePerFranchise(ranked, detailsById, limit = 12){
    const seen = new Set();
    const kept = [];

    for(const item of ranked){
        const key = franchiseKey(detailsById[item.id]);
        if(key){
            if(seen.has(key)) continue;
            seen.add(key);
        }
        kept.push(item);
        if(kept.length === limit) break;
    }
    return kept;
}


// ---- Discover ----

// The genres both people like most, best first: ranked by the smaller of the
// two counts, so a genre only one person likes never makes the cut.
// Chosen top genres count extra, so genres you both chose come first.
export function sharedTopGenres(listA, listB, n = 3, { genresA = {}, genresB = {} } = {}){
    const profileA = genreProfile(listA, genresA);
    const profileB = genreProfile(listB, genresB);

    return Object.keys(profileA)
    .map((genre) => ({ genre, both: Math.min(profileA[genre], profileB[genre] ?? 0) }))
    .filter(({ both }) => both > 0)
    .sort((a, b) => b.both - a.both)
    .slice(0, n)
    .map(({ genre }) => genre);
}

// Blend two ranked lists: after every `every - 1` items from `main`, take one
// from `extra`. When one list runs out the rest of the other follows.
// Titles in both lists only appear once, at their first spot.
export function interleave(main, extra, every = 3){
    const out = [];
    const seen = new Set();
    let m = 0;
    let e = 0;

    function take(item){
        if(seen.has(item.id)) return;
        seen.add(item.id);
        out.push(item);
    }

    while(m < main.length || e < extra.length){
        const extraTurn = (out.length + 1) % every === 0;
        if((extraTurn && e < extra.length) || m >= main.length) take(extra[e++]);
        else take(main[m++]);
    }
    return out;
}
