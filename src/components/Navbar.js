"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const Links = [
  { href: "/", label: "Home" },
  { href: "/match", label: "Match" },
  { href: "/recommendations", label: "Recommendations" },
  { href: "/discover", label: "Discover" },
];

export default function Navbar() {
  const pathname = usePathname(); // helps show which page user is on, hightlight link
  const [menuOpen, setMenuOpen] = useState(false); // phone menu
  const onRooms = pathname.startsWith("/room");

  return (
    // 3 columns: logo | links (always centered) | icons + Rooms
    <nav className="relative mx-auto grid h-20 w-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-5 md:h-22 md:px-20">
      <Link href="/" className="flex items-center gap-2 justify-self-start md:gap-3">
        <span className="text-2xl leading-10 text-lavender md:text-[32px]">◉</span>
        <span className="whitespace-nowrap text-lg font-semibold tracking-[-0.04em] md:text-2xl">
          taste matcher
        </span>
      </Link>

      <ul className="hidden gap-10 text-sm font-medium md:flex">
        {Links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className={
                pathname === link.href
                  ? "text-lavender"
                  : "text-muted hover:text-foreground"
              }
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="col-start-3 flex items-center gap-5 justify-self-end md:gap-6">
        <Link
          href="/match"
          aria-label="Search"
          className="flex size-6 items-center justify-center opacity-90 hover:opacity-100"
        >
          <Image src="/icons/nav-search.svg" alt="" width={19} height={19} />
        </Link>
        <button
          aria-label="Notifications"
          className="hidden size-6 items-center justify-center opacity-90 hover:opacity-100 sm:flex"
        >
          <Image src="/icons/bell.svg" alt="" width={20} height={21} />
        </button>
        <Link
          href="/room"
          className={`ml-2 hidden h-12 min-w-[132px] items-center justify-center rounded-3xl px-8 text-sm font-medium md:flex ${
            onRooms ? "bg-deep text-lavender" : "bg-purple hover:bg-purple/85"
          }`}
        >
          Rooms
        </Link>

        {/* Phones: menu button (Navigation / Mobile in Figma) */}
        <button
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="flex size-10 items-center justify-center rounded-full bg-elevated text-lg md:hidden"
        >
          {menuOpen ? "×" : "☰"}
        </button>
      </div>

      {menuOpen && (
        <div className="absolute inset-x-5 top-full z-40 rounded-[28px] border border-line bg-surface p-4 shadow-2xl md:hidden">
          <ul className="flex flex-col">
            {Links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`block rounded-2xl px-4 py-3 text-sm font-medium ${
                    pathname === link.href ? "text-lavender" : "text-muted hover:bg-elevated hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/room"
            onClick={() => setMenuOpen(false)}
            className="mt-2 flex h-12 items-center justify-center rounded-3xl bg-purple text-sm font-medium"
          >
            Rooms
          </Link>
        </div>
      )}
    </nav>
  );
}
