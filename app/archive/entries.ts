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
    summary: "Combine screenshots, documents and PDFs into one file on your Mac.",
    description: "Drop screenshots, photos, text documents and existing PDFs into the same list. Arrange them in reading order and save a single PDF. Switch to Convert to change file formats individually or in batches. Your originals stay in place and your files stay on your Mac.",
    date: "2026",
    platform: "macOS",
    version: "3.4",
    download: {
      path: "/downloads/" + convertFile,
      filename: convertFile,
      format: "DMG",
      size: convertPackage.size,
      requirements: "Apple silicon and Intel · macOS 12 or later · FFmpeg for media conversion · LibreOffice for Word to PDF · Not notarized by Apple",
      installation: "Quit Convert if it’s open. Open Convert.dmg and drag Convert into Applications. macOS may block the first launch.",
    },
    demo: "/demos/convert.html",
    preview: {
      src: "/archive-previews/convert.webp",
      cardSrcSet: "/archive-previews/convert-480.webp 480w, /archive-previews/convert-960.webp 960w, /archive-previews/convert.webp 2400w",
      alt: "Sample files arranged in Convert’s Combine to PDF list",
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
    summary: "Explore storage on your Mac and external drives.",
    description: "Choose your Mac or an external drive in the sidebar. The color wheel shows which folders use the most space. Scan a drive or folder without changing its files, check what’s using a drive before ejecting it, and compare formats for Mac, Windows and Time Machine. In Applications, review older copies together and keep your current app and shared data in place.",
    date: "2026",
    platform: "macOS",
    version: "0.24.2",
    download: {
      path: "/downloads/" + cabinetFile,
      filename: cabinetFile,
      format: "DMG",
      size: cabinetPackage.size,
      requirements: "Apple silicon and Intel · macOS 13 or later · Preview · Not notarized by Apple",
      installation: "Open Cabinet.dmg and drag Cabinet into Applications. Quit Cabinet first if you’re updating. macOS may block the first launch.",
    },
    demo: "/demos/cabinet.html",
    preview: {
      src: "/archive-previews/cabinet.webp",
      cardSrcSet: "/archive-previews/cabinet-480.webp 480w, /archive-previews/cabinet-960.webp 960w, /archive-previews/cabinet.webp 2400w",
      alt: "Cabinet’s storage chart and folder list on a sample Mac",
      width: 2400, height: 1600,
    },
    photos: [],
  };
  const perch: ArchiveEntry = {
    slug: "perch",
    title: "Perch",
    category: "Software",
    subcategory: "Productivity",
    summary: "Organize everyday Mac apps without crowding your Dock.",
    description: "Perch is a Mac menu bar launcher. Group apps by task and keep four favorites in view. Open a group and choose ••• → Select apps to move or remove several shortcuts at once. Perch automatically hides unavailable apps.",
    date: "2026",
    platform: "macOS",
    version: "1.3.3",
    download: {
      path: "/downloads/" + perchFile,
      filename: perchFile,
      format: "DMG",
      size: perchPackage.size,
      requirements: "Apple silicon and Intel · macOS 13 or later · Preview · Not notarized by Apple",
      installation: "Open Perch.dmg and drag Perch into Applications. If you’re updating, quit Perch first (click the bird and press ⌘Q), then choose Replace. macOS may block the first launch.",
    },
    demo: "/demos/perch.html",
    preview: {
      src: "/archive-previews/perch.webp",
      cardSrcSet: "/archive-previews/perch-480.webp 480w, /archive-previews/perch-960.webp 960w, /archive-previews/perch.webp 2048w",
      alt: "Perch in the Mac menu bar with Productivity, Music, Science and Design groups",
      width: 2048, height: 1333,
    },
    photos: [],
  };
  const albums: ArchiveEntry[] = readAlbums("archive").map(album => ({
    ...album, slug: "entry-" + album.id, category: album.category || "Project", url: webUrl(album.url),
  })).filter(entry => entry.url || entry.description || entry.photos.length)
    .sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title));
  return [dashboard, ...(diskImage?.isFile() && diskImage.size > 0 ? [memories] : []), perch, cabinet, convert, ...albums];
}
