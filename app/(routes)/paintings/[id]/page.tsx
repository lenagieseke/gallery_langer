// app/(routes)/paintings/[id]/page.tsx (Server Component)

import path from "path";
import { promises as fs } from "fs";
import Image from "next/image";
import Link from "next/link";
import KeyboardArrowNav from "@/app/components/KeyboardArrowNav";

type I18nString = { de: string; en: string };

type Painting = {
  _id: string;
  image: { path: string; filename?: string };
  title?: I18nString;
  year?: number | null; // IMPORTANT: allow 0 and still render it
  description?: I18nString;
  accessibility?: { alt?: I18nString };
};

const PAINTINGS_DIR = path.join(process.cwd(), "content", "paintings");
const LANG: keyof I18nString = "de";

async function readJsonSafe<T>(filePath: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch (err) {
    console.error("Invalid JSON:", filePath, err);
    return null;
  }
}

async function loadPaintingIdsSorted(): Promise<string[]> {
  const files = (await fs.readdir(PAINTINGS_DIR))
    .filter((f) => f.endsWith(".json"))
    .sort();

  return files.map((f) => f.replace(/\.json$/, ""));
}

export default async function PaintingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    // 1) Load the current painting
    const paintingFile = path.join(PAINTINGS_DIR, `${id}.json`);
    const painting = await readJsonSafe<Painting>(paintingFile);

    if (!painting) {
        return (
        <main className="page-container space-y-6">
            <h3>Bild wurde nicht gefunden.</h3>
            <Link href="/" className="underline">
            ← Zurück
            </Link>
        </main>
        );
    }

    // 2) Compute prev/next
    const ids = await loadPaintingIdsSorted();
    const idx = ids.indexOf(id);
    const prevId = idx > 0 ? ids[idx - 1] : null;
    const nextId = idx >= 0 && idx < ids.length - 1 ? ids[idx + 1] : null;

    // 3) Localized fields (with robust fallbacks)
    const rawTitle = painting.title?.[LANG] ?? painting.title?.en ?? "";
    const title = rawTitle.trim() ? rawTitle : painting._id;

    //   const rawDesc = painting.description?.[LANG] ?? painting.description?.en ?? "";
    //   const desc = rawDesc.trim();

    const alt =
        painting.accessibility?.alt?.[LANG]?.trim() ||
        painting.accessibility?.alt?.en?.trim() ||
        title;

    // IMPORTANT: show year even if it's 0
    //   const hasYear = painting.year !== null && painting.year !== undefined;

    return (
        <main className="page-container space-y-6">
        {/* Back link */}
        <nav className="text-small">
            <Link href="/" className="underline">
            ← Alle Bilder
            </Link>
        </nav>

        <KeyboardArrowNav
            prevHref={prevId ? `/paintings/${prevId}` : null}
            nextHref={nextId ? `/paintings/${nextId}` : null}
        />

        {/* Header info */}
        {/* <header className="space-y-1"> */}
            {/* <h3>{title}</h3> */}
            {/* {hasYear ? <div className="text-small">{painting.year}</div> : null} */}
        {/* </header> */}

        {/* Image + arrows */}
        <section className="p-0">
            {/* Removed bg-neutral-100 so there's no grey behind the image */}
            <div className="relative rounded-2xl overflow-hidden">
            {/* Left arrow */}
            <div className="absolute inset-y-0 left-0 z-10 flex items-center">
                {prevId ? (
                <Link
                    href={`/paintings/${prevId}`}
                    aria-label="Previous painting"
                    className="m-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/80 backdrop-blur hover:bg-white"
                >
                    ←
                </Link>
                ) : (
                <span
                    aria-hidden="true"
                    className="m-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/40 text-neutral-400"
                    title="No previous painting"
                >
                    ←
                </span>
                )}
            </div>

            {/* Right arrow */}
            <div className="absolute inset-y-0 right-0 z-10 flex items-center">
                {nextId ? (
                <Link
                    href={`/paintings/${nextId}`}
                    aria-label="Next painting"
                    className="m-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/80 backdrop-blur hover:bg-white"
                >
                    →
                </Link>
                ) : (
                <span
                    aria-hidden="true"
                    className="m-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/40 text-neutral-400"
                    title="No next painting"
                >
                    →
                </span>
                )}
            </div>

            {/* Image area */}
            <div className="relative aspect-[4/3]">
                <Image
                src={painting.image.path}
                alt={alt}
                fill
                className="object-contain"
                sizes="(max-width: 1024px) 100vw, 70vw"
                priority
                />
            </div>
            </div>
        </section>

        {/* Description */}
        {/* {desc ? (
            <section className="p-0">
            <p className="intro">{desc}</p>
            </section>
        ) : null} */}
        </main>
    );
}