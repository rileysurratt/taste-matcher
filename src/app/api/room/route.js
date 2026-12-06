import { supabase } from "@/lib/supabase";

// GET /api/room?code=test01 → { room, favorites }
export async function GET(request) {
    const code = new URL(request.url).searchParams.get("code")?.trim();

    if (!code) {
        return Response.json({ error: "Missing room code" }, { status: 400 });
    }

    // the room itself (null if no room has that code)
    const { data: room, error: roomError } = await supabase
        .from("rooms")
        .select("*")
        .eq("id", code)
        .maybeSingle();

    if (roomError) {
        return Response.json({ error: roomError.message }, { status: 500 });
    }

    if (!room) {
        return Response.json({ error: "Room not found" }, { status: 404 });
    }

    // everyone's favorites in that room, oldest first
    const { data: favorites, error: favError } = await supabase
        .from("favorites")
        .select("*")
        .eq("room_id", code)
        .order("created_at");

    if (favError) {
        return Response.json({ error: favError.message }, { status: 500 });
    }

    return Response.json({ room, favorites });
}