import { NextResponse } from "next/server"; // Next.js helper to build HTTP responses (JSON, status codes, headers)
import { promises as fs } from "fs";        // Node filesystem API (promise-based) for reading dirs/files on the server
import path from "path";                   // Node utility for safe cross-platform path construction

/**
 * GET /api/paintings?limit=9&page=1
 *
 * Purpose
 * - Serve painting metadata from local JSON files as a paginated API.
 * - The browser never accesses `content/` directly; only this route reads from disk.
 *
 * Terminology
 * - Item: one painting metadata object (parsed from one .json file)
 * - Page: a batch of items returned in one request (e.g., 9 items)
 * - Pagination: splitting a long list into pages using (page, limit)
 *
 * Data source
 * - <project-root>/content/paintings/*.json
 *
 * Response shape (JSON)
 * {
 *   items: Painting[],
 *   hasMore: boolean,
 *   page: number,
 *   limit: number,
 *   total: number
 * }
 */
export async function GET(req: Request) {


  try {
    // -----------------------------
    // 1) Parse query parameters
    // -----------------------------
    // URL(req.url) gives us access to the query string (?page=...&limit=...)
    const { searchParams } = new URL(req.url);

    // Read raw query params as strings and coerce to numbers.
    // Defaults: page=1, limit=9 when params are absent.
    const pageRaw = Number(searchParams.get("page") ?? "1");
    const limitRaw = Number(searchParams.get("limit") ?? "9");

    // -----------------------------
    // 2) Sanitize inputs 
    // -----------------------------
    // `Number.isFinite` prevents NaN/Infinity from poisoning calculations.
    // page must be >= 1
    const page = Number.isFinite(pageRaw) ? Math.max(1, pageRaw) : 1;

    // limit is clamped to a safe range:
    // - minimum 1: prevents "return nothing forever"
    // - maximum 50: prevents expensive requests like limit=100000
    const limit = Number.isFinite(limitRaw) ? Math.min(50, Math.max(1, limitRaw)) : 9;

    // -----------------------------
    // 3) Locate the metadata directory on disk
    // -----------------------------
    // process.cwd() points to your project root (where package.json lives).
    // We build the absolute path to: <root>/content/paintings
    const dir = path.join(process.cwd(), "content", "paintings");

    // -----------------------------
    // 4) Read available JSON files
    // -----------------------------
    // - readdir returns filenames in that directory
    // - we keep only .json (metadata) files
    // - sort ensures a deterministic order across requests
    // based on file names
    const files = (await fs.readdir(dir))
      .filter((f) => f.endsWith(".json"))
      .sort();

    // -----------------------------
    // 5) Compute pagination window (slice)
    // -----------------------------
    // `start` is the index of the first file for this page:
    // page=1 => start=0
    // page=2 => start=limit
    // page=3 => start=2*limit, etc.
    const start = (page - 1) * limit;

    // slice selects up to `limit` filenames for this page.
    // slice(start, start+limit) is safe even if out of bounds.
    const slice = files.slice(start, start + limit);

    // -----------------------------
    // 6) Load and parse each JSON file
    // -----------------------------
    // Promise.all loads all files in the slice concurrently (faster than sequential).
    // We still guard each file with its own try/catch:
    // - one broken JSON should not crash the entire endpoint
    // - we log the error and return null for that entry
    const items = await Promise.all(
      slice.map(async (file) => {
        try {
          // Read file contents as UTF-8 text
          const raw = await fs.readFile(path.join(dir, file), "utf-8");

          // Parse into a JS object; throws if JSON is invalid
          return JSON.parse(raw);
        } catch (err) {
          // Log which file was invalid for quick debugging
          console.error(`Invalid JSON in ${file}`, err);

          // Return null so we can filter it out later
          return null;
        }
      })
    );

    // -----------------------------
    // 7) Remove invalid entries
    // -----------------------------
    // `items` may include nulls from parse failures.
    // This filter:
    // - cleans output for the frontend (no null checks needed there)
    // - includes a TS type guard so `validItems` is properly typed
    const validItems = items.filter((x): x is NonNullable<typeof x> => x !== null);

    // -----------------------------
    // 8) Determine whether more pages exist
    // -----------------------------
    // hasMore is based on total number of JSON files, not the number of valid items.
    // Meaning: "Are there more metadata files after this page window?"
    // If you have malformed JSONs later in the list, you might still get hasMore=true.
    // That’s usually fine; your logs will tell you which files to fix.
    const hasMore = start + limit < files.length;

    // -----------------------------
    // 9) Return the JSON response
    // -----------------------------
    // NextResponse.json sets correct headers (Content-Type: application/json).
    // We return pagination info so the client knows what to request next.
    return NextResponse.json({
      items: validItems,
      hasMore,
      page,
      limit,
      total: files.length,
    });
  } catch (err) {
    // -----------------------------
    // 10) Last-resort error handling
    // -----------------------------
    // This catches:
    // - missing directory (ENOENT)
    // - permission issues
    // - unexpected runtime errors
    // We return a 500 so the client can show an error state.
    console.error("Failed to load paintings API", err);

    return NextResponse.json(
      { error: "Failed to load paintings metadata" },
      { status: 500 }
    );
  }
}