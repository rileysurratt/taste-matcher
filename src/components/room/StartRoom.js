"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createRoom } from "@/lib/rooms";
import { cleanRoomCode, isRoomCode, CODE_LENGTH } from "@/lib/roomCode";

// The two cards on 07 · Start or join: "Create a room" and "Join a room"

export default function StartRoom() {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [code, setCode] = useState("");
  const [joinError, setJoinError] = useState("");

  async function handleCreate() {
    setCreating(true);
    setCreateError("");
    try {
      const newCode = await createRoom();
      router.push(`/room/${newCode}`);
    } catch {
      setCreateError("Couldn't create a room. Check your connection and try again.");
      setCreating(false);
    }
  }

  function handleJoin(e) {
    e.preventDefault();
    const clean = cleanRoomCode(code);
    if (!isRoomCode(clean)) {
      setJoinError(`Room codes are ${CODE_LENGTH} letters and numbers, like k3x9qa.`);
      return;
    }
    router.push(`/room/${clean}`);
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <section className="flex min-h-[300px] flex-col rounded-[28px] bg-surface p-6 md:min-h-[354px] md:p-8">
        <p className="text-xs font-medium text-lavender">01 / START SOMETHING GOOD</p>
        <h2 className="mt-4 text-[32px] font-semibold leading-10 tracking-[-0.04em]">Create a room</h2>
        <p className="mt-4 text-muted">
          Your favorites. Their favorites.
          <br />
          One very good watchlist.
        </p>
        <div className="mt-auto pt-8">
          <button
            onClick={handleCreate}
            disabled={creating}
            className="h-12 rounded-3xl bg-purple px-14 text-sm font-medium hover:bg-purple/85 disabled:cursor-wait disabled:opacity-60"
          >
            {creating ? "Creating…" : <>Create room&nbsp;&nbsp;↗</>}
          </button>
          {createError && <p className="mt-3 text-sm text-red-300">{createError}</p>}
        </div>
      </section>

      <section className="flex min-h-[300px] flex-col rounded-[28px] bg-surface p-6 md:min-h-[354px] md:p-8">
        <p className="text-xs font-medium text-lavender">02 / GOT AN INVITE?</p>
        <h2 className="mt-4 text-[32px] font-semibold leading-10 tracking-[-0.04em]">Join a room</h2>
        <p className="mt-4 text-muted">
          A friend sent you a code?
          <br />
          Your seat is waiting.
        </p>
        <form onSubmit={handleJoin} className="mt-auto pt-8">
          <div className="flex gap-3">
            <input
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setJoinError("");
              }}
              placeholder="k3x9qa"
              aria-label="Room code"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="h-[62px] min-w-0 flex-1 rounded-2xl bg-elevated px-4 text-2xl tracking-[0.08em] placeholder:text-muted/60 focus:outline-none focus:ring-1 focus:ring-purple"
            />
            <button className="h-12 self-center rounded-3xl bg-elevated px-10 text-sm font-medium hover:bg-line">
              Join
            </button>
          </div>
          {joinError && <p className="mt-3 text-sm text-red-300">{joinError}</p>}
        </form>
      </section>
    </div>
  );
}
