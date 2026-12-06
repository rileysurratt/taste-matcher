"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useFavorites } from "../FavoritesProvider";
import GenreChips from "../GenreChips";
import { genreLabel } from "@/lib/genres";

// Smaller pieces of the room page, designed in Figma (frames 08–11)

// A round avatar with someone's first letter (no photos without accounts)
export function Avatar({ name, size = 40 }) {
  return (
    <span
      style={{ width: size, height: size, fontSize: size * 0.42 }}
      className="flex shrink-0 items-center justify-center rounded-full bg-deep font-semibold uppercase text-lavender ring-2 ring-surface"
    >
      {name?.[0] ?? "?"}
    </span>
  );
}

// Room / Share bar: the link, a Copy link button and a "Copied!" note
export function ShareBar({ url, copied, onCopy }) {
  return (
    <div className="flex items-center gap-3">
      <span className="hidden h-12 max-w-[320px] items-center truncate rounded-3xl bg-elevated px-5 text-sm text-muted md:flex">
        {url.replace(/^https?:\/\//, "")}
      </span>
      <button onClick={onCopy} className="h-12 rounded-3xl bg-elevated px-6 text-sm font-medium hover:bg-line">
        Copy link
      </button>
      <span aria-live="polite" className={`text-xs font-medium text-lime transition ${copied ? "opacity-100" : "opacity-0"}`}>
        Copied!
      </span>
    </div>
  );
}

// Room / Name modal: shown before you can add anything
export function NameModal({ code, others, onJoin }) {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return setError("Add a name so your friend knows it's you.");
    if (clean.length > 24) return setError("Keep it under 24 characters.");
    setSaving(true);
    try {
      await onJoin(clean);
    } catch {
      setError("Couldn't join. Check your connection and try again.");
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 px-6 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[520px] rounded-[28px] border border-line bg-surface p-8 shadow-2xl"
      >
        <p className="text-xs font-medium uppercase text-lavender">Room {code}</p>
        <h2 className="mt-4 text-[32px] font-semibold leading-10 tracking-[-0.04em]">What should we call you?</h2>
        <p className="mt-3 text-muted">First names. Strong opinions.</p>
        <input
          autoFocus
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError("");
          }}
          placeholder="Your name"
          aria-label="Your name"
          maxLength={24}
          className="mt-6 h-14 w-full rounded-2xl bg-elevated px-4 placeholder:text-muted/70 focus:outline-none focus:ring-1 focus:ring-purple"
        />
        {error && <p className="mt-2 text-sm text-red-300">{error}</p>}
        <button
          disabled={saving}
          className="mt-4 h-12 w-full rounded-3xl bg-purple text-sm font-medium hover:bg-purple/85 disabled:cursor-wait disabled:opacity-60"
        >
          {saving ? "Joining…" : <>Join the room&nbsp;&nbsp;↗</>}
        </button>
        {others.length > 0 && (
          <div className="mt-5 flex items-center gap-3 text-sm text-muted">
            <Avatar name={others[0].name} size={28} />
            {others.map((m) => m.name).join(", ")} {others.length === 1 ? "is" : "are"} already here.
            <span className="sr-only">Type the same name to continue as that person.</span>
          </div>
        )}
      </form>
    </div>
  );
}

// Room / Waiting panel: the dashed seat for your friend.
// Uses the same copy action as the share bar; copied = show "Copied!" on the button
export function WaitingPanel({ onCopy, copied = false }) {
  return (
    <section className="rounded-[28px] border border-dashed border-line p-6">
      <div className="flex items-center gap-4">
        <span className="flex size-12 animate-pulse items-center justify-center rounded-full border border-muted text-xl text-muted">
          +
        </span>
        <p className="text-muted">Waiting for your +1…</p>
      </div>
      <p className="mt-5 text-sm text-muted">
        Good taste is better shared.
        <br />
        Send your link to a friend.
      </p>
      <button
        onClick={onCopy}
        aria-live="polite"
        className={`mt-5 h-12 min-w-[140px] rounded-3xl px-10 text-sm font-medium transition ${
          copied ? "bg-lime text-background" : "bg-elevated hover:bg-line"
        }`}
      >
        {copied ? "Copied!" : "Copy link"}
      </button>
    </section>
  );
}

