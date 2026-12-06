import StartRoom from "@/components/room/StartRoom";

export const metadata = { title: "Start a room · Taste Matcher" };

// 07 · Start or join (designed in Figma)

export default function StartRoomPage() {
  return (
    <main className="mx-auto w-full max-w-[1440px] px-6 pb-16 pt-11 md:px-[120px]">
      <header className="relative mb-6">
        <p className="text-xs font-medium text-lavender">04 / START A ROOM</p>
        <h1 className="mt-3.5 text-4xl font-black leading-tight tracking-[-0.04em] md:text-[56px] md:leading-[62px]">
          Bring a{" "}
          <span className="relative inline-block">
            friend.
            {/* Lavender marker underline */}
            <span className="absolute -bottom-1 left-0 h-1 w-full -rotate-[0.5deg] rounded-sm bg-lavender" />
          </span>{" "}
          Bring opinions.
        </h1>
        <p className="mt-3 text-muted">
          Create a room, grab your link, and send it to your favorite critic.
        </p>

        <span className="absolute right-0 top-7 hidden h-12 -rotate-5 items-center rounded-3xl bg-lavender px-6 text-sm font-medium text-background xl:flex">
          A TWO-PERSON PLOT
        </span>
      </header>

      <StartRoom />

      <p className="mt-6 text-muted">No account needed. Rooms are just a link.</p>
    </main>
  );
}
