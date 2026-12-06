// Genres people can pick as their top 3, and how to show genre names in the UI

export const MAX_TOP_GENRES = 3;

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
