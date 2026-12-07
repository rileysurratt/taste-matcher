import Image from "next/image";

// "Less scrolling. More watching." (Figma 01 · Landing, Card / How it works)

const STEPS = [
  {
    number: "01",
    title: "Bring your favorites",
    lines: ["A few films. A comfort show.", "The things that feel like you."],
    tilt: "md:-rotate-[1.2deg]",
  },
  {
    number: "02",
    title: "Find your overlap",
    lines: ["Invite a friend, a date, or the group.", "See where your worlds connect."],
    tilt: "md:rotate-[1.2deg] md:translate-y-2",
  },
  {
    number: "03",
    title: "Make a night of it",
    lines: ["Get a shortlist you’ll all love.", "The only debate left: snacks."],
    tilt: "md:-rotate-[0.8deg]",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="mt-16 scroll-mt-24 md:mt-[52px]">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <h2 className="text-[28px] font-semibold leading-10 tracking-[-0.04em] md:text-[32px]">
          Less scrolling. More watching.
        </h2>
        <p className="text-sm font-medium text-muted md:mr-[90px] md:pb-1.5">
          Three small steps to your next great watch.
        </p>
      </div>

      <ol className="mt-6 grid gap-5 md:mt-[22px] md:grid-cols-3 md:gap-6">
        {STEPS.map((step) => (
          <li key={step.number} className={`relative h-[170px] rounded-[26px] bg-surface p-6 pt-2 ${step.tilt}`}>
            {/* Overlap loops: the little Venn in the corner */}
            <span aria-hidden className="absolute right-[26px] top-[22px] flex">
              <Image src="/landing/overlap-loop.svg" alt="" width={54} height={54} />
              <Image src="/landing/overlap-loop.svg" alt="" width={54} height={54} className="-ml-6" />
            </span>
            <p className="text-[32px] font-black leading-[38px] text-lavender">{step.number}</p>
            <h3 className="mt-3 text-2xl font-semibold leading-[30px] tracking-[-0.04em]">{step.title}</h3>
            <p className="mt-[13px] leading-6 text-muted">
              {step.lines[0]}
              <br />
              {step.lines[1]}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
