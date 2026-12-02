/**
 * Shown the moment an admin link is clicked, while the server renders the next
 * page. Every admin page is dynamic (it reads Turso), so without this the
 * browser keeps the old screen until the whole round trip finishes — which is
 * what made navigation feel stuck. The shape follows the panel layout.
 */
export default function AdminLoading() {
  return (
    <div className="animate-pulse space-y-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="space-y-3">
        <div className="h-9 w-56 rounded-[3px] bg-sand/70" />
        <div className="h-4 w-80 max-w-full rounded-[3px] bg-sand/50" />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-28 rounded-[4px] border border-sand bg-white" />
        ))}
      </div>
      <div className="grid gap-8 xl:grid-cols-[1.5fr_1fr]">
        <div className="h-72 rounded-[4px] border border-sand bg-white" />
        <div className="h-72 rounded-[4px] border border-sand bg-white" />
      </div>
    </div>
  );
}
