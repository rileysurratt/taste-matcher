// Room codes: 6 characters like "k3x9qa".
// No 0/o, 1/l/i, so a code read out loud or typed on a phone is hard to get wrong.

export const CODE_LENGTH = 6;
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

// A new random code (crypto works in the browser and in Node)
export function makeRoomCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(CODE_LENGTH));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

// What someone typed -> a clean code: " K3X9QA " -> "k3x9qa"
// Also accepts a pasted link: ".../room/k3x9qa" -> "k3x9qa"
export function cleanRoomCode(input = "") {
  const text = input.trim().toLowerCase();
  const fromLink = text.match(/\/room\/([a-z0-9]+)/);
  return fromLink ? fromLink[1] : text;
}

export function isRoomCode(code) {
  return new RegExp(`^[a-z0-9]{${CODE_LENGTH}}$`).test(code);
}
