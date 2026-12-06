import { test } from "node:test";
import assert from "node:assert/strict";
import { fitScore, reasonFor, rankRecommendations, franchiseKey, onePerFranchise, sharedTopGenres, interleave } from "./recommend.js";

// Fake people and fake candidates
const you = [
  { id: "movie-1", genres: ["scifi", "drama"] },
  { id: "movie-2", genres: ["scifi", "adventure"] },
];
const friend = [
  { id: "movie-3", genres: ["scifi", "mystery"] },
  { id: "tv-4", genres: ["drama", "crime"] },
];

const spaceMovie = { id: "movie-10", genres: ["scifi", "drama"] }; // fits both
const romcom = { id: "movie-11", genres: ["romance", "comedy"] }; // fits nobody
const heist = { id: "movie-12", genres: ["crime"] }; // only fits friend

test("fitScore is 1 for a perfect genre match and 0 for none", () => {
  assert.equal(fitScore({ genres: ["scifi"] }, { scifi: 3 }), 1);
  assert.equal(fitScore({ genres: ["romance"] }, { scifi: 3 }), 0);
});

test("titles already on either list are left out", () => {
  const ranked = rankRecommendations([you[0], friend[1], spaceMovie], you, friend);
  assert.deepEqual(ranked.map((item) => item.id), ["movie-10"]);
});

test("a title recommended twice shows up once with 2 votes", () => {
  const ranked = rankRecommendations([spaceMovie, spaceMovie], you, friend);
  assert.equal(ranked.length, 1);
  assert.equal(ranked[0].votes, 2);
});

test("a title that fits both people ranks above one that fits only one", () => {
  const ranked = rankRecommendations([heist, romcom, spaceMovie], you, friend);
  assert.equal(ranked[0].id, "movie-10");
});

test("ties are broken by votes", () => {
  const otherSpace = { id: "movie-13", genres: ["scifi", "drama"] };
  const ranked = rankRecommendations([spaceMovie, otherSpace, otherSpace], you, friend);
  assert.equal(ranked[0].id, "movie-13");
});

test("limit caps how many come back", () => {
  const many = Array.from({ length: 20 }, (_, i) => ({ id: `movie-${100 + i}`, genres: ["scifi"] }));
  assert.equal(rankRecommendations(many, you, friend, 5).length, 5);
});

test("reason names the genre you both like most", () => {
  const profileA = { scifi: 2, drama: 1 };
  const profileB = { scifi: 1, drama: 1, crime: 1 };
  assert.equal(reasonFor(spaceMovie, profileA, profileB), "You both love sci-fi");
  assert.equal(reasonFor(romcom, profileA, profileB), "Something new for both of you");
});

test("reason names the favorite it came from when there is one", () => {
  const profileA = { scifi: 2 };
  const profileB = { scifi: 1 };
  assert.equal(reasonFor(spaceMovie, profileA, profileB, "Dune"), "You both love sci-fi · because of Dune");
});

test("ranked items turn their 'from' id into a title in the reason", () => {
  const fromDune = { ...spaceMovie, from: "movie-1" };
  const youWithTitles = [{ ...you[0], title: "Dune" }, you[1]];
  const ranked = rankRecommendations([fromDune], youWithTitles, friend);
  assert.match(ranked[0].reason, /because of Dune$/);
});

// ---- One per franchise ----

const ironMan = { collection: { id: 131292, name: "Iron Man Collection" }, companies: [{ id: 420, name: "Marvel Studios" }] };
const avengers = { collection: { id: 86311, name: "The Avengers Collection" }, companies: [{ id: 420, name: "Marvel Studios" }] };
const toyStory = { collection: { id: 10194, name: "Toy Story Collection" }, companies: [{ id: 3, name: "Pixar" }] };
const toyStory2 = { collection: { id: 10194, name: "Toy Story Collection" }, companies: [{ id: 3, name: "Pixar" }] };
const standalone = { collection: null, companies: [{ id: 174, name: "Warner Bros. Pictures" }] };

test("franchiseKey groups every Marvel Studios film together, even across collections", () => {
  assert.equal(franchiseKey(ironMan), franchiseKey(avengers));
});

