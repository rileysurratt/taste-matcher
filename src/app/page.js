import Link from "next/link";
import LandingCollage from "@/components/landing/LandingCollage";
import HowItWorks from "@/components/landing/HowItWorks";

// Figma "01 · Landing": what logged-out visitors see at "/".
// (Logged-in people will get the "02 · Home" dashboard here instead, ticket #77.)

// The four titles in the hero collage, looked up on TMDB so the posters are always the real ones
const COLLAGE = [
  { key: "arrival", path: "movie/329865" },
  { key: "dune", path: "movie/693134" },
  { key: "pastLives", path: "movie/666277" },
  { key: "bear", path: "tv/136315" },
];

async function collagePosters() {
  const entries = await Promise.all(
    COLLAGE.map(async ({ key, path }) => {
      try {
        const res = await fetch(`https://api.themoviedb.org/3/${path}?language=en-US`, {
          headers: { Authorization: `Bearer ${process.env.TMDB_TOKEN}` },
          next: { revalidate: 86400 }, // posters rarely change: refresh once a day
        });
        if (!res.ok) return [key, null];
        const data = await res.json();
        return [key, data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : null];
      } catch {
        return [key, null]; // no poster = a plain card, never a broken page
      }
    }),
  );
  return Object.fromEntries(entries);
}

export default async function Home() {
  const posters = await collagePosters();

  return (
    <main className="mx-auto w-full max-w-[1440px] px-6 pb-8 pt-10 md:px-[120px] md:pt-[54px]">
      {/* Editorial hero */}
      <section className="relative lg:min-h-[490px]">
        <div className="relative z-10 pt-2.5 lg:max-w-[480px]">
          <p className="text-xs font-medium text-lavender">GOOD TASTE IS BETTER SHARED</p>
          <h1 className="mt-8 text-5xl font-black leading-[1.05] tracking-[-0.04em] md:text-[72px] md:leading-[76px]">
            Find what to watch —{" "}
            <span className="relative inline-block -rotate-2 text-lavender">
              together.
              <span className="absolute -bottom-1.5 left-1 h-[5px] w-full rounded-[3px] bg-lavender" />
            </span>
          </h1>
          <p className="mt-6 max-w-md leading-6 text-muted">
            Your favorites. Their favorites. Your next obsession.
            <br className="hidden sm:block" /> Find the overlap, skip the endless scrolling.
          </p>
          <Link
            href="/match"
            className="mt-[60px] inline-flex h-12 w-[220px] items-center justify-center rounded-3xl bg-purple text-sm font-medium hover:bg-purple/85"
          >
            Start a Match&nbsp;&nbsp;&nbsp;↗
          </Link>
          <p className="mt-[17px] text-xs font-medium text-muted">Free to try. Better with friends.</p>
        </div>

        {/* Poster collage: beside the text on laptops, underneath it on phones */}
        <div className="mt-12 lg:absolute lg:left-[40%] lg:right-0 lg:top-0 lg:mt-0">
          <LandingCollage posters={posters} />
        </div>
      </section>

      <HowItWorks />
    </main>
  );
}
