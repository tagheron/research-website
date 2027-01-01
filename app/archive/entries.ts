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
    summary: "Convert files and combine images, screenshots and documents into PDFs.",
    description: "Click the birdhouse in the menu bar to open Convert. Close the window and the birdhouse stays in the menu bar. Drag files into the window, choose an output format for each one and compare file sizes. Switch to Combine to PDF to arrange screenshots, images and documents in a single PDF. Your originals stay intact.",
    date: "2026",
    platform: "macOS",
    // Convert 3.5.6 DMG SHA-256 27b4cdd467fd06877e4300cd9d5e6a1140d75295f2b191df509253501f651d6a
    version: "3.5.6",
    download: {
      path: "/downloads/" + convertFile,
      filename: convertFile,
      format: "DMG",
      size: convertPackage.size,
      requirements: "Apple silicon and Intel · macOS 12 or later · FFmpeg for audio, video and WebP · LibreOffice for Word to PDF · Not notarized by Apple",
      installation: "Quit Convert if it’s open. Open Convert.dmg and drag Convert into Applications. macOS may block the first launch.",
    },
    demo: "/demos/convert.html",
    preview: {
      src: "/archive-previews/convert.webp",
      cardSrcSet: "/archive-previews/convert-480.webp 480w, /archive-previews/convert-960.webp 960w, /archive-previews/convert.webp 2400w",
      alt: "Convert’s file conversion window with sample files on the desktop",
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
    summary: "Keep project summaries and reusable chat formats in your Mac menu bar.",
    description: "Save chat summaries in project folders and copy them into your next conversation. Save templates in Formats. Shelf stores your text locally on your Mac.",
    date: "2026",
    platform: "macOS",
    // Shelf 2.0.4 DMG SHA-256 ed7bf4f3b333b1be4c6f238630cc560c590abd0ceaa021683c08b49a0f5109d8
    version: "2.0.4",
    download: {
      path: "/downloads/" + shelfFile,
      filename: shelfFile,
      format: "DMG",
      size: shelfPackage.size,
      requirements: "Apple silicon and Intel · macOS 13 or later · Preview · Not notarized by Apple",
      installation: "Previously Relay. Quit Relay before opening Shelf.dmg. If you use the old Shelf file tray, install Pad first and move the old Shelf app aside. Then drag the new Shelf into Applications. macOS may block the first launch.",
    },
    demo: "/demos/shelf.html",
    preview: {
      src: "/archive-previews/shelf.webp",
      cardSrcSet: "/archive-previews/shelf-480.webp 480w, /archive-previews/shelf-960.webp 960w, /archive-previews/shelf.webp 2400w",
      alt: "Shelf showing four project folders and their latest summaries",
      width: 2400, height: 1600,
    },
    photos: [],
  };
  const padFile = "Pad.dmg";
  const padPackage = statSync(join(process.cwd(), "public", "downloads", padFile));
  if (!padPackage.isFile() || !padPackage.size) throw new Error("Missing Pad download");
  const pad: ArchiveEntry = {
    slug: "pad",
    title: "Pad",
    category: "Software",
    subcategory: "Productivity",
    summary: "Collect files from different folders and drag them out together.",
    description: "Click the couch icon in the menu bar, shake a file as you drag it or press Option–Shift–S to open Pad. Pin files you reuse, then drag the rest into another app as a group.",
    date: "2026",
    platform: "macOS",
    version: "1.0.9",
    download: {
      path: "/downloads/" + padFile,
      filename: padFile,
      format: "DMG",
      size: padPackage.size,
      requirements: "Apple silicon and Intel · macOS 13 or later · Preview · Not notarized by Apple",
      installation: "Previously Skip and the original Shelf file tray. Pin any files you want to keep before quitting the old tray. Open Pad.dmg and drag Pad into Applications. macOS may block the first launch.",
    },
    demo: "/demos/pad.html",
    preview: {
      src: "/archive-previews/pad.webp",
      cardSrcSet: "/archive-previews/pad-480.webp 480w, /archive-previews/pad-960.webp 960w, /archive-previews/pad.webp 2400w",
      alt: "Pad holding a document, a photo and an audio file",
      width: 2400, height: 1600,
    },
    photos: [],
  };
  // Tally 1.0.0 SHA-256 — demo f2395ed51f8ead662a479510a357f6be9bfb6c8e1bceec48da52fb49667cffef · DMG 678369deb4bf6a09f805b1117b0c755c0d79c31a1b6b597318461391dee6776d
  const tallyFile = "Tally.dmg";
  const tallyPackage = statSync(join(process.cwd(), "public", "downloads", tallyFile));
  if (!tallyPackage.isFile() || !tallyPackage.size) throw new Error("Missing Tally download");
  const tally: ArchiveEntry = {
    slug: "tally",
    title: "Tally",
    category: "Software",
    subcategory: "Productivity",
    summary: "A menu bar calculator and unit converter for Mac.",
    description: "Convert units and do quick calculations in your Mac menu bar. Search by name or symbol, check the equation with ƒx and copy just the number.",
    date: "2027",
    platform: "macOS",
    version: "1.0.0",
    download: {
      path: "/downloads/" + tallyFile,
      filename: tallyFile,
      format: "DMG",
      size: tallyPackage.size,
      requirements: "Apple silicon and Intel · macOS 13 or later · Not notarized by Apple",
      installation: "Open Tally.dmg, drag Tally into Applications and launch it. Look for the tally marks in your menu bar. macOS may block the first launch.",
    },
    demo: "/demos/tally.html",
    photos: [],
  };
  // Dynamics Library 1.8.5 SHA-256 — library 7b0aa28df9e2d7f208592ed5bc2a3d51590ce7ae7c45d8e05070ec6e951cde4a · card 67cc90c051ad5069f4ccc3da0c0abbc4b85bd2ba10a581ae298634fd9f24feb0
  const dynamics: ArchiveEntry = {
    slug: "dynamics",
    title: "Dynamics",
    category: "Software",
    summary: "Organize papers, annotate PDFs and study your notes.",
    description: "Group papers into collections, annotate PDFs and turn passages into study cards. Your library stays on this device. DOI lookups and AI tools contact external services only on request.",
    date: "2027",
    platform: "Web application",
    version: "1.8.5",
    demo: "/demos/dynamics.html",
    preview: {
      src: "/archive-previews/dynamics.png",
      alt: "The Literature library in Dynamics with papers grouped by collection",
      width: 1320, height: 880,
    },
    photos: [],
  };
  const albums: ArchiveEntry[] = readAlbums("archive").map(album => ({
    ...album, slug: "entry-" + album.id, category: album.category || "Project", url: webUrl(album.url),
  })).filter(entry => entry.url || entry.description || entry.photos.length)
    .sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title));
  return [dashboard, dynamics, ...(diskImage?.isFile() && diskImage.size > 0 ? [memories] : []), perch, cabinet, convert, shelf, pad, tally, ...albums];
}