test("franchiseKey falls back to the collection, and is null for standalone films", () => {
  assert.equal(franchiseKey(toyStory), "collection:10194");
  assert.equal(franchiseKey(standalone), null);
  assert.equal(franchiseKey(undefined), null);
});

test("onePerFranchise keeps only the best-ranked title from each franchise", () => {
  const ranked = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }, { id: "e" }];
  const details = { a: ironMan, b: avengers, c: toyStory, d: toyStory2, e: standalone };
  assert.deepEqual(onePerFranchise(ranked, details).map((item) => item.id), ["a", "c", "e"]);
});

test("onePerFranchise keeps titles with no details, and respects the limit", () => {
  const ranked = [{ id: "a" }, { id: "x" }, { id: "y" }, { id: "z" }];
  assert.deepEqual(onePerFranchise(ranked, { a: ironMan }, 3).map((item) => item.id), ["a", "x", "y"]);
});

// ---- Discover ----

test("reason says 'highly rated' for Discover titles", () => {
  const found = { id: "movie-20", genres: ["scifi"], source: "discover" };
  assert.equal(reasonFor(found, { scifi: 1 }, { scifi: 1 }), "You both love sci-fi · highly rated");
});

test("sharedTopGenres ranks genres you both like, and skips ones only one of you likes", () => {
  // you: scifi 2, drama 1, adventure 1 / friend: scifi 1, mystery 1, drama 1, crime 1
  assert.deepEqual(sharedTopGenres(you, friend), ["scifi", "drama"]);
});

test("sharedTopGenres respects n", () => {
  assert.deepEqual(sharedTopGenres(you, friend, 1), ["scifi"]);
});

test("interleave gives every third spot to the extra list", () => {
  const main = ["a", "b", "c", "d"].map((id) => ({ id }));
  const extra = ["x", "y"].map((id) => ({ id }));
  assert.deepEqual(interleave(main, extra).map((item) => item.id), ["a", "b", "x", "c", "d", "y"]);
});

test("interleave keeps going when one list runs out, and skips repeats", () => {
  const main = [{ id: "a" }];
  const extra = [{ id: "a" }, { id: "x" }, { id: "y" }];
  assert.deepEqual(interleave(main, extra).map((item) => item.id), ["a", "x", "y"]);
});

// ---- Chosen top genres ----

test("sharedTopGenres puts genres you both chose first", () => {
  // without picks drama is 2nd; both picking crime moves it to the top
  const picks = { genresA: { top: ["crime"] }, genresB: { top: ["crime"] } };
  assert.deepEqual(sharedTopGenres(you, friend, 3, picks)[0], "crime");
});

test("a genre only one person chose doesn't count as shared", () => {
  assert.ok(!sharedTopGenres(you, friend, 3, { genresA: { top: ["horror"] } }).includes("horror"));
});

test("chosen genres change which title ranks first", () => {
  const ranked = rankRecommendations([heist, spaceMovie], you, friend, 12, {
    genresA: { top: ["crime"] },
    genresB: { top: ["crime"] },
  });
  assert.equal(ranked[0].id, "movie-12");
});

// ---- Solo mode ----

test("solo reasons talk to one person", () => {
  const profile = { scifi: 3 };
  assert.equal(reasonFor(spaceMovie, profile, profile, "Dune", true), "You love sci-fi · because of Dune");
  assert.equal(reasonFor(romcom, profile, profile, undefined, true), "Something new for you");
});

test("solo ranking fits your own taste and skips titles you already listed", () => {
  const mine = [{ id: "movie-1", title: "Arrival", genres: ["scifi", "drama"] }];
  const genres = { top: ["scifi"] };
  const ranked = rankRecommendations([romcom, spaceMovie, { ...mine[0] }], mine, mine, 12, {
    genresA: genres,
    genresB: genres,
    solo: true,
  });
  assert.deepEqual(ranked.map((item) => item.id), ["movie-10", "movie-11"]);
  assert.match(ranked[0].reason, /^You love sci-fi/);
});
