import { test } from "node:test";
import assert from "node:assert/strict";
import { makeRoomCode, cleanRoomCode, isRoomCode, CODE_LENGTH } from "./roomCode.js";

test("makeRoomCode makes valid 6-character codes", () => {
  for (let i = 0; i < 50; i++) {
    const code = makeRoomCode();
    assert.equal(code.length, CODE_LENGTH);
    assert.ok(isRoomCode(code), code);
  }
});

test("makeRoomCode skips look-alike characters", () => {
  const many = Array.from({ length: 200 }, makeRoomCode).join("");
  assert.ok(!/[0o1li]/.test(many));
});

test("cleanRoomCode trims and lowercases what people type", () => {
  assert.equal(cleanRoomCode("  K3X9QA "), "k3x9qa");
});

test("cleanRoomCode pulls the code out of a pasted link", () => {
  assert.equal(cleanRoomCode("https://taste-matcher.vercel.app/room/k3x9qa"), "k3x9qa");
});

test("isRoomCode rejects the wrong length or symbols", () => {
  assert.ok(!isRoomCode("k3x9q"));
  assert.ok(!isRoomCode("k3x9qa1"));
  assert.ok(!isRoomCode("k3×9qa"));
});
