// app/collections/page.tsx (Server Component)
//
// Renders a collections overview page at /collections.
// - Reads collection docs from content/collections/*.json
// - Uses each collection's cover.paintingId to find a preview image
// - Displays a responsive grid: 1 col on mobile, 2 cols on desktop
//
// This is intentionally server-side because:
// - filesystem access stays private
// - first render is fast and SEO-friendly

import Link from "next/link";
import Image from "next/image";
import path from "path";
import { promises as fs } from "fs";
import PageIntro from "@/app/components/PageIntro";

type I18nString = { de: string; en: string };

type CollectionDoc = {
  _type: "collection";
  _id: string; // e.g. "collection.nature"
  slug: string; // e.g. "nature"
  title: I18nString;
  description?: I18nString;
  order?: number;
  cover?: { paintingId: string }; // e.g. "langer-0007"
};

type PaintingDoc = {
  _id: string;
  image: { path: string; filename?: string };
  accessibility?: { alt?: I18nString };
  title?: I18nString;
};

const COLLECTIONS_DIR = path.join(process.cwd(), "content", "collections");
const PAINTINGS_DIR = path.join(process.cwd(), "content", "paintings");

// Simple language preference; later you can wire this to i18n routing.
const LANG: keyof I18nString = "de";

/**
 * Load a JSON file safely. Returns null if file is missing or invalid.
 */
async function readJsonSafe<T>(filePath: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/**
 * Load all collections.
 * If you later add content/collections/index.json for explicit ordering,
 * you can switch to reading that here.
 */
async function loadCollections(): Promise<CollectionDoc[]> {
  const files = (await fs.readdir(COLLECTIONS_DIR))
    .filter((f) => f.endsWith(".json"))
    // ignore a potential index.json if you add it later
    .filter((f) => f !== "index.json")
    .sort();

  const docs = await Promise.all(
    files.map((f) => readJsonSafe<CollectionDoc>(path.join(COLLECTIONS_DIR, f)))
  );

  // Keep only valid collection docs
  const collections = docs.filter(
    (d): d is CollectionDoc => Boolean(d && d._type === "collection")
  );

  // Stable ordering: use `order` if present, else fallback to slug
  collections.sort(
    (a, b) =>
      (a.order ?? 9999) - (b.order ?? 9999) || a.slug.localeCompare(b.slug)
  );

  return collections;
}

/**
 * Resolve the preview image for a collection:
 * - reads the painting JSON indicated by collection.cover.paintingId
 * - returns public image path + alt text
 *
 * If anything fails, returns null and the UI will show a placeholder block.
 */
async function resolveCollectionCover(collection: CollectionDoc) {
  const pid = collection.cover?.paintingId;
  if (!pid) return null;

  const painting = await readJsonSafe<PaintingDoc>(
    path.join(PAINTINGS_DIR, `${pid}.json`)
  );
  if (!painting?.image?.path) return null;

  return {
    src: painting.image.path,
    alt:
      painting.accessibility?.alt?.[LANG] ||
      painting.accessibility?.alt?.en ||
      collection.title[LANG] ||
      "",
  };
}

export default async function CollectionsPage() {
  const collections = await loadCollections();

  // Pre-resolve covers in parallel (fast and keeps the JSX clean)
  const covers = await Promise.all(
    collections.map((c) => resolveCollectionCover(c))
  );

  return (
    <main className="page-container space-y-6">
        <h2>Sammlungen</h2>
      {/* <PageIntro
        title="Sammlungen"
        text="Die folgenden Sammlungen ordnen die Bilder thematisch."
      /> */}

      {/* Grid: 1 column on mobile, 2 columns on desktop */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 p-0">
        {collections.map((c, idx) => {
          const cover = covers[idx];
          const title = c.title?.[LANG] || c.title?.en || c.slug;

          return (
            <Link
              key={c._id}
              href={`/collections/${c.slug}`}
              className="group block"
            >
              <article className="rounded-2xl border border-neutral-200 overflow-hidden bg-white">
                {/* Cover image area (square-ish). If missing, show placeholder. */}
                <div className="relative aspect-[4/3] bg-neutral-100">
                  {cover ? (
                    <Image
                      src={cover.src}
                      alt={cover.alt}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-sm text-neutral-500">
                      No cover image
                    </div>
                  )}
                </div>

                {/* Title + subtle affordance */}
                <div className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="m-0">{title}</h4>
                    <span className="text-small">→</span>
                  </div>
                </div>
              </article>
            </Link>
          );
        })}
      </section>
    </main>
  );
}