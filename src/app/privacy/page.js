export const metadata = { title: "Privacy · Taste Matcher" };

// Plain-language privacy note for v1/v2 guests. Update it when accounts (ticket #9) arrive.

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-[1440px] px-6 pb-16 pt-11 md:px-[120px]">
      <p className="text-xs font-medium text-lavender">PRIVACY</p>
      <h1 className="mb-8 mt-3.5 text-4xl font-black tracking-[-0.04em] md:text-[56px]">Short and sweet.</h1>

      <div className="max-w-2xl space-y-6 leading-7 text-muted">
        <p>
          Taste Matcher doesn&apos;t have accounts yet, so there&apos;s very little to know about you.
        </p>
        <div>
          <h2 className="text-lg font-semibold text-foreground">What we save</h2>
          <p className="mt-1">
            When you use a room, we store the room code, the first name you type, the genres you pick and the titles
            you add, so your friend can see them. Anyone with the room link can see that room.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">What stays on your device</h2>
          <p className="mt-1">
            Your browser remembers which name you used in each room, so you don&apos;t have to type it again.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">What we don&apos;t do</h2>
          <p className="mt-1">No ads, no tracking, and we never sell anything you add.</p>
        </div>
        <p>
          Movie and show data and posters come from{" "}
          <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer" className="text-lavender underline">
            TMDB
          </a>
          . Rooms are stored with{" "}
          <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-lavender underline">
            Supabase
          </a>
          .
        </p>
      </div>
    </main>
  );
}
