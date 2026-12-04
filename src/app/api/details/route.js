// GET /api/details?ids=movie-1726,tv-84958 -> franchise info for each title:
// the TMDB collection it belongs to (movies only) and the studios that made it.
// Used to keep "Watch together" from filling up with one franchise.

const MAX_IDS = 50;

export async function GET(request) {
    const ids = (request.nextUrl.searchParams.get("ids") ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter((id) => /^(movie|tv)-\d+$/.test(id));

    if(ids.length === 0){
        return Response.json({ error: "ids must look like movie-123,tv-456" }, { status: 400 });
    }
    if(ids.length > MAX_IDS){
        return Response.json({ error: `At most ${MAX_IDS} ids at a time` }, { status: 400 });
    }

    const entries = await Promise.all(ids.map(async (id) => {
        const [type, tmdbId] = id.split("-");
        const res = await fetch(`https://api.themoviedb.org/3/${type}/${tmdbId}?language=en-US`, {
            headers: { Authorization: `Bearer ${process.env.TMDB_TOKEN}` },
            // collections and studios almost never change, so keep them for a day
            next: { revalidate: 86400 },
        });
        // a title we can't look up just gets no franchise info
        if(!res.ok) return [id, { collection: null, companies: [] }];

        const data = await res.json();
        const collection = data.belongs_to_collection
            ? { id: data.belongs_to_collection.id, name: data.belongs_to_collection.name }
            : null;
        const companies = (data.production_companies ?? []).map((c) => ({ id: c.id, name: c.name }));
        return [id, { collection, companies }];
    }));

    return Response.json({ results: Object.fromEntries(entries) });
}
