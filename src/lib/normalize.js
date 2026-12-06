// Turns one raw TMDB result (movie or TV) into the shape the rest of the app uses:
// { id, type, title, year, genres, poster }

const POSTER_BASE = "https://image.tmdb.org/t/p/w342";

// TMDB genre ids → our genre names. Movies and TV share some ids.
// TV has combined genres (like "Sci-Fi & Fantasy"), so those map to two names.
const GENRES = {
  // Movie + TV
  16: ["animation"],
  35: ["comedy"],
  80: ["crime"],
  99: ["documentary"],
  18: ["drama"],
  10751: ["family"],
  9648: ["mystery"],
  37: ["western"],

  // Movie only
  28: ["action"],
  12: ["adventure"],
  14: ["fantasy"],
  36: ["history"],
  27: ["horror"],
  10402: ["music"],
  10749: ["romance"],
  878: ["scifi"],
  53: ["thriller"],
  10752: ["war"],
  10770: ["tv-movie"],

  // TV only
  10759: ["action", "adventure"], // Action & Adventure
  10765: ["scifi", "fantasy"], // Sci-Fi & Fantasy
  10768: ["war", "politics"], // War & Politics
  10762: ["kids"],
  10763: ["news"],
  10764: ["reality"],
  10766: ["soap"],
  10767: ["talk"],
};

// Which TMDB genre ids exist for each type (movies and TV use different ids for some genres)
const SHARED_IDS = [16, 35, 80, 99, 18, 10751, 9648, 37];
const TYPE_IDS = {
  movie: [...SHARED_IDS, 28, 12, 14, 36, 27, 10402, 10749, 878, 53, 10752, 10770],
  tv: [...SHARED_IDS, 10759, 10765, 10768, 10762, 10763, 10764, 10766, 10767],
};

// The reverse of mapGenres: our genre names -> TMDB ids for a movie or tv search.
// e.g. (["scifi"], "tv") -> [10765] (Sci-Fi & Fantasy)
export function genreIdsFor(names = [], type = "movie") {
  return (TYPE_IDS[type] ?? []).filter((id) => GENRES[id].some((name) => names.includes(name)));
}

export function mapGenres(genreIds = []) {
  // Set removes duplicates, e.g. Action (28) + Action & Adventure (10759).
  return [...new Set(genreIds.flatMap((id) => GENRES[id] ?? []))];
}

export function normalize(item) {
  const type = item.media_type === "tv" ? "tv" : "movie";
  const title = type === "tv" ? item.name : item.title;
  const date = type === "tv" ? item.first_air_date : item.release_date;

  return {
    id: `${type}-${item.id}`,
    type,
    title,
    year: date ? Number(date.slice(0, 4)) : null,
    genres: mapGenres(item.genre_ids),
    poster: item.poster_path ? `${POSTER_BASE}${item.poster_path}` : null,
  };
}
