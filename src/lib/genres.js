// Genres people can pick, and how to show genre names in the UI
// Each person's picks look like { top: ["scifi"], also: ["horror", "comedy"] }

export const MAX_TOP_GENRES = 3; // at most 3 starred top genres
export const MIN_GENRES = 3;     // must pick at least 3 genres in total

// how many genres someone picked: { top: [...], also: [...] } -> 5
export function genreCount({ top = [], also = [] } = {}) {
  return top.length + also.length;
}

export const GENRE_OPTIONS = [
  "action", "adventure", "animation", "comedy", "crime", "documentary",
  "drama", "family", "fantasy", "history", "horror", "music",
  "mystery", "romance", "scifi", "thriller", "war", "western",
];

const LABELS = { scifi: "sci-fi", "tv-movie": "TV movies" };

// "scifi" -> "sci-fi", everything else as-is
export function genreLabel(genre) {
  return LABELS[genre] ?? genre;
}
