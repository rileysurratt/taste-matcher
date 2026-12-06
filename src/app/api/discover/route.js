import { normalize, genreIdsFor } from "@/lib/normalize";

// GET /api/discover?genres=action,adventure&type=movie -> the best-rated titles
// in any of those genres. Mixed into "Watch together" so picks aren't only
// what TMDB's "people also watched" lists suggest (which leans hard on franchises).

const PAGES = 2; // 20 results a page
// enough votes that the rating means something, without leaving out smaller films
const MIN_VOTES = { movie: 1000, tv: 300 };

export async function GET(request) {
    const params = request.nextUrl.searchParams;
    const type = params.get("type") === "tv" ? "tv" : "movie";
    const genres = (params.get("genres") ?? "").split(",").map((g) => g.trim()).filter(Boolean);

    if(genres.length === 0){
        return Response.json({ error: "genres must look like action,adventure" }, { status: 400 });
    }

    // "|" means any of these genres; titles only need to match one
    const ids = genreIdsFor(genres, type);
    if(ids.length === 0){
        return Response.json({ genres, type, results: [] });
    }

    const pages = await Promise.all(Array.from({ length: PAGES }, async (_, i) => {
        const url = `https://api.themoviedb.org/3/discover/${type}?with_genres=${ids.join("|")}`
            + `&sort_by=vote_average.desc&vote_count.gte=${MIN_VOTES[type]}`
            + `&include_adult=false&language=en-US&page=${i + 1}`;
        const res = await fetch(url, {
            headers: { Authorization: `Bearer ${process.env.TMDB_TOKEN}` },
            // top-rated lists barely move day to day
            next: { revalidate: 86400 },
        });
        if(!res.ok) throw new Error(`TMDB ${res.status}`);
        return (await res.json()).results;
    })).catch(() => null);

    if(!pages){
        return Response.json({ error: "TMDB request failed" }, { status: 502 });
    }

    const results = pages.flat().map((item) => ({
        // discover results don't say if they're a movie or show
        ...normalize({ media_type: type, ...item }),
        source: "discover",
    }));

    return Response.json({ genres, type, results });
}
