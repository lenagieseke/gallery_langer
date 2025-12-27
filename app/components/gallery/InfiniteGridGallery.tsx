"use client";

// components/gallery/InfiniteGridGallery.tsx
//
// A reusable infinite-scroll grid.
// It does NOT know what “paintings” are.
// It only knows:
// - how to render a grid of items
// - how to request the next page when a sentinel becomes visible
//
// You provide:
// - initialItems, initialHasMore
// - fetchPage(page, pageSize) -> { items, hasMore }
// - renderItem(item) -> JSX tile
//
// This makes it portable across pages and data sources.

import { useEffect, useRef, useState } from "react";

export type PageResult<T> = {
    items: T[];
    hasMore: boolean;
};

type InfiniteGridGalleryProps<T> = {
  /**
   * The first batch of items, typically rendered by a Server Component page.
   * This makes the first render fast and SEO-friendly.
   */
  initialItems: T[];

  /**
   * Whether more items exist after initialItems.
   * Usually returned from your server-side loader.
   */
  initialHasMore: boolean;

  /**
   * Page size to fetch each time the sentinel triggers.
   * Keep this consistent with your API for predictable UX.
   */
  pageSize?: number;

  /**
   * Called to fetch the next page.
   * Must return items + hasMore.
   *
   * page starts at 1 for initialItems. The component will request page=2,3,4...
   */
  fetchPage: (page: number, pageSize: number) => Promise<PageResult<T>>;

  /**
   * Render a single tile in the grid.
   * You control Image usage, captions, overlays, etc.
   */
  renderItem: (item: T) => React.ReactNode;

  /**
   * Must return a stable key for each item (e.g. _id).
   */
  getKey: (item: T) => string;

  /**
   * Tailwind classes controlling grid responsiveness.
   * Default should align with your global gallery grid class.
   */
  gridClassName?: string;

  /**
   * If you want to show a small status line at the bottom.
   */
  endMessage?: string;
};

/**
 * Important robustness detail:
 * IntersectionObserver may fire multiple times rapidly.
 * React state updates (loading/page) are async.
 * So we use a synchronous lock via refs to prevent concurrent fetches.
 */
export default function InfiniteGridGallery<T>({
  initialItems,
  initialHasMore,
  pageSize = 9,
  fetchPage,
  renderItem,
  getKey,
  gridClassName = "gallery-grid",
  endMessage = "End of gallery.",
}: InfiniteGridGalleryProps<T>) {
  // Rendered items
  const [items, setItems] = useState<T[]>(initialItems);

  // User-visible status
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Paging state (React)
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);

  // Sentinel element used for infinite scrolling
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Synchronous guards (refs) to avoid double-fetch bursts
  const loadingRef = useRef(false);
  const pageRef = useRef(1);
  const hasMoreRef = useRef(initialHasMore);

  // Keep refs in sync with React state
  useEffect(() => {
    pageRef.current = page;
  }, [page]);

  useEffect(() => {
    hasMoreRef.current = hasMore;
  }, [hasMore]);

  /**
   * Fetch next page and append it.
   * Uses ref locks to guarantee only one in-flight request.
   */
  async function loadMore() {
    // Hard stop if no more data
    if (!hasMoreRef.current) return;

    // Immediate lock to avoid multiple simultaneous calls
    if (loadingRef.current) return;

    loadingRef.current = true;
    setLoading(true);
    setError(null);

    try {
        const nextPage = pageRef.current + 1;

        // Delegate actual data fetching to caller
        const data = await fetchPage(nextPage, pageSize);

        // Append results
        setItems((prev) => [...prev, ...data.items]);

        // Update paging state
        setHasMore(Boolean(data.hasMore));
        setPage(nextPage);
    } catch (e) {
        console.error("InfiniteGridGallery loadMore failed", e);
        setError("Could not load more items.");
    } finally {
        loadingRef.current = false;
        setLoading(false);
    }
  }

  /**
   * IntersectionObserver:
   * - Observes sentinel below the grid
   * - When it approaches viewport, we prefetch next page
   *
   * rootMargin controls how early it triggers.
   * Keep it modest to avoid aggressive “load everything” behavior.
   */
  useEffect(() => {
        const el = sentinelRef.current;
        if (!el) return;

        const io = new IntersectionObserver(
        (entries) => {
            if (entries[0]?.isIntersecting) loadMore();
        },
        { rootMargin: "200px" }
        );

        io.observe(el);
        return () => io.disconnect();
        // Depend on hasMore/page so observer stays correct; ref locks prevent storms.
  }, [hasMore, page, pageSize]);

  return (
        <div className="w-full">
        {/* Responsive grid container (defaults to globals.css .gallery-grid) */}
        <section className={gridClassName}>
            {items.map((item) => (
            <div key={getKey(item)}>
                {/* Caller controls tile contents (Image, caption, overlay, etc.) */}
                {renderItem(item)}
            </div>
            ))}
        </section>

        {/* Sentinel triggers more loading when it approaches viewport */}
        <div ref={sentinelRef} className="h-10" />

        {/* Status / feedback area */}
            {loading && <div className="py-4 text-sm text-neutral-500">Loading…</div>}
            {!loading && !hasMore && <div className="py-4 text-sm text-neutral-500">{endMessage}</div>}
        </div>
  );
}