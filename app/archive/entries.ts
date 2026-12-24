import "server-only";
import { statSync } from "node:fs";
import { join } from "node:path";
import { readAlbums, type Photo } from "../projects/travel";

export type ArchiveEntry = {
  slug: string;
  title: string;
  category: string;
  summary?: string;
  description?: string;
  date?: string;
  location?: string;
  url?: string;
  platform?: string;
  version?: string;
  preview?: Photo & { width: number; height: number; cardSrcSet?: string };
  download?: { path: string; filename: string; size: number; requirements: string };
  photos: Photo[];
};

function webUrl(value?: string) {
  try {
    const url = new URL(value || "");
    return ["https:", "http:"].includes(url.protocol) ? url.href : undefined;
  } catch { return undefined; }
}

export function getArchiveEntries(): ArchiveEntry[] {
  const dashboard: ArchiveEntry = {
    slug: "battery-dashboard",
    title: "Battery Dashboard",
    category: "Energy",
    summary: "Compare material prices, supply chain stocks and battery costs.",
    date: "2026",
    url: "/battery-dashboard",
    platform: "Web application",
    preview: {
      src: "/archive-previews/battery-dashboard.png",
      cardSrcSet: "/archive-previews/battery-dashboard-480.png 480w, /archive-previews/battery-dashboard-960.png 960w, /archive-previews/battery-dashboard.png 2640w",
      alt: "Battery Dashboard showing the material cost comparison chart rendered from the application",
      width: 2640, height: 1650,
    },
    photos: [],
  };
  const diskImage = statSync(join(process.cwd(), "public", "downloads", "Arc-Hive.dmg"), { throwIfNoEntry: false });
  const arcHive: ArchiveEntry = {
    slug: "arc-hive",
    title: "Arc Hive",
    category: "Photography",
    summary: "Browse photos by date and location, right on your Mac.",
    description: "Browse photos by date and location, right on your Mac. A native macOS application that indexes local folders and connected drives without moving your originals.",
    date: "2026",
    platform: "macOS",
    version: "0.5.3",
    preview: {
      src: "/archive-previews/arc-hive.png",
      cardSrcSet: "/archive-previews/arc-hive-480.png 480w, /archive-previews/arc-hive-960.png 960w, /archive-previews/arc-hive.png 2048w",
      alt: "Arc Hive Places interface screenshot using Apple Maps with anonymous demonstration markers",
      width: 2048, height: 1333,
    },
    download: {
      path: "/downloads/Arc-Hive.dmg",
      filename: "Arc-Hive.dmg",
      size: diskImage?.size ?? 0,
      requirements: "Apple silicon · macOS 13 or later",
    },
    photos: [],
  };
  const albums: ArchiveEntry[] = readAlbums("archive").map(album => ({
    ...album, slug: "entry-" + album.id, category: album.category || "Project", url: webUrl(album.url),
  })).filter(entry => entry.url || entry.description || entry.photos.length)
    .sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title));
  return [dashboard, ...(diskImage?.isFile() && diskImage.size > 0 ? [arcHive] : []), ...albums];
}
