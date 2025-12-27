module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/fs [external] (fs, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),
"[externals]/path [external] (path, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),
"[project]/app/api/paintings/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$0_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.1.0_@babel+core@7.28.5_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/next/server.js [app-route] (ecmascript)"); // Next.js helper to build HTTP responses (JSON, status codes, headers)
var __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/fs [external] (fs, cjs)"); // Node filesystem API (promise-based) for reading dirs/files on the server
var __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/path [external] (path, cjs)"); // Node utility for safe cross-platform path construction
;
;
;
async function GET(req) {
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
        const dir = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(process.cwd(), "content", "paintings");
        // -----------------------------
        // 4) Read available JSON files
        // -----------------------------
        // - readdir returns filenames in that directory
        // - we keep only .json (metadata) files
        // - sort ensures a deterministic order across requests
        // based on file names
        const files = (await __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["promises"].readdir(dir)).filter((f)=>f.endsWith(".json")).sort();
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
        const items = await Promise.all(slice.map(async (file)=>{
            try {
                // Read file contents as UTF-8 text
                const raw = await __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["promises"].readFile(__TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(dir, file), "utf-8");
                // Parse into a JS object; throws if JSON is invalid
                return JSON.parse(raw);
            } catch (err) {
                // Log which file was invalid for quick debugging
                console.error(`Invalid JSON in ${file}`, err);
                // Return null so we can filter it out later
                return null;
            }
        }));
        // -----------------------------
        // 7) Remove invalid entries
        // -----------------------------
        // `items` may include nulls from parse failures.
        // This filter:
        // - cleans output for the frontend (no null checks needed there)
        // - includes a TS type guard so `validItems` is properly typed
        const validItems = items.filter((x)=>x !== null);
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
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$0_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            items: validItems,
            hasMore,
            page,
            limit,
            total: files.length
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
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$1$2e$0_$40$babel$2b$core$40$7$2e$28$2e$5_react$2d$dom$40$19$2e$2$2e$3_react$40$19$2e$2$2e$3_$5f$react$40$19$2e$2$2e$3$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Failed to load paintings metadata"
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__c27cf366._.js.map