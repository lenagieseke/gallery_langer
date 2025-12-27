// app/(routes)/collections/[slug]/page.tsx (Server Component)
//
// Collection detail page:
// - loads collection by slug from content/collections/*.json
// - loads paintings from content/paintings/*.json
// - filters paintings by collection reference (_ref === collection._id)
// - renders breadcrumb + gallery

import Link from "next/link";
import path from "path";
import { promises as fs } from "fs";
import PaintingsGallery from "@/app/paintings/PaintingsGallery";
import PageIntro from "@/app/components/PageIntro";

type I18nString = { de: string; en: string };

type CollectionDoc = {
  _type: "collection";
  _id: string;       // e.g. "collection.nature"
  slug: string;      // e.g. "nature"
  title: I18nString; // bilingual title
  description?: I18nString;
  order?: number;
  cover?: { paintingId: string };
};

type PaintingDoc = {
  _id: string;
  image: { path: string; filename?: string };
  title?: I18nString;
  accessibility?: { alt?: I18nString };
  collections?: Array<{ _type: "reference"; _ref: string }>;
};

const COLLECTIONS_DIR = path.join(process.cwd(), "content", "collections");
const PAINTINGS_DIR = path.join(process.cwd(), "content", "paintings");

// Temporary language choice; later you can wire this to i18n routing.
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
 * Find a collection document by its slug.
 */
async function loadCollectionBySlug(slug: string): Promise<CollectionDoc | null> {
  const files = (await fs.readdir(COLLECTIONS_DIR))
    .filter((f) => f.endsWith(".json"))
    .filter((f) => f !== "index.json");

  for (const f of files) {
    const doc = await readJsonSafe<CollectionDoc>(path.join(COLLECTIONS_DIR, f));
    if (doc?._type === "collection" && doc.slug === slug) return doc;
  }

  return null;
}

/**
 * Load and filter paintings belonging to a given collection _id.
 */
async function loadPaintingsForCollection(collectionId: string): Promise<PaintingDoc[]> {
  const files = (await fs.readdir(PAINTINGS_DIR))
    .filter((f) => f.endsWith(".json"))
    .sort();

  const docs = await Promise.all(
    files.map((f) => readJsonSafe<PaintingDoc>(path.join(PAINTINGS_DIR, f)))
  );

  return docs
    .filter((d): d is PaintingDoc => Boolean(d && d._id))
    .filter((p) => (p.collections ?? []).some((c) => c?._ref === collectionId));
}

export default async function CollectionPage({
  params,
}: {
  // Next 16.1+ (in your setup) provides params as a Promise.
  // We must unwrap it before reading slug.
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // 1) find collection by slug
  const collection = await loadCollectionBySlug(slug);

  // If slug doesn't match any collection, show a simple not-found state.
  // (We can upgrade this to Next's notFound() later.)
  if (!collection) {
    return (
      <main className="page-container space-y-6">
        <h2>Sammlung nicht gefunden</h2>
        <p className="intro">
          Diese Sammlung existiert nicht (oder der Pfad stimmt nicht).
        </p>
        <Link href="/collections" className="underline">
          Zurück zu allen Sammlungen.
        </Link>
      </main>
    );
  }

  // 2) load paintings that reference this collection _id
  const paintings = await loadPaintingsForCollection(collection._id);

  // 3) For the first version, we show all paintings in this collection at once.
  // Later: paginate per collection with an API route like /api/collections/[slug]
  const hasMore = false;

  const title = collection.title?.[LANG] || collection.title.en || collection.slug;
  const desc = collection.description?.[LANG] || collection.description?.en || "";

  return (
    <main className="page-container space-y-6">
      {/* Breadcrumb */}
      <nav className="text-small">
        <Link href="/collections" className="underline">
          ← Alle Sammlungen
        </Link>
      </nav>

      {/* Collection header */}
      <header className="space-y-2">
        <h2>{title}</h2>
        {/* <PageIntro title={title} text={desc}/> */}
      </header>

      {/* Filtered gallery */}
      <PaintingsGallery initialItems={paintings} initialHasMore={hasMore} />
    </main>
  );
}