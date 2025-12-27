// components/gallery/GallerySkeleton.tsx
//
// A reusable skeleton UI that mimics a grid of square thumbnails.
// Use it:
// - inside route-level loading.tsx (Next.js streaming fallback)
// - inside the gallery itself (e.g. while loading the next page)
//
// Keep it presentational: no fetching, no state, just layout.

type GallerySkeletonProps = {
  /**
   * Number of placeholder tiles to render.
   * Typically equals your initial page size (e.g. 9).
   */
  count?: number;

  /**
   * Optional container wrapper classes.
   * Defaults now align with globals.css (.page-container).
   */
  containerClassName?: string;
};

export default function GallerySkeleton({
  count = 9,
  containerClassName = "page-container",
}: GallerySkeletonProps) {
  return (
    <main className={containerClassName}>
      {/* Header skeleton (optional but nice for perceived structure) */}
      <header className="mb-6">
        <div className="h-8 w-40 rounded-md bg-neutral-200 animate-pulse" />
        <div className="mt-3 h-4 w-72 rounded-md bg-neutral-200 animate-pulse" />
      </header>

      {/* 
        Grid skeleton:
        Uses shared gallery layout from globals.css
        - mobile: 1 column
        - desktop: 3 columns
        Keeps skeleton and real gallery perfectly aligned.
      */}
      <section className="gallery-grid">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="gallery-skeleton-tile"
            aria-hidden="true"
          />
        ))}
      </section>

      {/* Screen-reader hint */}
      <p className="sr-only" aria-live="polite">
        Loading gallery…
      </p>
    </main>
  );
}