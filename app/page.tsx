// app/page.tsx (Server Component)
//
// In the Next.js App Router, files named `page.tsx` define a route.
// This file defines the root route: "/".
//
// Important: This file is a **Server Component by default**.
// That means:
// - it runs on the server (Node.js), not in the browser
// - it can safely access the filesystem (fs) and process.cwd()
// - it can do async data loading before returning HTML
//
// We use this page to:
// 1) Load the FIRST batch of paintings (fast initial render)
// 2) Render the PaintingsGallery client component with those initial items
// 3) Let the client component handle infinite scroll by calling /api/paintings

import path from "path";                 // Node utility for joining paths safely across OSes
import { promises as fs } from "fs";     // Node filesystem API (promise-based)
import PaintingsGallery from "./paintings/PaintingsGallery"; // Client-side adapter component for paintings
import TextIntro from "./components/TextIntro";

// The number of items to show on first render.
// This should typically match the page size used by your infinite scroll (e.g. 9).
const INITIAL_LIMIT = 9;

/**
 * Load the first `limit` painting metadata objects from disk.
 *
 * Why do this server-side?
 * - Faster first paint: the server returns HTML with content already present
 * - No extra client roundtrip needed to show initial gallery items
 * - Keeps filesystem access private (browser cannot read `content/`)
 *
 * Data source:
 * - content/paintings/*.json (each file represents one painting's metadata)
 *
 * Returns:
 * - items: an array of parsed JSON objects
 * - hasMore: whether more metadata files exist beyond the first batch
 */
async function getInitialPaintings(limit: number) {
  // Build absolute path to your metadata folder.
  // process.cwd() is the project root (where package.json lives).
  const dir = path.join(process.cwd(), "content", "paintings");

  // Read the directory content (server-side).
  // We keep only .json files and sort them so ordering is deterministic.
  // Sorting works well if filenames are padded like langer-0001.json, langer-0002.json, ...
  const files = (await fs.readdir(dir))
    .filter((f) => f.endsWith(".json"))
    .sort();

  // Take only the first `limit` files for the initial page render.
  const slice = files.slice(0, limit);

  // Read and parse each JSON file in parallel using Promise.all.
  // Each JSON file becomes one JS object (painting metadata).
  //
  // Note: this version assumes JSON is valid.
  // For extra robustness, you could wrap JSON.parse in try/catch and skip invalid files.
  const items = await Promise.all(
    slice.map(async (f) => {
      // Read file as UTF-8 string
      const raw = await fs.readFile(path.join(dir, f), "utf-8");

      // Parse JSON into a JS object
      return JSON.parse(raw);
    })
  );

  // hasMore tells the client component whether it should attempt to fetch additional pages.
  // If there are more JSON files than we loaded initially, infinite scroll can continue.
  const hasMore = limit < files.length;

  return { items, hasMore };
}

/**
 * The actual page component for "/".
 *
 * Because it is async, Next.js will wait for getInitialPaintings(...)
 * before streaming/returning the page HTML (unless using streaming boundaries).
 *
 * We render:
 * - some placeholder content ("Hello World!")
 * - the PaintingsGallery component, seeded with the first batch of items
 *
 * PaintingsGallery is a Client Component (it should contain "use client"),
 * so it can:
 * - run browser-only code (IntersectionObserver)
 * - fetch subsequent pages from /api/paintings
 */
export default async function Page() {
    // Load initial items on the server (page 1).
    const { items, hasMore } = await getInitialPaintings(INITIAL_LIMIT);

    // console.log("SERVER items count:", items.length);
    // console.log("SERVER hasMore:", hasMore);
    // console.log("SERVER first item:", items[0]);


    return (
        // Layout container:
        // - max width for readable line lengths
        // - padding for whitespace
        // - vertical spacing between child blocks
        <main className="mx-auto max-w-6xl px-4 py-6">
        
            {/* <TextIntro text='Diese Webseite präsentiert Werke des Malers Hubert Langer.'/> */}


        {/* 
            Client component seeded with server-fetched items.
            This avoids a blank UI while the client hydrates.
            
            After hydration, PaintingsGallery will:
            - display these items immediately
            - load more when the user scrolls (via /api/paintings)
        */}
        <PaintingsGallery initialItems={items} initialHasMore={hasMore} />
        </main>
    );
}