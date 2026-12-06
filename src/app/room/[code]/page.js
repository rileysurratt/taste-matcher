import RoomView from "@/components/room/RoomView";
import { cleanRoomCode } from "@/lib/roomCode";

// /room/k3x9qa: one shared room. Everything live happens in RoomView (a client component).

export async function generateMetadata({ params }) {
  const { code } = await params;
  return { title: `Room ${cleanRoomCode(code)} · Taste Matcher` };
}

export default async function RoomPage({ params }) {
  const { code } = await params; // Next 16: params is a Promise
  return <RoomView code={cleanRoomCode(code)} />;
}
