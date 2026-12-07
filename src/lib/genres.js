// Genres people can pick, and how to show genre names in the UI
// Each person's picks look like { top: ["scifi"], also: ["horror", "comedy"] }

export const MAX_TOP_GENRES = 3; // at most 3 starred top genres
export const MIN_GENRES = 3;     // must pick at least 3 genres in total

// how many genres someone picked: { top: [...], also: [...] } -> 5
export function genreCount({ top = [], also = [] } = {}) {
  return top.length + also.length;
}

// Pick a genre (as "also like"), or unpick it completely if it's already picked.
// Returns new genres; never changes the old object.
export function toggleGenreIn({ top = [], also = [] } = {}, genre) {
  if (top.includes(genre) || also.includes(genre)) {
    return { top: top.filter((g) => g !== genre), also: also.filter((g) => g !== genre) };
  }
  return { top, also: [...also, genre] };
}

// Star or unstar a genre; once 3 are starred, nothing changes until one is unstarred
export function toggleTopGenreIn({ top = [], also = [] } = {}, genre) {
  if (top.includes(genre)) {
    return { top: top.filter((g) => g !== genre), also: [...also, genre] };
  }
  if (top.length >= MAX_TOP_GENRES) return { top, also };
  return { top: [...top, genre], also: also.filter((g) => g !== genre) };
}

// Double-click: make a genre a starred favorite in one go.
// If 3 are already starred it's just picked, never a 4th star.
export function starGenreIn({ top = [], also = [] } = {}, genre) {
  if (top.includes(genre)) return { top, also };
  const rest = also.filter((g) => g !== genre);
  if (top.length >= MAX_TOP_GENRES) return { top, also: [...rest, genre] };
  return { top: [...top, genre], also: rest };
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
