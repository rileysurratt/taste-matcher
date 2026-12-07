import Image from "next/image";

// The landing hero's poster collage (Figma 01 · Landing → Editorial hero, right side).
// Everything is sized in cqw (1% of the collage's width), so the whole arrangement
// scales down as one piece on phones. At full size 1cqw = 7px (the collage is 700px wide).

// Center point (left/top), size and tilt of each poster, measured from the Figma frame
const POSTERS = [
  { key: "arrival", alt: "Arrival", left: 45.14, top: 27.94, w: 26.29, h: 38.57, rotate: -10 },
  { key: "dune", alt: "Dune: Part Two", left: 62.11, top: 26.5, w: 28.57, h: 42.29, rotate: 8 },
  { key: "pastLives", alt: "Past Lives", left: 82.1, top: 45.09, w: 26.86, h: 38.57, rotate: 12 },
  { key: "bear", alt: "The Bear", left: 35.14, top: 54.83, w: 17.71, h: 26.29, rotate: -6 },
];

// Places a piece by its center so the tilt doesn't shift it
function at(left, top, rotate, extra = {}) {
  return {
    position: "absolute",
    left: `${left}cqw`,
    top: `${top}cqw`,
    transform: `translate(-50%, -50%) rotate(${rotate}deg)`,
    ...extra,
  };
}

export default function LandingCollage({ posters }) {
  return (
    <div aria-hidden className="relative w-full [container-type:inline-size]">
      <div className="relative" style={{ height: "70cqw" }}>
        {/* Soft violet glow */}
        <div
          className="absolute"
          style={{
            left: "12.86cqw",
            top: "1.43cqw",
            width: "90cqw",
            height: "64.29cqw",
            background: "radial-gradient(closest-side, rgba(76,29,149,0.65), rgba(43,20,82,0.325) 50%, rgba(11,10,16,0))",
          }}
        />

        {/* Editorial sparkle */}
        <Image src="/landing/sparkle.svg" alt="" width={70} height={70} style={at(7.14, 22.43, -12, { width: "10cqw", height: "10cqw" })} />

        {POSTERS.map((p) => (
          <div
            key={p.key}
            className="overflow-hidden rounded-[14px] bg-elevated shadow-2xl shadow-black/50"
            style={at(p.left, p.top, p.rotate, { width: `${p.w}cqw`, height: `${p.h}cqw` })}
          >
            {posters[p.key] && (
              <Image src={posters[p.key]} alt={p.alt} fill sizes="(min-width: 1024px) 200px, 30vw" className="object-cover" />
            )}
          </div>
        ))}

        {/* Shared taste badge: grows if the small label needs more room on phones */}
        <div
          className="flex flex-col justify-center rounded-[24px] bg-elevated"
          style={at(69.6, 59.77, 3, { width: "29.71cqw", minHeight: "14.29cqw", padding: "1cqw 2.57cqw" })}
        >
          <p className="font-bold text-lime" style={{ fontSize: "8cqw", lineHeight: "8.86cqw", letterSpacing: "-0.04em" }}>
            87%
          </p>
          <p className="font-medium text-muted" style={{ fontSize: "max(9px, 1.71cqw)", lineHeight: 1.3 }}>
            a very good overlap
          </p>
        </div>

        <p
          className="absolute hidden font-medium text-muted sm:block"
          style={{ left: "38.29cqw", top: "66.57cqw", fontSize: "max(9px, 1.71cqw)", lineHeight: 1.3 }}
        >
          DIFFERENT PEOPLE. SAME SCENE.
        </p>

        {/* Sticker / Editorial pill */}
        <div
          className="flex items-center justify-center rounded-full bg-lavender font-medium text-background"
          style={at(76.34, 5.63, 7, { width: "27.14cqw", height: "6.86cqw", fontSize: "max(9px, 2cqw)" })}
        >
          GOOD TASTE CLUB
        </div>

        {/* Sticker / Taste buddies */}
        <div style={at(16.34, 55.74, -15, { width: "16.57cqw", height: "16.57cqw" })}>
          <Image src="/landing/seal.svg" alt="" fill />
          <p
            className="absolute inset-0 flex items-center justify-center text-center font-black text-background"
            style={{ fontSize: "max(8px, 2cqw)", lineHeight: 1.4 }}
          >
            TASTE
            <br />
            BUDDIES
          </p>
        </div>
      </div>
    </div>
  );
}
