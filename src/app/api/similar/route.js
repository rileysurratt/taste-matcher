import { normalize } from "@/lib/normalize";

// GET /api/similar?id=movie-438631 -> titles TMDB recommends for that movie or show
export async function GET(request) {
    const id = request.nextUrl.searchParams.get("id")?.trim() ?? "";

    // Our ids look like "movie-438631" or "tv-1396"
    const match = id.match(/^(movie|tv)-(\d+)$/);
    if(!match){
        return Response.json({ error: "id must look like movie-123 or tv-123" }, { status: 400 });
    }
    const [, type, tmdbId] = match;

    const url = `https://api.themoviedb.org/3/${type}/${tmdbId}/recommendations?language=en-US&page=1`;
    const res = await fetch(url, {
        headers: { Authorization: `Bearer ${process.env.TMDB_TOKEN}` },
    });

    if(res.status === 404){
        return Response.json({ error: "No title with that id" }, { status: 404 });
    }
    if(!res.ok){
        return Response.json({ error: "TMDB request failed" }, { status: 502 });
    }

    const data = await res.json();

    const results = data.results
    // fill in media_type if TMDB leaves it out, so normalize() builds the right id
    .map((item) => ({ media_type: type, ...item }))
    .filter((item) => item.media_type === "movie" || item.media_type === "tv")
    // remember which favorite it came from, for "because of Dune" reasons later
    .map((item) => ({ ...normalize(item), from: id }));

    return Response.json({ id, results });
}
