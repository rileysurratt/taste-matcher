import { test } from "node:test";
import assert from "node:assert/strict";
import { genreCount, MIN_GENRES, toggleGenreIn, toggleTopGenreIn } from "./genres.js";

test("toggleGenreIn picks a genre as also-like, and unpicks it from either tier", () => {
  const picked = toggleGenreIn({ top: [], also: [] }, "horror");
  assert.deepEqual(picked, { top: [], also: ["horror"] });
  assert.deepEqual(toggleGenreIn(picked, "horror"), { top: [], also: [] });
  assert.deepEqual(toggleGenreIn({ top: ["scifi"], also: [] }, "scifi"), { top: [], also: [] });
});

test("toggleTopGenreIn stars and unstars, and stops at 3 stars", () => {
  const starred = toggleTopGenreIn({ top: [], also: ["drama"] }, "drama");
  assert.deepEqual(starred, { top: ["drama"], also: [] });
  assert.deepEqual(toggleTopGenreIn(starred, "drama"), { top: [], also: ["drama"] });

  const full = { top: ["scifi", "drama", "crime"], also: ["horror"] };
  assert.deepEqual(toggleTopGenreIn(full, "horror"), full);
});

test("toggles work on missing genres (a brand new person)", () => {
  assert.deepEqual(toggleGenreIn(undefined, "comedy"), { top: [], also: ["comedy"] });
});

test("genreCount adds top and also-like genres", () => {
  assert.equal(genreCount({ top: ["scifi"], also: ["horror", "comedy"] }), 3);
});

test("genreCount is 0 when nothing is picked", () => {
  assert.equal(genreCount(), 0);
  assert.equal(genreCount({}), 0);
});

test("the minimum is 3 genres", () => {
  assert.equal(MIN_GENRES, 3);
});
