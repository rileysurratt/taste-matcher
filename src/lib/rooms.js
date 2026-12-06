import { supabase } from "./supabase";
import { makeRoomCode } from "./roomCode";

// Everything the app reads and writes for rooms.
// Tables: rooms (code), members (name + genres), favorites (one row per title per person)

// Make a room with a fresh code. Retries if the code is already taken.
export async function createRoom() {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = makeRoomCode();
    const { error } = await supabase.from("rooms").insert({ id: code });
    if (!error) return code;
    if (error.code !== "23505") throw error; // 23505 = that code already exists
  }
  throw new Error("Couldn't make a room code. Try again.");
}

// The room, everyone in it, and all their favorites. room is null if the code doesn't exist.
export async function loadRoom(code) {
  const [room, members, favorites] = await Promise.all([
    supabase.from("rooms").select("*").eq("id", code).maybeSingle(),
    supabase.from("members").select("*").eq("room_id", code).order("created_at"),
    supabase.from("favorites").select("*").eq("room_id", code).order("created_at"),
  ]);
  const error = room.error ?? members.error ?? favorites.error;
  if (error) throw error;

  return { room: room.data, members: members.data, favorites: favorites.data };
}

// Join with a name. Using a name that's already in the room just continues as that person
// (so you can pick up on your phone where you left off on your laptop).
export async function joinRoom(code, name) {
  const { error } = await supabase.from("members").insert({ room_id: code, name });
  if (error && error.code !== "23505") throw error;
}

export async function addFavorite(code, name, item) {
  const { error } = await supabase
    .from("favorites")
    .insert({ room_id: code, person_name: name, item_id: item.id, item });
  if (error && error.code !== "23505") throw error; // already added = fine
}

export async function removeFavorite(code, name, itemId) {
  const { error } = await supabase
    .from("favorites")
    .delete()
    .eq("room_id", code)
    .eq("person_name", name)
    .eq("item_id", itemId);
  if (error) throw error;
}

export async function saveGenres(code, name, genres) {
  const { error } = await supabase
    .from("members")
    .update({ genres })
    .eq("room_id", code)
    .eq("name", name);
  if (error) throw error;
}

// Call onChange whenever anyone in the room adds, removes or changes something.
// Returns a function that stops listening.
export function watchRoom(code, onChange) {
  const channel = supabase
    .channel(`room-${code}`)
    .on("postgres_changes", { event: "*", schema: "public", table: "members", filter: `room_id=eq.${code}` }, onChange)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "favorites", filter: `room_id=eq.${code}` }, onChange)
    // Supabase can't filter deletes by room, so listen to all of them and reload
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "favorites" }, onChange)
    .subscribe();

  return () => supabase.removeChannel(channel);
}
