import Image from "next/image";
import Logo from "./Logo";

// Footer on every page. TMDB's API terms require crediting them as the data source.

export default function Footer() {
  return (
    <footer className="mx-auto mt-auto w-full max-w-[1440px] px-6 pb-10 pt-16 md:px-[120px]">
      <div className="flex flex-col gap-4 border-t border-line pt-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2">
          <Logo className="size-4" /> taste matcher · find what to watch, together.
        </p>
        <a
          href="https://www.themoviedb.org"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 hover:text-foreground"
        >
          <Image src="/tmdb.svg" alt="TMDB" width={92} height={12} className="h-3 w-auto" />
          <span>This product uses the TMDB API but is not endorsed or certified by TMDB.</span>
        </a>
      </div>
    </footer>
  );
}
