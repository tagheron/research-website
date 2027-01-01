import "server-only";
import { statSync } from "node:fs";
import { join } from "node:path";
import { readAlbums, type Photo } from "../projects/travel";

export type ArchiveEntry = {
  slug: string;
  title: string;
  category: string;
  subcategory?: string;
  summary?: string;
  description?: string;
  date?: string;
  location?: string;
  url?: string;
  demo?: string;
  platform?: string;
  version?: string;
  preview?: Photo & { width: number; height: number; cardSrcSet?: string };
  download?: { path: string; filename: string; format: "DMG"; size: number; requirements: string; installation?: string };
  photos: Photo[];
};

export function archiveSubjects(entry: ArchiveEntry): string[] {
  return entry.subcategory ? [entry.category, entry.subcategory] : [entry.category];
}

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
  const diskImage = statSync(join(process.cwd(), "public", "downloads", "Memories.dmg"), { throwIfNoEntry: false });
  const memories: ArchiveEntry = {
    slug: "memories",
    title: "Memories",
    category: "Software",
    subcategory: "Photography",
    summary: "Browse photos by date and location, right on your Mac.",
    description: "Find photos by where and when you took them. Memories maps the photos in your Mac folders and connected drives while keeping the originals in place.",
    demo: "/demos/memories.html",
    date: "2026",
    platform: "macOS",
    version: "0.5.4",
    preview: {
      src: "/archive-previews/memories.svg",
      cardSrcSet: "/archive-previews/memories-480.svg 480w, /archive-previews/memories-960.svg 960w, /archive-previews/memories.svg 2048w",
      alt: "Memories showing sample photo locations on Apple Maps",
      width: 2048, height: 1333,
    },
    download: {
      path: "/downloads/Memories.dmg",
      filename: "Memories.dmg",
      format: "DMG",
      size: diskImage?.size ?? 0,
      requirements: "Apple silicon · macOS 13 or later · Preview build · Not notarized by Apple",
    },
    photos: [],
  };
  const perchFile = "Perch.dmg";
  const perchPackage = statSync(join(process.cwd(), "public", "downloads", perchFile));
  if (!perchPackage.isFile() || !perchPackage.size) throw new Error("Missing Perch download");
  const convertFile = "Convert.dmg";
  const convertPackage = statSync(join(process.cwd(), "public", "downloads", convertFile));
  if (!convertPackage.isFile() || !convertPackage.size) throw new Error("Missing Convert download");
  const convert: ArchiveEntry = {
    slug: "convert",
    title: "Convert",
    category: "Software",
    subcategory: "Productivity",
    summary: "Drop files on the menu bar to convert or compress them in the background.",
    description: "Choose an Auto Drop preset, then drop a batch on the menu bar icon. See the original size, new size and percentage change for each completed conversion. Convert keeps your originals. You can also arrange screenshots, photos and documents into a single PDF.",
    date: "2026",
    platform: "macOS",
    version: "3.5.1",
    download: {
      path: "/downloads/" + convertFile,
      filename: convertFile,
      format: "DMG",
      size: convertPackage.size,
      requirements: "Apple silicon and Intel · macOS 12 or later · FFmpeg for audio, video and WebP · LibreOffice for Word to PDF · Preview · Not notarized by Apple",
      installation: "Quit Convert if it’s open. Open Convert.dmg and drag Convert into Applications. macOS may block the first launch.",
    },
    demo: "/demos/convert.html",
    preview: {
      src: "/archive-previews/convert.webp",
      cardSrcSet: "/archive-previews/convert-480.webp 480w, /archive-previews/convert-960.webp 960w, /archive-previews/convert.webp 2400w",
      alt: "Convert’s PDF combiner with sample files on the desktop",
      width: 2400, height: 1600,
    },
    photos: [],
  };

  const cabinetFile = "Cabinet.dmg";
  const cabinetPackage = statSync(join(process.cwd(), "public", "downloads", cabinetFile));
  if (!cabinetPackage.isFile() || !cabinetPackage.size) throw new Error("Missing Cabinet download");
  const cabinet: ArchiveEntry = {
    slug: "cabinet",
    title: "Cabinet",
    category: "Software",
    subcategory: "Productivity",
    summary: "Search disconnected drives and see what’s taking up space.",
    description: "Save a drive’s catalog while it’s connected. Later, search file names and paths even with the drive unplugged. See which apps may be holding up an eject, or set a free space goal and compare folders before moving anything.",
    date: "2026",
    platform: "macOS",
    version: "0.25",
    download: {
      path: "/downloads/" + cabinetFile,
      filename: cabinetFile,
      format: "DMG",
      size: cabinetPackage.size,
      requirements: "Apple silicon and Intel · macOS 13 or later · Preview · Not notarized by Apple",
      installation: "Quit Cabinet if it’s open. Open Cabinet.dmg and drag Cabinet into Applications. macOS may block the first launch.",
    },
    demo: "/demos/cabinet.html",
    preview: {
      src: "/archive-previews/cabinet.webp",
      cardSrcSet: "/archive-previews/cabinet-480.webp 480w, /archive-previews/cabinet-960.webp 960w, /archive-previews/cabinet.webp 2400w",
      alt: "Cabinet showing a Mac’s storage wheel and external drives",
      width: 2400, height: 1600,
    },
    photos: [],
  };
  const perch: ArchiveEntry = {
    slug: "perch",
    title: "Perch",
    category: "Software",
    subcategory: "Productivity",
    summary: "Keep the apps you use together one click away.",
    description: "Click the bird in the menu bar to open your app groups. Keep your own order or turn on Context groups to bring the right group forward as you switch apps. You can choose a group for each app and switch the feature off at any time.",
    date: "2026",
    platform: "macOS",
    version: "1.4.0",
    download: {
      path: "/downloads/" + perchFile,
      filename: perchFile,
      format: "DMG",
      size: perchPackage.size,
      requirements: "Apple silicon and Intel · macOS 13 or later · Preview · Not notarized by Apple",
      installation: "Quit Perch if it’s open. Open Perch.dmg and drag Perch into Applications. macOS may block the first launch.",
    },
    demo: "/demos/perch.html",
    preview: {
      src: "/archive-previews/perch.webp",
      cardSrcSet: "/archive-previews/perch-480.webp 480w, /archive-previews/perch-960.webp 960w, /archive-previews/perch.webp 2400w",
      alt: "Perch bringing the Science group forward when Zotero is active",
      width: 2400, height: 1600,
    },
    photos: [],
  };
  const shelfFile = "Shelf.dmg";
  const shelfPackage = statSync(join(process.cwd(), "public", "downloads", shelfFile));
  if (!shelfPackage.isFile() || !shelfPackage.size) throw new Error("Missing Shelf download");
  const shelf: ArchiveEntry = {
    slug: "shelf",
    title: "Shelf",
    category: "Software",
    subcategory: "Productivity",
    summary: "Collect files from different folders and drag them out together.",
    description: "Shake a file as you drag it or press Option–Shift–S to open a floating tray. Gather files from different places, then drag the whole batch into another app. Pin the ones you reuse and undo accidental clears.",
    date: "2026",
    platform: "macOS",
    version: "1.0",
    download: {
      path: "/downloads/" + shelfFile,
      filename: shelfFile,
      format: "DMG",
      size: shelfPackage.size,
      requirements: "Apple silicon and Intel · macOS 13 or later · Preview · Not notarized by Apple",
      installation: "Quit Shelf if it’s open. Open Shelf.dmg and drag Shelf into Applications. macOS may block the first launch.",
    },
    demo: "/demos/shelf.html",
    preview: {
      src: "/archive-previews/shelf.webp",
      cardSrcSet: "/archive-previews/shelf-480.webp 480w, /archive-previews/shelf-960.webp 960w, /archive-previews/shelf.webp 2400w",
      alt: "A floating Shelf tray holding a document, a photo and an audio file",
      width: 2400, height: 1600,
    },
    photos: [],
  };
  const albums: ArchiveEntry[] = readAlbums("archive").map(album => ({
    ...album, slug: "entry-" + album.id, category: album.category || "Project", url: webUrl(album.url),
  })).filter(entry => entry.url || entry.description || entry.photos.length)
    .sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title));
  return [dashboard, ...(diskImage?.isFile() && diskImage.size > 0 ? [memories] : []), perch, cabinet, convert, shelf, ...albums];
}