// Room / Live match: both avatars, the score, and what you share
export function LiveMatch({ me, friend, score, sharedCount, genresInSync }) {
  return (
    <section className="flex flex-wrap items-center gap-6 rounded-[28px] bg-surface px-6 py-5">
      <div className="flex -space-x-2">
        <Avatar name={me} size={48} />
        <Avatar name={friend} size={48} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium uppercase text-lavender">
          You + {friend}
        </p>
        <p className="mt-1 text-muted">
          {sharedCount} shared favorite{sharedCount === 1 ? "" : "s"} · {genresInSync} genre
          {genresInSync === 1 ? "" : "s"} in sync
        </p>
      </div>
      <p className="text-6xl font-semibold tracking-[-0.04em] text-lime md:text-7xl">{score}%</p>
      <span className="flex h-9 items-center gap-2 rounded-2xl bg-elevated px-3 text-xs font-medium text-muted">
        <span className="size-2 animate-pulse rounded-full bg-lime" /> Updates live
      </span>
    </section>
  );
}

// Room / Picks panel · Compact: someone's list. Yours can remove titles and edit genres;
// your friend's is read-only.
export function MemberPanel({ name, items, genres, editable = false }) {
  const { removeFavorite } = useFavorites();

  return (
    <section className="rounded-[28px] bg-surface p-6">
      <div className="flex items-center gap-3">
        <Avatar name={name} size={32} />
        <h2 className="min-w-0 flex-1 truncate">
          {editable ? "Your picks" : `${name}'s picks`} · <span className="text-muted">{editable ? "You" : name}</span>
        </h2>
        <span className="flex h-8 items-center rounded-2xl bg-purple px-3 text-sm font-medium">
          {String(items.length).padStart(2, "0")}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="mt-5 text-sm text-muted">{editable ? "Nothing yet. Add some below." : "Nothing yet."}</p>
      ) : (
        <ul className="mt-5 grid max-h-[208px] gap-x-6 gap-y-3 overflow-y-auto sm:grid-cols-2">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3">
              <div className="relative h-9 w-6 shrink-0 overflow-hidden rounded bg-elevated">
                {item.poster && <Image src={item.poster} alt="" fill sizes="24px" className="object-cover" />}
              </div>
              <span className="min-w-0 flex-1 truncate text-sm">{item.title}</span>
              {editable && (
                <button
                  onClick={() => removeFavorite(item.id)}
                  aria-label={`Remove ${item.title}`}
                  className="px-1 text-muted hover:text-foreground"
                >
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {editable ? (
        <GenreChips className="mt-6" />
      ) : (
        <div className="mt-6">
          <p className="text-xs font-medium text-lavender">{name.toUpperCase()}&apos;S GENRES</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[...(genres?.top ?? []), ...(genres?.also ?? [])].map((genre) => {
              const top = genres.top.includes(genre);
              return (
                <span
                  key={genre}
                  className={`flex h-8 items-center rounded-2xl px-3 text-xs font-medium capitalize ${
                    top ? "bg-purple" : "border border-purple bg-purple/20"
                  }`}
                >
                  {genreLabel(genre)}
                  {top && " ★"}
                </span>
              );
            })}
            {(genres?.top?.length ?? 0) + (genres?.also?.length ?? 0) === 0 && (
              <p className="text-sm text-muted">No genres picked yet.</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

// "You both love": titles on both lists, with both avatars
export function BothLove({ items, me, friend }) {
  return (
    <section className="flex flex-col gap-4 lg:flex-row lg:items-center">
      <div className="shrink-0 lg:w-[196px]">
        <h2 className="text-2xl font-semibold tracking-[-0.04em]">You both love</h2>
        <p className="mt-1 text-xs text-muted">
          {items.length === 0 ? "No overlaps yet. Give it a minute." : `${items.length} very good overlap${items.length === 1 ? "" : "s"}.`}
        </p>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-1">
        {items.map((item) => (
          <div key={item.id} className="flex w-[230px] shrink-0 items-center gap-3 rounded-2xl bg-surface p-2">
            <div className="relative h-[66px] w-11 shrink-0 overflow-hidden rounded-lg bg-elevated">
              {item.poster && <Image src={item.poster} alt="" fill sizes="44px" className="object-cover" />}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm">{item.title}</p>
              <div className="mt-2 flex -space-x-1.5">
                <Avatar name={me} size={20} />
                <Avatar name={friend} size={20} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// 11 · Room states: loading, not found, couldn't load
export function RoomMessage({ title, children, action }) {
  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 items-center justify-center px-6 py-24">
      <div className="w-full max-w-[588px] rounded-[28px] bg-surface p-10 text-center">
        <h1 className="text-[32px] font-semibold leading-10 tracking-[-0.04em]">{title}</h1>
        <div className="mt-3 text-muted">{children}</div>
        {action}
      </div>
    </main>
  );
}

export function BackToStart() {
  return (
    <Link
      href="/room"
      className="mt-8 inline-flex h-12 items-center rounded-3xl bg-purple px-8 text-sm font-medium hover:bg-purple/85"
    >
      Start or join a room&nbsp;&nbsp;↗
    </Link>
  );
}
