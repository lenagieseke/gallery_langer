// app/paintings/PaintingsGallery.tsx
//
// This is a thin adapter:
// - defines Painting type
// - defines how to fetch pages (from /api/paintings)
// - defines how to render each tile (Next <Image/> with square crop)
//
// Keeps the generic gallery truly generic.

"use client";

import Link from "next/link";
import Image from "next/image";
import InfiniteGridGallery, { PageResult } from "@/app/components/gallery/InfiniteGridGallery";

type Painting = {
  _id: string;
  image: { path: string; filename?: string };
  accessibility?: { alt?: { de?: string; en?: string } };
  title?: { de?: string; en?: string };
};

export default function PaintingsGallery({
  initialItems,
  initialHasMore,
}: {
  initialItems: Painting[];
  initialHasMore: boolean;
}) {
  // Fetch function used by InfiniteGridGallery
  async function fetchPage(page: number, pageSize: number): Promise<PageResult<Painting>> {
    const res = await fetch(`/api/paintings?limit=${pageSize}&page=${page}`);
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    const data = await res.json();
    return { items: data.items ?? [], hasMore: Boolean(data.hasMore) };
  }

    // Tile renderer used by InfiniteGridGallery
    function renderTile(p: Painting) {
        const alt = p.accessibility?.alt?.en || p.accessibility?.alt?.de || "";

        return (
            <Link href={`/paintings/${p._id}`} className="group block">
            <div className="relative aspect-square overflow-hidden rounded-xl bg-neutral-100">
                <Image
                src={p.image.path}
                alt={alt}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 33vw"
                />
            </div>
            </Link>
        );
        }

  return (
    <InfiniteGridGallery
      initialItems={initialItems}
      initialHasMore={initialHasMore}
      pageSize={9}
      fetchPage={fetchPage}
      renderItem={renderTile}
      getKey={(p) => p._id}
      endMessage="Alle Bilder geladen."
    />
  );
}