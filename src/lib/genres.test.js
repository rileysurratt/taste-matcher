import { test } from "node:test";
import assert from "node:assert/strict";
import { genreCount, MIN_GENRES } from "./genres.js";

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
