"use client";

import { useCallback, useEffect, useState } from "react";
import { FavoritesContext } from "../FavoritesProvider";
import AddFavorites from "../AddFavorites";
import PicksPanel from "../PicksPanel";
import WatchTogether from "../WatchTogether";
import { loadRoom, joinRoom, addFavorite, removeFavorite, saveGenres, watchRoom } from "@/lib/rooms";
import { sharedTitles, compatibility } from "@/lib/match";
import { toggleGenreIn, toggleTopGenreIn } from "@/lib/genres";
import {
  ShareBar,
  NameModal,
  WaitingPanel,
  LiveMatch,
  MemberPanel,
  BothLove,
  RoomMessage,
  BackToStart,
} from "./RoomParts";

const NO_GENRES = { top: [], also: [] };
const MIN_FOR_WATCH = 3; // favorites you need before Watch together shows
const POLL_MS = 10000;   // safety net in case live updates are off

// Which name you joined this room with, remembered on this device
const nameKey = (code) => `taste-matcher:room:${code}`;

// The shared room page: 08 (name), 09 (waiting), 10 (both in), 11 (states)
export default function RoomView({ code }) {
  const [data, setData] = useState(null); // { room, members, favorites }
  const [loadFailed, setLoadFailed] = useState(false);
  const [me, setMe] = useState(null);     // my name in this room
  const [copied, setCopied] = useState(false);

  // reload everything; state only changes once the data comes back
  const refresh = useCallback(
    () =>
      loadRoom(code)
        .then((next) => {
          setData(next);
          setLoadFailed(false);
          // first load: remember who this device joined as
          setMe((current) => current ?? localStorage.getItem(nameKey(code)));
        })
        .catch(() => setLoadFailed(true)),
    [code],
  );

  // load now, then reload whenever anyone in the room changes something
  useEffect(() => {
    refresh();
    const stopWatching = watchRoom(code, refresh);
    const timer = setInterval(refresh, POLL_MS);
    return () => {
      stopWatching();
      clearInterval(timer);
    };
  }, [code, refresh]);

  if (loadFailed && !data) {
    return (
      <RoomMessage title="Couldn't load this room." action={<RetryButton onClick={refresh} />}>
        Check your connection and try again.
      </RoomMessage>
    );
  }

  if (!data) {
    return (
      <RoomMessage title="Finding your room…">
        <span className="mx-auto mt-4 block size-8 animate-spin rounded-full border-2 border-lavender border-t-transparent" />
      </RoomMessage>
    );
  }

  if (!data.room) {
    return (
      <RoomMessage title="This room doesn't exist." action={<BackToStart />}>
        Check the code, or start a new room.
      </RoomMessage>
    );
  }

  // ---- who's who ----
  const myMember = data.members.find((m) => m.name === me);
  const others = data.members.filter((m) => m.name !== me);
  const friend = others[0]; // rooms are for 2 for now (groups come in v3)
  const itemsOf = (name) => data.favorites.filter((f) => f.person_name === name).map((f) => f.item);
  const myItems = itemsOf(me);
  const myGenres = myMember?.genres ?? NO_GENRES;

  const url = typeof window === "undefined" ? `/room/${code}` : `${window.location.origin}/room/${code}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", url); // older browsers / no clipboard permission
    }
  }

  async function handleJoin(name) {
    await joinRoom(code, name);
    localStorage.setItem(nameKey(code), name);
    setMe(name);
    await refresh();
  }

  // ---- change the room, showing it right away and saving in the background ----
  function updateFavorites(change) {
    setData((current) => ({ ...current, favorites: change(current.favorites) }));
  }

  function setMyGenres(next) {
    setData((current) => ({
      ...current,
      members: current.members.map((m) => (m.name === me ? { ...m, genres: next } : m)),
    }));
    saveGenres(code, me, next).catch(refresh);
  }

  const isMine = (row, id) => row.person_name === me && row.item_id === id;
  const isFavorite = (id) => myItems.some((item) => item.id === id);

  function removeMine(id) {
    updateFavorites((rows) => rows.filter((row) => !isMine(row, id)));
    removeFavorite(code, me, id).catch(refresh);
  }

  function toggleMine(item) {
    if (isFavorite(item.id)) return removeMine(item.id);
    updateFavorites((rows) => [...rows, { room_id: code, person_name: me, item_id: item.id, item }]);
    addFavorite(code, me, item).catch(refresh);
  }

  // Same shape as FavoritesProvider, so search, posters and Your picks just work in a room
  const roomFavorites = {
    favorites: myItems,
    isFavorite,
    toggleFavorite: toggleMine,
    removeFavorite: removeMine,
    genres: myGenres,
    toggleGenre: (genre) => setMyGenres(toggleGenreIn(myGenres, genre)),
    toggleTopGenre: (genre) => setMyGenres(toggleTopGenreIn(myGenres, genre)),
  };

  const header = friend && myMember
    ? { title: "A very good", marked: "room-mate.", sticker: "TONIGHT HAS POTENTIAL",
        sub: "Two lists. One shared frequency. Your next watch updates as you pick." }
    : { title: "Saving", marked: "you a seat.", sticker: "PLUS ONE, PLEASE",
        sub: "Add your favorites while your friend finds the link." };

  return (
    <FavoritesContext.Provider value={roomFavorites}>
      <main className="mx-auto w-full max-w-[1440px] px-6 pb-16 pt-11 md:px-[120px]">
        <header className="relative mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs font-medium uppercase text-lavender">04 / Room {code}</p>
            <ShareBar url={url} copied={copied} onCopy={copyLink} />
          </div>
          <h1 className="mt-4 text-4xl font-black leading-tight tracking-[-0.04em] md:text-[56px] md:leading-[62px]">
            {header.title}{" "}
            <span className="relative inline-block">
              {header.marked}
              <span className="absolute -bottom-1 left-0 h-1 w-full -rotate-[0.5deg] rounded-sm bg-lavender" />
            </span>
          </h1>
          <p className="mt-3 text-muted">{header.sub}</p>
          <span className="absolute right-0 top-20 hidden h-12 -rotate-5 items-center rounded-3xl bg-lavender px-6 text-sm font-medium text-background xl:flex">
            {header.sticker}
          </span>
        </header>

        {!myMember ? (
          // 08 · What's your name? (the room shows dimmed behind it)
          <>
            <div aria-hidden className="pointer-events-none select-none opacity-40 blur-sm">
              <AddFavorites panel={<WaitingPanel onCopy={() => {}} />} />
            </div>
            <NameModal code={code} others={others} onJoin={handleJoin} />
          </>
        ) : friend ? (
          // 10 · Both people are in
          <BothIn
            me={me}
            myItems={myItems}
            myGenres={myGenres}
            friend={friend}
            friendItems={itemsOf(friend.name)}
          />
        ) : (
          // 09 · Waiting for your friend, plus solo "Picked for you" picks
          <div className="flex flex-col gap-12">
            <AddFavorites
              panel={
                <div className="flex w-full flex-col gap-4 lg:w-[384px] lg:shrink-0">
                  <PicksPanel title={`Your picks · ${me}`} findMatches={false} sticky={false} />
                  <WaitingPanel onCopy={copyLink} copied={copied} />
                </div>
              }
            />
            <PickedForYou items={myItems} genres={myGenres} />
          </div>
        )}
      </main>
    </FavoritesContext.Provider>
  );
}

function BothIn({ me, myItems, myGenres, friend, friendItems }) {
  const friendGenres = friend.genres ?? NO_GENRES;
  const shared = sharedTitles(myItems, friendItems);
  const score = compatibility(myItems, friendItems, myGenres, friendGenres);
  const mineSet = new Set([...myGenres.top, ...myGenres.also]);
  const inSync = [...friendGenres.top, ...friendGenres.also].filter((g) => mineSet.has(g)).length;

  let watchMessage = null;
  if (myItems.length < MIN_FOR_WATCH) {
    const left = MIN_FOR_WATCH - myItems.length;
    watchMessage = `Add ${left} more favorite${left === 1 ? "" : "s"} to see what to watch together.`;
  } else if (friendItems.length === 0) {
    watchMessage = `Waiting for ${friend.name} to add some favorites.`;
  }

  return (
    <div className="flex flex-col gap-8">
      <LiveMatch me={me} friend={friend.name} score={score} sharedCount={shared.length} genresInSync={inSync} />

      <div className="grid gap-6 lg:grid-cols-2">
        <MemberPanel name={me} items={myItems} editable />
        <MemberPanel name={friend.name} items={friendItems} genres={friendGenres} />
      </div>

      <BothLove items={shared} me={me} friend={friend.name} />

      {watchMessage ? (
        <section className="rounded-[28px] bg-surface p-8">
          <h2 className="text-2xl font-semibold tracking-[-0.04em]">Watch together</h2>
          <p className="mt-2 text-muted">{watchMessage}</p>
        </section>
      ) : (
        <WatchTogether listA={myItems} listB={friendItems} genresA={myGenres} genresB={friendGenres} />
      )}

      <section>
        <h2 className="mb-6 text-2xl font-semibold tracking-[-0.04em]">Add more favorites</h2>
        <AddFavorites panel={null} />
      </section>
    </div>
  );
}

// Solo mode: recommendations from just your own list while you wait.
// Switches to "Watch together" (BothIn) as soon as a friend joins.
function PickedForYou({ items, genres }) {
  if (items.length < MIN_FOR_WATCH) {
    const left = MIN_FOR_WATCH - items.length;
    return (
      <section className="rounded-[28px] bg-surface p-8">
        <h2 className="text-2xl font-semibold tracking-[-0.04em]">Picked for you</h2>
        <p className="mt-2 text-muted">
          Add {left} more favorite{left === 1 ? "" : "s"} and we&apos;ll find something for you while you wait.
        </p>
      </section>
    );
  }
  return <WatchTogether listA={items} genresA={genres} solo />;
}

function RetryButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="mt-8 h-12 rounded-3xl bg-purple px-8 text-sm font-medium hover:bg-purple/85"
    >
      Try again
    </button>
  );
}
