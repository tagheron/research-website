import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

export type Photo = { src: string; alt: string; caption?: string };
export type ProjectAlbum = {
  id: string;
  title: string;
  date?: string;
  location?: string;
  summary?: string;
  description?: string;
  photos: Photo[];
  category?: string;
  url?: string;
};

const extensions = /\.(jpe?g|png|webp|avif|gif)$/i;
const text = (value: unknown) => typeof value === "string" ? value.trim() : "";
const prettyName = (value: string) => value
  .replace(/^\d{4}-\d{2}-\d{2}[-_ ]*/, "")
  .replace(/\.[^.]+$/, "")
  .replace(/[-_]+/g, " ")
  .replace(/\b\w/g, letter => letter.toUpperCase());

function readMetadata(folder: string): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(readFileSync(path.join(folder, "entry.json"), "utf8"));
    return value && typeof value === "object" && !Array.isArray(value)
      ? value as Record<string, unknown>
      : {};
  } catch {
    // A metadata file is optional; a folder of images works on its own.
    return {};
  }
}

export function readAlbums(folderName: string): ProjectAlbum[] {
  const directory = path.join(process.cwd(), "public", folderName);
  let folders;
  try {
    folders = readdirSync(directory, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }

  return folders.filter(folder => folder.isDirectory() && !folder.name.startsWith("."))
    .map(folder => {
      const folderPath = path.join(directory, folder.name);
      const meta = readMetadata(folderPath);
      const title = text(meta.title) || prettyName(folder.name) || folder.name;
      const date = text(meta.date) || folder.name.match(/^\d{4}-\d{2}-\d{2}/)?.[0] || "";
      const captions = meta.captions && typeof meta.captions === "object" && !Array.isArray(meta.captions)
        ? meta.captions as Record<string, unknown> : {};
      const photos = readdirSync(folderPath, { withFileTypes: true })
        .filter(file => file.isFile() && !file.name.startsWith(".") && extensions.test(file.name))
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
        .map(file => {
          const caption = text(captions[file.name]);
          return {
            src: "/" + folderName + "/" + encodeURIComponent(folder.name) + "/" + encodeURIComponent(file.name),
            alt: caption || title + " — " + prettyName(file.name),
            ...(caption ? { caption } : {}),
          };
        });
      return {
        id: folder.name, title, date, location: text(meta.location),
        summary: text(meta.summary), description: text(meta.description), photos,
        category: text(meta.category), url: text(meta.url),
      };
    })
    .filter(entry => entry.photos.length || entry.description || (folderName === "archive" && entry.url));
}
