"use client";

import { useCallback, useEffect, useState } from "react";
import { FavoritesContext } from "../FavoritesProvider";
import AddFavorites from "../AddFavorites";
import PicksPanel from "../PicksPanel";
import WatchTogether from "../WatchTogether";
import { loadRoom, joinRoom, addFavorite, removeFavorite, saveGenres, watchRoom } from "@/lib/rooms";
import { sharedTitles, compatibility } from "@/lib/match";
import { toggleGenreIn, toggleTopGenreIn, starGenreIn } from "@/lib/genres";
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
import { Spinner, EmptyState } from "../States";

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
        <Spinner label="Pulling up both lists…" className="mt-2 justify-center" />
      </RoomMessage>
    );
  }

  if (!data.room) {
    return (
      <RoomMessage eyebrow="404 / PLOT NOT FOUND" title="This room went off-script." action={<BackToStart />}>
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
    starGenre: (genre) => setMyGenres(starGenreIn(myGenres, genre)),
  };

  const header = friend && myMember
    ? { title: "A very good", marked: "room-mate.", sticker: "TONIGHT HAS POTENTIAL",
        sub: "Two lists. One shared frequency. Your next watch updates as you pick." }
    : { title: "Saving", marked: "you a seat.", sticker: "PLUS ONE, PLEASE",
        sub: "Add your favorites while your friend finds the link." };

  return (
    <FavoritesContext.Provider value={roomFavorites}>
      <main className="mx-auto w-full max-w-[1440px] px-5 pb-16 pt-6 md:px-[120px] md:pt-11">
        <header className="relative mb-6 md:mb-8">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-medium uppercase text-lavender">
              04 / Room<span className="hidden md:inline"> {code}</span>
            </p>
            <ShareBar url={url} code={code} copied={copied} onCopy={copyLink} />
          </div>
          <h1 className="mt-4 text-[32px] font-black leading-[38px] tracking-[-0.04em] md:text-[56px] md:leading-[62px]">
            {header.title}{" "}
            <span className="relative inline-block">
              {header.marked}
              <span className="absolute -bottom-1 left-0 h-1 w-full -rotate-[0.5deg] rounded-sm bg-lavender" />
            </span>
          </h1>
          <p className="mt-3 hidden text-muted sm:block">{header.sub}</p>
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

  // phones show one section at a time (Figma frame 12); bigger screens show everything
  const [tab, setTab] = useState("together");
  const showOn = (name) => (tab === name ? "" : "hidden md:block");

  let watchMessage = null;
  if (myItems.length < MIN_FOR_WATCH) {
    const left = MIN_FOR_WATCH - myItems.length;
    watchMessage = `Add ${left} more favorite${left === 1 ? "" : "s"} to see what to watch together.`;
  } else if (friendItems.length === 0) {
    watchMessage = `Waiting for ${friend.name} to add some favorites.`;
  }

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <LiveMatch me={me} friend={friend.name} score={score} sharedCount={shared.length} genresInSync={inSync} />

      {/* You / Sam / Together tabs (phones only) */}
      <div role="tablist" className="grid grid-cols-3 gap-2 md:hidden">
        {[
          { id: "you", label: "You" },
          { id: "friend", label: friend.name },
          { id: "together", label: "Together" },
        ].map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`h-10 truncate rounded-[20px] px-3 text-sm font-medium transition ${
              tab === t.id ? "bg-purple" : "border border-line"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className={showOn("you")}>
          <MemberPanel name={me} items={myItems} editable />
        </div>
        <div className={showOn("friend")}>
          <MemberPanel name={friend.name} items={friendItems} genres={friendGenres} />
        </div>
      </div>

      <div className={`flex flex-col gap-8 ${showOn("together")}`}>
        <BothLove items={shared} me={me} friend={friend.name} />

        {watchMessage ? (
          <EmptyState sticker title="Watch together">
            {watchMessage}
          </EmptyState>
        ) : (
          <WatchTogether listA={myItems} listB={friendItems} genresA={myGenres} genresB={friendGenres} />
        )}
      </div>

      <section className={showOn("you")}>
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
      <EmptyState sticker title="Picked for you">
        Add {left} more favorite{left === 1 ? "" : "s"} and we&apos;ll find something for you while you wait.
      </EmptyState>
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
