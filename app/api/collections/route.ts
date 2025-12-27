import { NextResponse } from "next/server";
import path from "path";
import { promises as fs } from "fs";

type I18nString = { de: string; en: string };
type CollectionDoc = {
  _type: "collection";
  _id: string;
  slug: string;
  title: I18nString;
  order?: number;
};

const COLLECTIONS_DIR = path.join(process.cwd(), "content", "collections");

async function readJsonSafe<T>(filePath: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch (err) {
    console.error("Invalid JSON:", filePath, err);
    return null;
  }
}

export async function GET() {
  try {
    const files = (await fs.readdir(COLLECTIONS_DIR))
      .filter((f) => f.endsWith(".json"))
      .filter((f) => f !== "index.json");

    const docs = await Promise.all(
      files.map((f) => readJsonSafe<CollectionDoc>(path.join(COLLECTIONS_DIR, f)))
    );

    const items = docs
      .filter((d): d is CollectionDoc => Boolean(d && d._type === "collection"))
      .sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999) || a.slug.localeCompare(b.slug))
      .map((c) => ({ slug: c.slug, title: c.title }));

    return NextResponse.json({ items });
  } catch (err) {
    console.error("Failed to load collections", err);
    return NextResponse.json({ items: [] }, { status: 500 });
  }
}