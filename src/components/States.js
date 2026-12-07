// Loading + empty pieces shared by every page (Figma frame 11 · Room states)

// Small lavender spinner with an optional line of text
export function Spinner({ label, className = "" }) {
  return (
    <div role="status" className={`flex items-center gap-3 text-sm text-muted ${className}`}>
      <span className="size-4 shrink-0 animate-spin rounded-full border-2 border-lavender border-t-transparent" />
      {label}
    </div>
  );
}

// Grey poster-shaped placeholders while posters load
export function SkeletonPosters({ count = 6, className = "grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6" }) {
  return (
    <div aria-hidden className={className}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[35/48] rounded-[14px] bg-elevated" />
          <div className="mt-3 h-3 w-3/4 rounded bg-elevated" />
          <div className="mt-2 h-3 w-1/2 rounded bg-elevated" />
        </div>
      ))}
    </div>
  );
}

// "Sticker / Taste buddies": the lavender starburst from the design
export function TasteBuddies({ label = "TASTE BUDDIES" }) {
  return (
    <span
      aria-hidden
      style={{
        clipPath:
          "polygon(50% 0%, 61% 11%, 75% 7%, 79% 21%, 93% 25%, 89% 39%, 100% 50%, 89% 61%, 93% 75%, 79% 79%, 75% 93%, 61% 89%, 50% 100%, 39% 89%, 25% 93%, 21% 79%, 7% 75%, 11% 61%, 0% 50%, 11% 39%, 7% 25%, 21% 21%, 25% 7%, 39% 11%)",
      }}
      className="mx-auto flex size-24 -rotate-6 items-center justify-center bg-lavender px-4 text-center text-[11px] font-bold leading-tight text-background"
    >
      {label}
    </span>
  );
}

// A friendly message instead of a blank space
export function EmptyState({ title, children, sticker = false, action, className = "" }) {
  return (
    <div className={`rounded-[28px] bg-surface px-6 py-10 text-center ${className}`}>
      {sticker && <TasteBuddies />}
      <p className={`text-xl font-semibold tracking-[-0.02em] ${sticker ? "mt-5" : ""}`}>{title}</p>
      {children && <p className="mx-auto mt-2 max-w-md text-sm text-muted">{children}</p>}
      {action}
    </div>
  );
}
