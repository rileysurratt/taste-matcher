import Image from "next/image";
import Link from "next/link";
import Logo from "./Logo";

// Footer on every page (Figma 01 · Landing footer).
// TMDB's API terms require crediting them as the data source.

const LINKS = [
  { href: "/#how-it-works", label: "About" },
  { href: "/privacy", label: "Privacy" },
];

export default function Footer() {
  return (
    <footer className="mx-auto mt-auto w-full max-w-[1440px] px-6 pb-10 pt-16 md:px-[120px]">
      <div className="flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-[70px]">
          <p className="flex items-center gap-2 text-sm font-medium">
            <Logo className="size-4" /> taste matcher
          </p>
          <p className="text-xs font-medium text-muted">Made for the “what should we watch?” people.</p>
        </div>
        <nav className="flex gap-8 text-xs font-medium text-muted">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      <a
        href="https://www.themoviedb.org"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 flex items-center gap-3 text-xs text-muted hover:text-foreground"
      >
        <Image src="/tmdb.svg" alt="TMDB" width={92} height={12} className="h-3 w-auto" />
        <span>This product uses the TMDB API but is not endorsed or certified by TMDB.</span>
      </a>
    </footer>
  );
}
