"use client";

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

  return (
    // 3 columns: logo | links (always centered) | icons + Rooms
    <nav className="mx-auto grid h-22 w-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-6 md:px-20">
      <Link href="/" className="flex items-center gap-3 justify-self-start">
        <span className="text-[32px] leading-10 text-lavender">◉</span>
        <span className="text-2xl font-semibold tracking-[-0.04em]">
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

      <div className="col-start-3 flex items-center gap-6 justify-self-end">
        <Link
          href="/match"
          aria-label="Search"
          className="flex size-6 items-center justify-center opacity-90 hover:opacity-100"
        >
          <Image src="/icons/nav-search.svg" alt="" width={19} height={19} />
        </Link>
        <button
          aria-label="Notifications"
          className="flex size-6 items-center justify-center opacity-90 hover:opacity-100"
        >
          <Image src="/icons/bell.svg" alt="" width={20} height={21} />
        </button>
        <Link
          href="/room"
          className={`ml-2 hidden h-12 min-w-[132px] items-center justify-center rounded-3xl px-8 text-sm font-medium sm:flex ${
            pathname.startsWith("/room") ? "bg-deep text-lavender" : "bg-purple hover:bg-purple/85"
          }`}
        >
          Rooms
        </Link>
      </div>
    </nav>
  );
}
