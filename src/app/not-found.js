import Link from "next/link";
import { TasteBuddies } from "@/components/States";

export const metadata = { title: "Not found · Taste Matcher" };

// Shown for any page that doesn't exist (including ones still being built)

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 items-center justify-center px-6 py-24">
      <div className="w-full max-w-[588px] rounded-[28px] bg-surface p-10 text-center">
        <TasteBuddies label="PLOT TWIST" />
        <p className="mt-6 text-xs font-medium text-lavender">404 / PLOT NOT FOUND</p>
        <h1 className="mt-3 text-[32px] font-semibold leading-10 tracking-[-0.04em]">This page went off-script.</h1>
        <p className="mt-3 text-muted">It doesn&apos;t exist, or it&apos;s still being written.</p>
        <Link
          href="/"
          className="mt-8 inline-flex h-12 items-center rounded-3xl bg-purple px-8 text-sm font-medium hover:bg-purple/85"
        >
          Back home&nbsp;&nbsp;↗
        </Link>
      </div>
    </main>
  );
}
